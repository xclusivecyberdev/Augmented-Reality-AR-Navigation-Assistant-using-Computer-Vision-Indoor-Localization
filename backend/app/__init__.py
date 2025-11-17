from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from config import config
import os

db = SQLAlchemy()
migrate = Migrate()


def create_app(config_name=None):
    """Application factory pattern"""
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, origins=app.config['CORS_ORIGINS'])

    # Create upload folder
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Register blueprints
    from app.routes import buildings, maps, navigation, pois, beacons, auth

    app.register_blueprint(auth.bp, url_prefix='/api/auth')
    app.register_blueprint(buildings.bp, url_prefix='/api/buildings')
    app.register_blueprint(maps.bp, url_prefix='/api/maps')
    app.register_blueprint(pois.bp, url_prefix='/api/pois')
    app.register_blueprint(navigation.bp, url_prefix='/api/navigation')
    app.register_blueprint(beacons.bp, url_prefix='/api/beacons')

    # Health check endpoint
    @app.route('/health')
    def health():
        return {'status': 'healthy', 'service': 'AR Navigation Backend'}

    return app
