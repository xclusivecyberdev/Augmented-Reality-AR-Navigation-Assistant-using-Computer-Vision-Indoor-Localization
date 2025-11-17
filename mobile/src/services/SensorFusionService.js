/**
 * Sensor Fusion Service
 * Combines gyroscope, accelerometer, and magnetometer data
 * for improved positioning and orientation tracking
 */

import {
  gyroscope,
  accelerometer,
  magnetometer,
  setUpdateIntervalForType,
  SensorTypes,
} from 'react-native-sensors';
import { filter, map } from 'rxjs/operators';

class SensorFusionService {
  constructor() {
    this.isRunning = false;
    this.subscriptions = [];

    // Sensor data
    this.gyroData = { x: 0, y: 0, z: 0 };
    this.accelData = { x: 0, y: 0, z: 0 };
    this.magData = { x: 0, y: 0, z: 0 };

    // Orientation (in degrees)
    this.orientation = { azimuth: 0, pitch: 0, roll: 0 };

    // Position tracking
    this.velocity = { x: 0, y: 0, z: 0 };
    this.position = { x: 0, y: 0, z: 0 };

    // Calibration
    this.isCalibrated = false;
    this.calibrationOffset = { x: 0, y: 0, z: 0 };

    // Update interval (ms)
    this.updateInterval = 100;

    // Listeners
    this.listeners = [];
  }

  /**
   * Start sensor fusion
   */
  start() {
    if (this.isRunning) {
      return;
    }

    // Set update intervals
    setUpdateIntervalForType(SensorTypes.gyroscope, this.updateInterval);
    setUpdateIntervalForType(SensorTypes.accelerometer, this.updateInterval);
    setUpdateIntervalForType(SensorTypes.magnetometer, this.updateInterval);

    // Subscribe to gyroscope
    const gyroSubscription = gyroscope
      .pipe(
        filter(({ x, y, z }) => x !== 0 || y !== 0 || z !== 0),
        map(({ x, y, z, timestamp }) => ({ x, y, z, timestamp }))
      )
      .subscribe(
        (data) => {
          this.gyroData = data;
          this.updateOrientation();
        },
        (error) => console.error('Gyroscope error:', error)
      );

    // Subscribe to accelerometer
    const accelSubscription = accelerometer
      .pipe(
        filter(({ x, y, z }) => x !== 0 || y !== 0 || z !== 0),
        map(({ x, y, z, timestamp }) => ({ x, y, z, timestamp }))
      )
      .subscribe(
        (data) => {
          this.accelData = data;
          this.updatePosition();
        },
        (error) => console.error('Accelerometer error:', error)
      );

    // Subscribe to magnetometer
    const magSubscription = magnetometer
      .pipe(
        filter(({ x, y, z }) => x !== 0 || y !== 0 || z !== 0),
        map(({ x, y, z, timestamp }) => ({ x, y, z, timestamp }))
      )
      .subscribe(
        (data) => {
          this.magData = data;
          this.updateOrientation();
        },
        (error) => console.error('Magnetometer error:', error)
      );

    this.subscriptions = [gyroSubscription, accelSubscription, magSubscription];
    this.isRunning = true;

    console.log('Sensor Fusion Service started');
  }

  /**
   * Stop sensor fusion
   */
  stop() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.subscriptions = [];
    this.isRunning = false;

    console.log('Sensor Fusion Service stopped');
  }

  /**
   * Update orientation from sensor data
   */
  updateOrientation() {
    // Complementary filter combining gyroscope and magnetometer
    const alpha = 0.98; // Weight for gyroscope (high-pass filter)

    // Calculate pitch and roll from accelerometer
    const pitch = Math.atan2(
      this.accelData.y,
      Math.sqrt(this.accelData.x * this.accelData.x + this.accelData.z * this.accelData.z)
    ) * (180 / Math.PI);

    const roll = Math.atan2(
      -this.accelData.x,
      this.accelData.z
    ) * (180 / Math.PI);

    // Calculate azimuth from magnetometer
    const azimuth = Math.atan2(this.magData.y, this.magData.x) * (180 / Math.PI);

    // Apply complementary filter
    this.orientation.pitch = alpha * (this.orientation.pitch + this.gyroData.x) + (1 - alpha) * pitch;
    this.orientation.roll = alpha * (this.orientation.roll + this.gyroData.y) + (1 - alpha) * roll;
    this.orientation.azimuth = alpha * (this.orientation.azimuth + this.gyroData.z) + (1 - alpha) * azimuth;

    // Normalize azimuth to 0-360
    this.orientation.azimuth = (this.orientation.azimuth + 360) % 360;

    this.notifyListeners('orientation', this.orientation);
  }

  /**
   * Update position from accelerometer (dead reckoning)
   */
  updatePosition() {
    const dt = this.updateInterval / 1000; // Convert to seconds

    // Remove gravity
    const accelX = this.accelData.x - this.calibrationOffset.x;
    const accelY = this.accelData.y - this.calibrationOffset.y;
    const accelZ = this.accelData.z - this.calibrationOffset.z - 9.81;

    // Update velocity (integrate acceleration)
    this.velocity.x += accelX * dt;
    this.velocity.y += accelY * dt;
    this.velocity.z += accelZ * dt;

    // Apply damping to prevent drift
    const damping = 0.95;
    this.velocity.x *= damping;
    this.velocity.y *= damping;
    this.velocity.z *= damping;

    // Update position (integrate velocity)
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.position.z += this.velocity.z * dt;

    this.notifyListeners('position', this.position);
  }

  /**
   * Calibrate sensors
   */
  async calibrate() {
    console.log('Calibrating sensors...');

    // Average accelerometer readings over 2 seconds
    const samples = [];
    const sampleCount = 20;

    return new Promise((resolve) => {
      const subscription = accelerometer.subscribe((data) => {
        samples.push(data);

        if (samples.length >= sampleCount) {
          subscription.unsubscribe();

          // Calculate average
          this.calibrationOffset = {
            x: samples.reduce((sum, s) => sum + s.x, 0) / sampleCount,
            y: samples.reduce((sum, s) => sum + s.y, 0) / sampleCount,
            z: samples.reduce((sum, s) => sum + s.z, 0) / sampleCount,
          };

          this.isCalibrated = true;
          console.log('Calibration complete:', this.calibrationOffset);
          resolve(this.calibrationOffset);
        }
      });
    });
  }

  /**
   * Reset position and velocity
   */
  resetPosition() {
    this.velocity = { x: 0, y: 0, z: 0 };
    this.position = { x: 0, y: 0, z: 0 };
  }

  /**
   * Get current orientation
   */
  getOrientation() {
    return this.orientation;
  }

  /**
   * Get current position (relative)
   */
  getPosition() {
    return this.position;
  }

  /**
   * Get heading/azimuth in degrees
   */
  getHeading() {
    return this.orientation.azimuth;
  }

  /**
   * Add listener for sensor updates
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
   * Notify all listeners
   */
  notifyListeners(type, data) {
    this.listeners.forEach(callback => {
      try {
        callback(type, data);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }

  /**
   * Calculate direction to target
   */
  getDirectionToTarget(targetX, targetY) {
    const dx = targetX - this.position.x;
    const dy = targetY - this.position.y;

    const targetAngle = Math.atan2(dx, dy) * (180 / Math.PI);
    const currentHeading = this.orientation.azimuth;

    let direction = targetAngle - currentHeading;

    // Normalize to -180 to 180
    if (direction > 180) direction -= 360;
    if (direction < -180) direction += 360;

    return direction;
  }
}

export default new SensorFusionService();
