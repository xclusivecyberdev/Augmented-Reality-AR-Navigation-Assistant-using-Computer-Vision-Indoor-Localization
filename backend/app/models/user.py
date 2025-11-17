from app import db
from datetime import datetime
from sqlalchemy.dialects.postgresql import JSON
import bcrypt


class User(db.Model):
    """User model for authentication and preferences"""
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True, nullable=False)
    email = db.Column(db.String(200), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)

    # User profile
    full_name = db.Column(db.String(200))
    avatar_url = db.Column(db.String(500))

    # Role and permissions
    role = db.Column(db.String(50), default='user')  # user, admin, building_manager
    is_active = db.Column(db.Boolean, default=True)

    # Preferences
    preferences = db.Column(JSON)  # Navigation preferences, accessibility needs
    accessibility_mode = db.Column(db.Boolean, default=False)
    preferred_language = db.Column(db.String(10), default='en')

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)

    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = bcrypt.hashpw(
            password.encode('utf-8'),
            bcrypt.gensalt()
        ).decode('utf-8')

    def check_password(self, password):
        """Verify password"""
        return bcrypt.checkpw(
            password.encode('utf-8'),
            self.password_hash.encode('utf-8')
        )

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'avatar_url': self.avatar_url,
            'role': self.role,
            'is_active': self.is_active,
            'preferences': self.preferences,
            'accessibility_mode': self.accessibility_mode,
            'preferred_language': self.preferred_language,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }
