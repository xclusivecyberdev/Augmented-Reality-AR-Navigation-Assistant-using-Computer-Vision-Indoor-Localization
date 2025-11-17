from app import db
from datetime import datetime
from sqlalchemy.dialects.postgresql import JSON
import enum


class BeaconType(enum.Enum):
    """Beacon types for indoor positioning"""
    QR_CODE = "qr_code"
    BLE = "ble"
    WIFI = "wifi"
    NFC = "nfc"
    VISUAL_MARKER = "visual_marker"


class Beacon(db.Model):
    """Beacon/Anchor model for indoor positioning"""
    __tablename__ = 'beacons'

    id = db.Column(db.Integer, primary_key=True)
    floor_id = db.Column(db.Integer, db.ForeignKey('floors.id'), nullable=False)

    # Beacon identification
    beacon_id = db.Column(db.String(100), unique=True, nullable=False)  # UUID or identifier
    beacon_type = db.Column(db.Enum(BeaconType), nullable=False)

    # Position
    x = db.Column(db.Float, nullable=False)
    y = db.Column(db.Float, nullable=False)
    z = db.Column(db.Float)  # Height from floor

    # Signal properties
    signal_range = db.Column(db.Float)  # Range in meters
    signal_strength = db.Column(db.Float)  # RSSI for BLE/WiFi

    # QR Code specific
    qr_code_data = db.Column(db.Text)
    qr_code_image_url = db.Column(db.String(500))

    # BLE specific
    ble_major = db.Column(db.Integer)
    ble_minor = db.Column(db.Integer)

    # WiFi specific
    wifi_mac = db.Column(db.String(100))
    wifi_ssid = db.Column(db.String(100))

    # Calibration data
    calibration_data = db.Column(JSON)  # RSSI mappings, distance curves
    accuracy = db.Column(db.Float)  # Positioning accuracy in meters

    # Status
    is_active = db.Column(db.Boolean, default=True)
    last_seen = db.Column(db.DateTime)
    battery_level = db.Column(db.Integer)  # For battery-powered beacons

    # Metadata
    metadata = db.Column(JSON)

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'floor_id': self.floor_id,
            'beacon_id': self.beacon_id,
            'beacon_type': self.beacon_type.value if self.beacon_type else None,
            'x': self.x,
            'y': self.y,
            'z': self.z,
            'signal_range': self.signal_range,
            'signal_strength': self.signal_strength,
            'qr_code_data': self.qr_code_data,
            'qr_code_image_url': self.qr_code_image_url,
            'ble_major': self.ble_major,
            'ble_minor': self.ble_minor,
            'wifi_mac': self.wifi_mac,
            'wifi_ssid': self.wifi_ssid,
            'calibration_data': self.calibration_data,
            'accuracy': self.accuracy,
            'is_active': self.is_active,
            'last_seen': self.last_seen.isoformat() if self.last_seen else None,
            'battery_level': self.battery_level,
            'metadata': self.metadata,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
