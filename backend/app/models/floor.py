from app import db
from datetime import datetime
from sqlalchemy.dialects.postgresql import JSON


class Floor(db.Model):
    """Floor model representing a single floor in a building"""
    __tablename__ = 'floors'

    id = db.Column(db.Integer, primary_key=True)
    building_id = db.Column(db.Integer, db.ForeignKey('buildings.id'), nullable=False)

    # Floor identification
    floor_number = db.Column(db.Integer, nullable=False)  # Can be negative for basement
    floor_name = db.Column(db.String(100))  # e.g., "Ground Floor", "Mezzanine"

    # Floor plan
    floor_plan_url = db.Column(db.String(500))  # URL to floor plan image
    floor_plan_width = db.Column(db.Float)  # Width in meters
    floor_plan_height = db.Column(db.Float)  # Height in meters

    # Coordinate transformation (pixel to real-world)
    # Transform matrix: [a, b, c, d, e, f] for affine transformation
    transform_matrix = db.Column(JSON)

    # Floor metadata
    height_from_ground = db.Column(db.Float)  # Height in meters from ground level
    ceiling_height = db.Column(db.Float)  # Ceiling height in meters
    metadata = db.Column(JSON)

    # Accessibility
    has_elevator = db.Column(db.Boolean, default=False)
    has_stairs = db.Column(db.Boolean, default=True)
    has_escalator = db.Column(db.Boolean, default=False)
    is_accessible = db.Column(db.Boolean, default=True)  # Wheelchair accessible

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    pois = db.relationship('POI', backref='floor', lazy='dynamic', cascade='all, delete-orphan')
    nodes = db.relationship('NavigationNode', backref='floor', lazy='dynamic', cascade='all, delete-orphan')
    beacons = db.relationship('Beacon', backref='floor', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'building_id': self.building_id,
            'floor_number': self.floor_number,
            'floor_name': self.floor_name,
            'floor_plan_url': self.floor_plan_url,
            'floor_plan_width': self.floor_plan_width,
            'floor_plan_height': self.floor_plan_height,
            'transform_matrix': self.transform_matrix,
            'height_from_ground': self.height_from_ground,
            'ceiling_height': self.ceiling_height,
            'has_elevator': self.has_elevator,
            'has_stairs': self.has_stairs,
            'has_escalator': self.has_escalator,
            'is_accessible': self.is_accessible,
            'metadata': self.metadata,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
