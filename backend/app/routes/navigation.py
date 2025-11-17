from flask import Blueprint, request, jsonify
from app import db
from app.models import NavigationNode, NavigationEdge, Route, POI, Floor
from app.services.pathfinding import PathfindingService
import math

bp = Blueprint('navigation', __name__)


@bp.route('/nodes', methods=['GET'])
def get_nodes():
    """Get navigation nodes"""
    floor_id = request.args.get('floor_id', type=int)

    query = NavigationNode.query
    if floor_id:
        query = query.filter_by(floor_id=floor_id)

    nodes = query.all()
    return jsonify([n.to_dict() for n in nodes]), 200


@bp.route('/nodes', methods=['POST'])
def create_node():
    """Create navigation node"""
    data = request.get_json()

    if not data or not data.get('floor_id') or data.get('x') is None or data.get('y') is None:
        return jsonify({'error': 'Missing required fields'}), 400

    node = NavigationNode(
        floor_id=data['floor_id'],
        x=data['x'],
        y=data['y'],
        node_type=data.get('node_type', 'junction'),
        is_accessible=data.get('is_accessible', True),
        is_indoor=data.get('is_indoor', True),
        poi_id=data.get('poi_id'),
        metadata=data.get('metadata', {})
    )

    db.session.add(node)
    db.session.commit()

    return jsonify(node.to_dict()), 201


@bp.route('/edges', methods=['POST'])
def create_edge():
    """Create navigation edge"""
    data = request.get_json()

    if not data or not data.get('from_node_id') or not data.get('to_node_id'):
        return jsonify({'error': 'Missing required fields'}), 400

    # Get nodes
    from_node = NavigationNode.query.get_or_404(data['from_node_id'])
    to_node = NavigationNode.query.get_or_404(data['to_node_id'])

    # Calculate distance if not provided
    distance = data.get('distance')
    if not distance:
        distance = math.sqrt((to_node.x - from_node.x)**2 + (to_node.y - from_node.y)**2)

    edge = NavigationEdge(
        from_node_id=data['from_node_id'],
        to_node_id=data['to_node_id'],
        distance=distance,
        edge_type=data.get('edge_type', 'corridor'),
        is_bidirectional=data.get('is_bidirectional', True),
        is_accessible=data.get('is_accessible', True),
        requires_stairs=data.get('requires_stairs', False),
        requires_elevator=data.get('requires_elevator', False),
        base_cost=data.get('base_cost', distance),
        time_estimate=data.get('time_estimate', distance / 1.4),
        metadata=data.get('metadata', {})
    )

    db.session.add(edge)
    db.session.commit()

    return jsonify(edge.to_dict()), 201


@bp.route('/route', methods=['POST'])
def calculate_route():
    """Calculate navigation route"""
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Missing request body'}), 400

    # Get parameters
    building_id = data.get('building_id')
    start_floor_id = data.get('start_floor_id')
    start_x = data.get('start_x')
    start_y = data.get('start_y')
    start_poi_id = data.get('start_poi_id')

    end_floor_id = data.get('end_floor_id')
    end_x = data.get('end_x')
    end_y = data.get('end_y')
    end_poi_id = data.get('end_poi_id')

    accessible_only = data.get('accessible_only', False)

    # Validate inputs
    if not building_id:
        return jsonify({'error': 'building_id is required'}), 400

    # Initialize pathfinding service
    pathfinder = PathfindingService()
    pathfinder.build_graph(building_id, accessible_only=accessible_only)

    # Determine start node
    if start_poi_id:
        poi = POI.query.get_or_404(start_poi_id)
        start_node = pathfinder.find_nearest_node(poi.floor_id, poi.x, poi.y)
    elif start_floor_id and start_x is not None and start_y is not None:
        start_node = pathfinder.find_nearest_node(start_floor_id, start_x, start_y)
    else:
        return jsonify({'error': 'Start location not specified'}), 400

    # Determine end node
    if end_poi_id:
        poi = POI.query.get_or_404(end_poi_id)
        end_node = pathfinder.find_nearest_node(poi.floor_id, poi.x, poi.y)
    elif end_floor_id and end_x is not None and end_y is not None:
        end_node = pathfinder.find_nearest_node(end_floor_id, end_x, end_y)
    else:
        return jsonify({'error': 'End location not specified'}), 400

    if not start_node or not end_node:
        return jsonify({'error': 'Could not find navigation nodes'}), 404

    # Calculate path
    path_result = pathfinder.find_path(start_node.id, end_node.id, accessible_only)

    if not path_result:
        return jsonify({'error': 'No path found'}), 404

    # Save route (optional)
    route = Route(
        building_id=building_id,
        start_node_id=start_node.id,
        end_node_id=end_node.id,
        path_nodes=path_result['path_nodes'],
        path_edges=path_result['path_edges'],
        total_distance=path_result['total_distance'],
        estimated_time=path_result['estimated_time'],
        is_accessible=accessible_only,
        requires_elevator=path_result['requires_elevator'],
        floor_changes=path_result['floor_changes'],
        instructions=path_result['instructions']
    )

    db.session.add(route)
    db.session.commit()

    return jsonify({
        'route_id': route.id,
        'path': path_result,
        'start_node': start_node.to_dict(),
        'end_node': end_node.to_dict()
    }), 200


@bp.route('/routes/<int:route_id>', methods=['GET'])
def get_route(route_id):
    """Get saved route"""
    route = Route.query.get_or_404(route_id)
    return jsonify(route.to_dict()), 200


@bp.route('/nearest-node', methods=['POST'])
def find_nearest_node():
    """Find nearest navigation node to a position"""
    data = request.get_json()

    if not data or not data.get('floor_id') or \
       data.get('x') is None or data.get('y') is None:
        return jsonify({'error': 'Missing required fields'}), 400

    nodes = NavigationNode.query.filter_by(floor_id=data['floor_id']).all()

    if not nodes:
        return jsonify({'error': 'No nodes found on this floor'}), 404

    nearest = min(
        nodes,
        key=lambda n: math.sqrt((n.x - data['x'])**2 + (n.y - data['y'])**2)
    )

    distance = math.sqrt((nearest.x - data['x'])**2 + (nearest.y - data['y'])**2)

    return jsonify({
        'node': nearest.to_dict(),
        'distance': distance
    }), 200
