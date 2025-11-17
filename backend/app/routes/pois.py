from flask import Blueprint, request, jsonify
from app import db
from app.models import POI, POICategory, Floor

bp = Blueprint('pois', __name__)


@bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all POI categories"""
    categories = POICategory.query.all()
    return jsonify([c.to_dict() for c in categories]), 200


@bp.route('/categories', methods=['POST'])
def create_category():
    """Create POI category"""
    data = request.get_json()

    if not data or not data.get('name'):
        return jsonify({'error': 'Missing required fields'}), 400

    category = POICategory(
        name=data['name'],
        icon=data.get('icon'),
        color=data.get('color'),
        description=data.get('description')
    )

    db.session.add(category)
    db.session.commit()

    return jsonify(category.to_dict()), 201


@bp.route('/', methods=['GET'])
def get_pois():
    """Get POIs with optional filters"""
    floor_id = request.args.get('floor_id', type=int)
    category_id = request.args.get('category_id', type=int)
    search = request.args.get('search')

    query = POI.query

    if floor_id:
        query = query.filter_by(floor_id=floor_id)
    if category_id:
        query = query.filter_by(category_id=category_id)
    if search:
        query = query.filter(POI.name.ilike(f'%{search}%'))

    pois = query.filter_by(is_public=True).all()
    return jsonify([p.to_dict() for p in pois]), 200


@bp.route('/<int:poi_id>', methods=['GET'])
def get_poi(poi_id):
    """Get POI by ID"""
    poi = POI.query.get_or_404(poi_id)
    return jsonify(poi.to_dict()), 200


@bp.route('/', methods=['POST'])
def create_poi():
    """Create a new POI"""
    data = request.get_json()

    if not data or not data.get('floor_id') or not data.get('name') or \
       data.get('x') is None or data.get('y') is None:
        return jsonify({'error': 'Missing required fields'}), 400

    # Verify floor exists
    floor = Floor.query.get_or_404(data['floor_id'])

    poi = POI(
        floor_id=data['floor_id'],
        category_id=data.get('category_id'),
        name=data['name'],
        description=data.get('description'),
        x=data['x'],
        y=data['y'],
        icon=data.get('icon'),
        image_url=data.get('image_url'),
        is_navigable=data.get('is_navigable', True),
        is_accessible=data.get('is_accessible', True),
        is_public=data.get('is_public', True),
        metadata=data.get('metadata', {}),
        tags=data.get('tags', [])
    )

    db.session.add(poi)
    db.session.commit()

    return jsonify(poi.to_dict()), 201


@bp.route('/<int:poi_id>', methods=['PUT'])
def update_poi(poi_id):
    """Update POI"""
    poi = POI.query.get_or_404(poi_id)
    data = request.get_json()

    # Update fields
    if 'category_id' in data:
        poi.category_id = data['category_id']
    if 'name' in data:
        poi.name = data['name']
    if 'description' in data:
        poi.description = data['description']
    if 'x' in data:
        poi.x = data['x']
    if 'y' in data:
        poi.y = data['y']
    if 'icon' in data:
        poi.icon = data['icon']
    if 'image_url' in data:
        poi.image_url = data['image_url']
    if 'is_navigable' in data:
        poi.is_navigable = data['is_navigable']
    if 'is_accessible' in data:
        poi.is_accessible = data['is_accessible']
    if 'is_public' in data:
        poi.is_public = data['is_public']
    if 'metadata' in data:
        poi.metadata = data['metadata']
    if 'tags' in data:
        poi.tags = data['tags']

    db.session.commit()
    return jsonify(poi.to_dict()), 200


@bp.route('/<int:poi_id>', methods=['DELETE'])
def delete_poi(poi_id):
    """Delete POI"""
    poi = POI.query.get_or_404(poi_id)
    db.session.delete(poi)
    db.session.commit()
    return jsonify({'message': 'POI deleted successfully'}), 200


@bp.route('/search', methods=['GET'])
def search_pois():
    """Search POIs by name or tags"""
    query_text = request.args.get('q', '')
    building_id = request.args.get('building_id', type=int)

    if not query_text:
        return jsonify([]), 200

    # Build query
    query = POI.query.filter(
        db.or_(
            POI.name.ilike(f'%{query_text}%'),
            POI.description.ilike(f'%{query_text}%')
        )
    )

    if building_id:
        query = query.join(Floor).filter(Floor.building_id == building_id)

    pois = query.filter_by(is_public=True).limit(20).all()
    return jsonify([p.to_dict() for p in pois]), 200
