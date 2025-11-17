#!/usr/bin/env python3
"""
AR Indoor Navigation Backend Server
"""
import os
from app import create_app, db
from app.models import Building, Floor, POI, POICategory, NavigationNode, NavigationEdge, Beacon, User

app = create_app()


@app.shell_context_processor
def make_shell_context():
    """Add models to shell context for easier debugging"""
    return {
        'db': db,
        'Building': Building,
        'Floor': Floor,
        'POI': POI,
        'POICategory': POICategory,
        'NavigationNode': NavigationNode,
        'NavigationEdge': NavigationEdge,
        'Beacon': Beacon,
        'User': User
    }


@app.cli.command()
def init_db():
    """Initialize the database"""
    db.create_all()
    print("Database initialized successfully!")


@app.cli.command()
def seed_db():
    """Seed database with sample data"""
    # Create sample POI categories
    categories = [
        POICategory(name='Restroom', icon='restroom', color='#2196F3'),
        POICategory(name='Restaurant', icon='restaurant', color='#FF5722'),
        POICategory(name='Shop', icon='store', color='#4CAF50'),
        POICategory(name='Information', icon='info', color='#FFC107'),
        POICategory(name='Exit', icon='exit', color='#9E9E9E'),
        POICategory(name='Elevator', icon='elevator', color='#673AB7'),
        POICategory(name='Stairs', icon='stairs', color='#795548'),
    ]

    for category in categories:
        if not POICategory.query.filter_by(name=category.name).first():
            db.session.add(category)

    # Create admin user
    admin = User.query.filter_by(username='admin').first()
    if not admin:
        admin = User(
            username='admin',
            email='admin@arnavigation.com',
            full_name='Admin User',
            role='admin'
        )
        admin.set_password('admin123')
        db.session.add(admin)

    db.session.commit()
    print("Database seeded successfully!")


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
