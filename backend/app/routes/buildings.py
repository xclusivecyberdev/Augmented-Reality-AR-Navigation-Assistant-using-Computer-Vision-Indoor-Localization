from flask import Blueprint, request, jsonify
from app import db
from app.models import Building, Floor

bp = Blueprint('buildings', __name__)


@bp.route('/', methods=['GET'])
def get_buildings():
    """Get all buildings"""
    buildings = Building.query.filter_by(is_active=True).all()
    return jsonify([b.to_dict() for b in buildings]), 200


@bp.route('/<int:building_id>', methods=['GET'])
def get_building(building_id):
    """Get building by ID"""
    building = Building.query.get_or_404(building_id)
    return jsonify(building.to_dict()), 200


@bp.route('/', methods=['POST'])
def create_building():
    """Create a new building"""
    data = request.get_json()

    if not data or not data.get('name') or not data.get('latitude') or not data.get('longitude'):
        return jsonify({'error': 'Missing required fields'}), 400

    building = Building(
        name=data['name'],
        description=data.get('description'),
        address=data.get('address'),
        latitude=data['latitude'],
        longitude=data['longitude'],
        total_floors=data.get('total_floors', 1),
        building_type=data.get('building_type'),
        metadata=data.get('metadata', {})
    )

    db.session.add(building)
    db.session.commit()

    return jsonify(building.to_dict()), 201


@bp.route('/<int:building_id>', methods=['PUT'])
def update_building(building_id):
    """Update building"""
    building = Building.query.get_or_404(building_id)
    data = request.get_json()

    if 'name' in data:
        building.name = data['name']
    if 'description' in data:
        building.description = data['description']
    if 'address' in data:
        building.address = data['address']
    if 'latitude' in data:
        building.latitude = data['latitude']
    if 'longitude' in data:
        building.longitude = data['longitude']
    if 'total_floors' in data:
        building.total_floors = data['total_floors']
    if 'building_type' in data:
        building.building_type = data['building_type']
    if 'metadata' in data:
        building.metadata = data['metadata']
    if 'is_active' in data:
        building.is_active = data['is_active']

    db.session.commit()
    return jsonify(building.to_dict()), 200


@bp.route('/<int:building_id>', methods=['DELETE'])
def delete_building(building_id):
    """Delete building (soft delete)"""
    building = Building.query.get_or_404(building_id)
    building.is_active = False
    db.session.commit()
    return jsonify({'message': 'Building deleted successfully'}), 200


@bp.route('/<int:building_id>/floors', methods=['GET'])
def get_building_floors(building_id):
    """Get all floors for a building"""
    building = Building.query.get_or_404(building_id)
    floors = Floor.query.filter_by(building_id=building_id).order_by(Floor.floor_number).all()
    return jsonify([f.to_dict() for f in floors]), 200
