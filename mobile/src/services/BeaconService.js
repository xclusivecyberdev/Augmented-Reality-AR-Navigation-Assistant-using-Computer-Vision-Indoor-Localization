/**
 * Beacon Service
 * Handles BLE beacons, WiFi fingerprinting, and QR code detection
 */

import BleManager from 'react-native-ble-manager';
import WifiManager from 'react-native-wifi-reborn';
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import { beaconsAPI } from '../config/api';

const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

class BeaconService {
  constructor() {
    this.isScanning = false;
    this.bleBeacons = new Map();
    this.wifiSignals = new Map();
    this.listeners = [];
    this.scanInterval = null;
  }

  /**
   * Initialize beacon service
   */
  async initialize() {
    try {
      await BleManager.start({ showAlert: false });

      // Add BLE listeners
      this.bleDiscoverListener = bleManagerEmitter.addListener(
        'BleManagerDiscoverPeripheral',
        this.handleDiscoverPeripheral.bind(this)
      );

      this.bleStopScanListener = bleManagerEmitter.addListener(
        'BleManagerStopScan',
        () => {
          console.log('BLE scan stopped');
        }
      );

      console.log('Beacon Service initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize Beacon Service:', error);
      return false;
    }
  }

  /**
   * Start scanning for beacons
   */
  async startScanning() {
    if (this.isScanning) {
      return;
    }

    try {
      // Start BLE scanning
      await BleManager.scan([], 5, true);

      // Start WiFi scanning
      this.startWiFiScanning();

      this.isScanning = true;
      console.log('Beacon scanning started');
    } catch (error) {
      console.error('Failed to start scanning:', error);
    }
  }

  /**
   * Stop scanning for beacons
   */
  async stopScanning() {
    if (!this.isScanning) {
      return;
    }

    try {
      await BleManager.stopScan();
      this.stopWiFiScanning();
      this.isScanning = false;
      console.log('Beacon scanning stopped');
    } catch (error) {
      console.error('Failed to stop scanning:', error);
    }
  }

  /**
   * Handle discovered BLE peripheral
   */
  handleDiscoverPeripheral(peripheral) {
    const { id, name, rssi } = peripheral;

    // Filter for iBeacons or specific beacon types
    if (this.isBeacon(peripheral)) {
      const beacon = {
        id,
        name,
        rssi,
        type: 'ble',
        timestamp: Date.now(),
      };

      this.bleBeacons.set(id, beacon);
      this.notifyListeners('beacon_discovered', beacon);
    }
  }

  /**
   * Check if peripheral is a beacon
   */
  isBeacon(peripheral) {
    // Check for iBeacon UUID or specific manufacturer data
    const { name, advertising } = peripheral;

    // Simple check - can be made more sophisticated
    return (
      name?.toLowerCase().includes('beacon') ||
      advertising?.manufacturerData !== undefined
    );
  }

  /**
   * Start WiFi scanning
   */
  startWiFiScanning() {
    this.scanInterval = setInterval(async () => {
      try {
        const wifiList = await WifiManager.loadWifiList();

        wifiList.forEach(wifi => {
          const signal = {
            ssid: wifi.SSID,
            bssid: wifi.BSSID,
            rssi: wifi.level,
            frequency: wifi.frequency,
            timestamp: Date.now(),
          };

          this.wifiSignals.set(wifi.BSSID, signal);
        });

        this.notifyListeners('wifi_scanned', Array.from(this.wifiSignals.values()));
      } catch (error) {
        console.error('WiFi scanning error:', error);
      }
    }, 3000); // Scan every 3 seconds
  }

  /**
   * Stop WiFi scanning
   */
  stopWiFiScanning() {
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
  }

  /**
   * Get all detected beacons
   */
  getBeacons() {
    return Array.from(this.bleBeacons.values());
  }

  /**
   * Get all WiFi signals
   */
  getWiFiSignals() {
    return Array.from(this.wifiSignals.values());
  }

  /**
   * Localize position using beacons
   */
  async localizePosition() {
    try {
      // Prepare signals data
      const signals = [
        ...this.getBeacons().map(b => ({
          beacon_id: b.id,
          rssi: b.rssi,
          type: 'ble'
        })),
        ...this.getWiFiSignals().map(w => ({
          beacon_id: w.bssid,
          rssi: w.rssi,
          type: 'wifi'
        }))
      ];

      if (signals.length === 0) {
        return null;
      }

      // Call API to localize
      const response = await beaconsAPI.localize(signals);
      const position = response.data;

      console.log('Localized position:', position);
      this.notifyListeners('position_updated', position);

      return position;
    } catch (error) {
      console.error('Localization error:', error);
      return null;
    }
  }

  /**
   * Process QR code data
   */
  processQRCode(qrData) {
    try {
      // Parse QR code data
      // Format: beacon:BEACON_ID:floor:FLOOR_ID:x:X_COORD:y:Y_COORD
      const parts = qrData.split(':');

      if (parts[0] === 'beacon') {
        const beacon = {
          id: parts[1],
          floor_id: parseInt(parts[3]),
          x: parseFloat(parts[5]),
          y: parseFloat(parts[7]),
          type: 'qr',
          timestamp: Date.now(),
        };

        console.log('QR Beacon detected:', beacon);
        this.notifyListeners('qr_beacon_detected', beacon);

        return beacon;
      }

      return null;
    } catch (error) {
      console.error('QR code parsing error:', error);
      return null;
    }
  }

  /**
   * Calculate distance from RSSI
   */
  calculateDistanceFromRSSI(rssi, measuredPower = -59, n = 2.0) {
    // distance = 10 ^ ((measuredPower - rssi) / (10 * n))
    const distance = Math.pow(10, (measuredPower - rssi) / (10 * n));
    return distance;
  }

  /**
   * Add listener
   */
  addListener(callback) {
    this.listeners.push(callback);
  }

  /**
   * Remove listener
   */
  removeListener(callback) {
    this.listeners = this.listeners.filter(cb => cb !== callback);
  }

  /**
   * Notify listeners
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }

  /**
   * Cleanup
   */
  cleanup() {
    this.stopScanning();

    if (this.bleDiscoverListener) {
      this.bleDiscoverListener.remove();
    }

    if (this.bleStopScanListener) {
      this.bleStopScanListener.remove();
    }

    this.bleBeacons.clear();
    this.wifiSignals.clear();
    this.listeners = [];
  }
}

export default new BeaconService();
