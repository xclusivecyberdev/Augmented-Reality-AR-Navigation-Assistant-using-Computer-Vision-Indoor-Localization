from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from app import db
from app.models import Floor, Building
import os

bp = Blueprint('maps', __name__)


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and \
        filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']


@bp.route('/floors', methods=['POST'])
def create_floor():
    """Create a new floor"""
    data = request.get_json()

    if not data or not data.get('building_id') or data.get('floor_number') is None:
        return jsonify({'error': 'Missing required fields'}), 400

    # Verify building exists
    building = Building.query.get_or_404(data['building_id'])

    floor = Floor(
        building_id=data['building_id'],
        floor_number=data['floor_number'],
        floor_name=data.get('floor_name'),
        floor_plan_width=data.get('floor_plan_width'),
        floor_plan_height=data.get('floor_plan_height'),
        transform_matrix=data.get('transform_matrix'),
        height_from_ground=data.get('height_from_ground'),
        ceiling_height=data.get('ceiling_height', 3.0),
        has_elevator=data.get('has_elevator', False),
        has_stairs=data.get('has_stairs', True),
        has_escalator=data.get('has_escalator', False),
        is_accessible=data.get('is_accessible', True),
        metadata=data.get('metadata', {})
    )

    db.session.add(floor)
    db.session.commit()

    return jsonify(floor.to_dict()), 201


@bp.route('/floors/<int:floor_id>', methods=['GET'])
def get_floor(floor_id):
    """Get floor by ID"""
    floor = Floor.query.get_or_404(floor_id)
    return jsonify(floor.to_dict()), 200


@bp.route('/floors/<int:floor_id>', methods=['PUT'])
def update_floor(floor_id):
    """Update floor"""
    floor = Floor.query.get_or_404(floor_id)
    data = request.get_json()

    # Update fields
    if 'floor_number' in data:
        floor.floor_number = data['floor_number']
    if 'floor_name' in data:
        floor.floor_name = data['floor_name']
    if 'floor_plan_width' in data:
        floor.floor_plan_width = data['floor_plan_width']
    if 'floor_plan_height' in data:
        floor.floor_plan_height = data['floor_plan_height']
    if 'transform_matrix' in data:
        floor.transform_matrix = data['transform_matrix']
    if 'height_from_ground' in data:
        floor.height_from_ground = data['height_from_ground']
    if 'ceiling_height' in data:
        floor.ceiling_height = data['ceiling_height']
    if 'has_elevator' in data:
        floor.has_elevator = data['has_elevator']
    if 'has_stairs' in data:
        floor.has_stairs = data['has_stairs']
    if 'has_escalator' in data:
        floor.has_escalator = data['has_escalator']
    if 'is_accessible' in data:
        floor.is_accessible = data['is_accessible']
    if 'metadata' in data:
        floor.metadata = data['metadata']

    db.session.commit()
    return jsonify(floor.to_dict()), 200


@bp.route('/floors/<int:floor_id>/upload', methods=['POST'])
def upload_floor_plan(floor_id):
    """Upload floor plan image"""
    floor = Floor.query.get_or_404(floor_id)

    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Create unique filename
        filename = f'floor_{floor_id}_{filename}'
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # Update floor with file URL
        floor.floor_plan_url = f'/uploads/{filename}'
        db.session.commit()

        return jsonify({
            'message': 'Floor plan uploaded successfully',
            'url': floor.floor_plan_url
        }), 200

    return jsonify({'error': 'Invalid file type'}), 400


@bp.route('/floors/<int:floor_id>', methods=['DELETE'])
def delete_floor(floor_id):
    """Delete floor"""
    floor = Floor.query.get_or_404(floor_id)
    db.session.delete(floor)
    db.session.commit()
    return jsonify({'message': 'Floor deleted successfully'}), 200
