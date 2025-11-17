from app import db
from datetime import datetime
from geoalchemy2 import Geometry
from sqlalchemy.dialects.postgresql import JSON


class NavigationNode(db.Model):
    """Navigation graph node"""
    __tablename__ = 'navigation_nodes'

    id = db.Column(db.Integer, primary_key=True)
    floor_id = db.Column(db.Integer, db.ForeignKey('floors.id'), nullable=False)

    # Position
    x = db.Column(db.Float, nullable=False)
    y = db.Column(db.Float, nullable=False)
    position = db.Column(Geometry('POINT', srid=4326))

    # Node type
    node_type = db.Column(db.String(50))  # junction, poi, entrance, exit, stairs, elevator

    # Properties
    is_accessible = db.Column(db.Boolean, default=True)  # Wheelchair accessible
    is_indoor = db.Column(db.Boolean, default=True)

    # Connected POI or feature
    poi_id = db.Column(db.Integer, db.ForeignKey('pois.id'))

    # Metadata
    metadata = db.Column(JSON)

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    outgoing_edges = db.relationship('NavigationEdge',
                                    foreign_keys='NavigationEdge.from_node_id',
                                    backref='from_node',
                                    lazy='dynamic',
                                    cascade='all, delete-orphan')
    incoming_edges = db.relationship('NavigationEdge',
                                    foreign_keys='NavigationEdge.to_node_id',
                                    backref='to_node',
                                    lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'floor_id': self.floor_id,
            'x': self.x,
            'y': self.y,
            'node_type': self.node_type,
            'is_accessible': self.is_accessible,
            'is_indoor': self.is_indoor,
            'poi_id': self.poi_id,
            'metadata': self.metadata
        }


class NavigationEdge(db.Model):
    """Navigation graph edge (connection between nodes)"""
    __tablename__ = 'navigation_edges'

    id = db.Column(db.Integer, primary_key=True)
    from_node_id = db.Column(db.Integer, db.ForeignKey('navigation_nodes.id'), nullable=False)
    to_node_id = db.Column(db.Integer, db.ForeignKey('navigation_nodes.id'), nullable=False)

    # Edge properties
    distance = db.Column(db.Float, nullable=False)  # Distance in meters
    edge_type = db.Column(db.String(50))  # corridor, stairs, elevator, escalator, outdoor

    # Directionality
    is_bidirectional = db.Column(db.Boolean, default=True)

    # Accessibility
    is_accessible = db.Column(db.Boolean, default=True)
    requires_stairs = db.Column(db.Boolean, default=False)
    requires_elevator = db.Column(db.Boolean, default=False)

    # Cost factors (for pathfinding)
    base_cost = db.Column(db.Float)  # Base traversal cost
    time_estimate = db.Column(db.Float)  # Estimated time in seconds

    # Metadata
    metadata = db.Column(JSON)

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'from_node_id': self.from_node_id,
            'to_node_id': self.to_node_id,
            'distance': self.distance,
            'edge_type': self.edge_type,
            'is_bidirectional': self.is_bidirectional,
            'is_accessible': self.is_accessible,
            'requires_stairs': self.requires_stairs,
            'requires_elevator': self.requires_elevator,
            'base_cost': self.base_cost,
            'time_estimate': self.time_estimate,
            'metadata': self.metadata
        }


class Route(db.Model):
    """Saved or cached routes"""
    __tablename__ = 'routes'

    id = db.Column(db.Integer, primary_key=True)
    building_id = db.Column(db.Integer, db.ForeignKey('buildings.id'), nullable=False)

    # Route endpoints
    start_node_id = db.Column(db.Integer, db.ForeignKey('navigation_nodes.id'))
    end_node_id = db.Column(db.Integer, db.ForeignKey('navigation_nodes.id'))

    # Route data
    path_nodes = db.Column(JSON)  # Array of node IDs
    path_edges = db.Column(JSON)  # Array of edge IDs
    total_distance = db.Column(db.Float)
    estimated_time = db.Column(db.Float)

    # Route properties
    is_accessible = db.Column(db.Boolean, default=True)
    requires_elevator = db.Column(db.Boolean, default=False)
    floor_changes = db.Column(db.Integer, default=0)

    # Instructions
    instructions = db.Column(JSON)  # Turn-by-turn instructions

    # Metadata
    metadata = db.Column(JSON)

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'building_id': self.building_id,
            'start_node_id': self.start_node_id,
            'end_node_id': self.end_node_id,
            'path_nodes': self.path_nodes,
            'path_edges': self.path_edges,
            'total_distance': self.total_distance,
            'estimated_time': self.estimated_time,
            'is_accessible': self.is_accessible,
            'requires_elevator': self.requires_elevator,
            'floor_changes': self.floor_changes,
            'instructions': self.instructions,
            'metadata': self.metadata,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
