from app import db
from datetime import datetime
from geoalchemy2 import Geometry
from sqlalchemy.dialects.postgresql import JSON


class POICategory(db.Model):
    """Categories for Points of Interest"""
    __tablename__ = 'poi_categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    icon = db.Column(db.String(100))  # Icon identifier
    color = db.Column(db.String(20))  # Hex color code
    description = db.Column(db.Text)

    # Relationships
    pois = db.relationship('POI', backref='category', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'icon': self.icon,
            'color': self.color,
            'description': self.description
        }


class POI(db.Model):
    """Point of Interest model"""
    __tablename__ = 'pois'

    id = db.Column(db.Integer, primary_key=True)
    floor_id = db.Column(db.Integer, db.ForeignKey('floors.id'), nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey('poi_categories.id'))

    # Basic information
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)

    # Location
    x = db.Column(db.Float, nullable=False)  # X coordinate in floor plan
    y = db.Column(db.Float, nullable=False)  # Y coordinate in floor plan
    position = db.Column(Geometry('POINT', srid=4326))  # Geographic position

    # Visual markers
    icon = db.Column(db.String(100))
    image_url = db.Column(db.String(500))

    # Properties
    is_navigable = db.Column(db.Boolean, default=True)
    is_accessible = db.Column(db.Boolean, default=True)  # Wheelchair accessible
    is_public = db.Column(db.Boolean, default=True)

    # Additional data
    metadata = db.Column(JSON)  # Opening hours, contact info, etc.
    tags = db.Column(JSON)  # Searchable tags

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'floor_id': self.floor_id,
            'category_id': self.category_id,
            'category': self.category.to_dict() if self.category else None,
            'name': self.name,
            'description': self.description,
            'x': self.x,
            'y': self.y,
            'icon': self.icon,
            'image_url': self.image_url,
            'is_navigable': self.is_navigable,
            'is_accessible': self.is_accessible,
            'is_public': self.is_public,
            'metadata': self.metadata,
            'tags': self.tags,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
