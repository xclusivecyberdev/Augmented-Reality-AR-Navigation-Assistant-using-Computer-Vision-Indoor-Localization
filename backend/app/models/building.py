from app import db
from datetime import datetime
from geoalchemy2 import Geometry
from sqlalchemy.dialects.postgresql import JSON


class Building(db.Model):
    """Building model representing an indoor space"""
    __tablename__ = 'buildings'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    address = db.Column(db.String(500))

    # Geographic location (entrance/center point)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)

    # Building geometry
    boundary = db.Column(Geometry('POLYGON', srid=4326))

    # Metadata
    total_floors = db.Column(db.Integer, default=1)
    building_type = db.Column(db.String(50))  # mall, airport, hospital, university
    metadata = db.Column(JSON)  # Additional building information

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Status
    is_active = db.Column(db.Boolean, default=True)

    # Relationships
    floors = db.relationship('Floor', backref='building', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'address': self.address,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'total_floors': self.total_floors,
            'building_type': self.building_type,
            'metadata': self.metadata,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
