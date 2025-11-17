from flask import Blueprint, request, jsonify
from app import db
from app.models import Beacon, BeaconType, Floor
import qrcode
import io
import base64

bp = Blueprint('beacons', __name__)


@bp.route('/', methods=['GET'])
def get_beacons():
    """Get beacons with optional filters"""
    floor_id = request.args.get('floor_id', type=int)
    beacon_type = request.args.get('type')
    active_only = request.args.get('active_only', 'true').lower() == 'true'

    query = Beacon.query

    if floor_id:
        query = query.filter_by(floor_id=floor_id)
    if beacon_type:
        try:
            query = query.filter_by(beacon_type=BeaconType[beacon_type.upper()])
        except KeyError:
            return jsonify({'error': 'Invalid beacon type'}), 400
    if active_only:
        query = query.filter_by(is_active=True)

    beacons = query.all()
    return jsonify([b.to_dict() for b in beacons]), 200


@bp.route('/<int:beacon_id>', methods=['GET'])
def get_beacon(beacon_id):
    """Get beacon by ID"""
    beacon = Beacon.query.get_or_404(beacon_id)
    return jsonify(beacon.to_dict()), 200


@bp.route('/', methods=['POST'])
def create_beacon():
    """Create a new beacon"""
    data = request.get_json()

    if not data or not data.get('floor_id') or not data.get('beacon_id') or \
       not data.get('beacon_type') or data.get('x') is None or data.get('y') is None:
        return jsonify({'error': 'Missing required fields'}), 400

    # Verify floor exists
    floor = Floor.query.get_or_404(data['floor_id'])

    # Parse beacon type
    try:
        beacon_type = BeaconType[data['beacon_type'].upper()]
    except KeyError:
        return jsonify({'error': 'Invalid beacon type'}), 400

    beacon = Beacon(
        floor_id=data['floor_id'],
        beacon_id=data['beacon_id'],
        beacon_type=beacon_type,
        x=data['x'],
        y=data['y'],
        z=data.get('z'),
        signal_range=data.get('signal_range'),
        signal_strength=data.get('signal_strength'),
        qr_code_data=data.get('qr_code_data'),
        ble_major=data.get('ble_major'),
        ble_minor=data.get('ble_minor'),
        wifi_mac=data.get('wifi_mac'),
        wifi_ssid=data.get('wifi_ssid'),
        calibration_data=data.get('calibration_data', {}),
        accuracy=data.get('accuracy'),
        metadata=data.get('metadata', {})
    )

    db.session.add(beacon)
    db.session.commit()

    return jsonify(beacon.to_dict()), 201


@bp.route('/<int:beacon_id>', methods=['PUT'])
def update_beacon(beacon_id):
    """Update beacon"""
    beacon = Beacon.query.get_or_404(beacon_id)
    data = request.get_json()

    # Update fields
    if 'x' in data:
        beacon.x = data['x']
    if 'y' in data:
        beacon.y = data['y']
    if 'z' in data:
        beacon.z = data['z']
    if 'signal_range' in data:
        beacon.signal_range = data['signal_range']
    if 'signal_strength' in data:
        beacon.signal_strength = data['signal_strength']
    if 'qr_code_data' in data:
        beacon.qr_code_data = data['qr_code_data']
    if 'ble_major' in data:
        beacon.ble_major = data['ble_major']
    if 'ble_minor' in data:
        beacon.ble_minor = data['ble_minor']
    if 'wifi_mac' in data:
        beacon.wifi_mac = data['wifi_mac']
    if 'wifi_ssid' in data:
        beacon.wifi_ssid = data['wifi_ssid']
    if 'calibration_data' in data:
        beacon.calibration_data = data['calibration_data']
    if 'accuracy' in data:
        beacon.accuracy = data['accuracy']
    if 'is_active' in data:
        beacon.is_active = data['is_active']
    if 'battery_level' in data:
        beacon.battery_level = data['battery_level']
    if 'metadata' in data:
        beacon.metadata = data['metadata']

    db.session.commit()
    return jsonify(beacon.to_dict()), 200


@bp.route('/<int:beacon_id>', methods=['DELETE'])
def delete_beacon(beacon_id):
    """Delete beacon"""
    beacon = Beacon.query.get_or_404(beacon_id)
    db.session.delete(beacon)
    db.session.commit()
    return jsonify({'message': 'Beacon deleted successfully'}), 200


@bp.route('/generate-qr', methods=['POST'])
def generate_qr_code():
    """Generate QR code for beacon"""
    data = request.get_json()

    if not data or not data.get('beacon_id'):
        return jsonify({'error': 'Missing beacon_id'}), 400

    beacon = Beacon.query.get_or_404(data['beacon_id'])

    if beacon.beacon_type != BeaconType.QR_CODE:
        return jsonify({'error': 'Beacon is not a QR code type'}), 400

    # Generate QR code data
    qr_data = beacon.qr_code_data or f"beacon:{beacon.beacon_id}:floor:{beacon.floor_id}:x:{beacon.x}:y:{beacon.y}"

    # Create QR code
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(qr_data)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")

    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    img_str = base64.b64encode(buffer.getvalue()).decode()

    return jsonify({
        'beacon_id': beacon.id,
        'qr_data': qr_data,
        'qr_image': f'data:image/png;base64,{img_str}'
    }), 200


@bp.route('/localize', methods=['POST'])
def localize_position():
    """Localize position based on beacon signals"""
    data = request.get_json()

    if not data or not data.get('signals'):
        return jsonify({'error': 'Missing signals data'}), 400

    signals = data['signals']  # Array of {beacon_id, rssi/strength}

    # Simple trilateration/triangulation
    # In production, use more sophisticated algorithms like Kalman filtering

    positions = []
    weights = []

    for signal in signals:
        beacon = Beacon.query.filter_by(beacon_id=signal['beacon_id']).first()
        if not beacon:
            continue

        # Calculate distance from RSSI (simplified)
        # distance = 10 ^ ((measured_power - rssi) / (10 * n))
        measured_power = beacon.signal_strength or -59
        rssi = signal.get('rssi', signal.get('strength', -80))
        n = 2.0  # Path loss exponent

        distance = 10 ** ((measured_power - rssi) / (10 * n))

        # Weight based on signal strength
        weight = 1 / (distance + 1)

        positions.append({'x': beacon.x, 'y': beacon.y, 'floor_id': beacon.floor_id})
        weights.append(weight)

    if not positions:
        return jsonify({'error': 'No valid beacons found'}), 404

    # Weighted average
    total_weight = sum(weights)
    est_x = sum(p['x'] * w for p, w in zip(positions, weights)) / total_weight
    est_y = sum(p['y'] * w for p, w in zip(positions, weights)) / total_weight

    # Assume most common floor
    floor_id = max(set(p['floor_id'] for p in positions),
                   key=[p['floor_id'] for p in positions].count)

    return jsonify({
        'floor_id': floor_id,
        'x': est_x,
        'y': est_y,
        'accuracy': 2.0,  # Estimated accuracy in meters
        'beacons_used': len(positions)
    }), 200
