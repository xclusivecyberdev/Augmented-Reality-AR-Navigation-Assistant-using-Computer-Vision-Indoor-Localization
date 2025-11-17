# Project Structure

Complete directory structure of the AR Indoor Navigation system.

```
Augmented-Reality-AR-Navigation-Assistant/
│
├── backend/                          # Python Flask Backend API
│   ├── app/
│   │   ├── __init__.py              # Flask app factory
│   │   ├── models/                   # Database models
│   │   │   ├── __init__.py
│   │   │   ├── building.py          # Building model
│   │   │   ├── floor.py             # Floor model
│   │   │   ├── poi.py               # POI models
│   │   │   ├── navigation.py        # Navigation graph models
│   │   │   ├── beacon.py            # Beacon model
│   │   │   └── user.py              # User model
│   │   ├── routes/                   # API endpoints
│   │   │   ├── __init__.py
│   │   │   ├── auth.py              # Authentication routes
│   │   │   ├── buildings.py         # Building management
│   │   │   ├── maps.py              # Floor plan operations
│   │   │   ├── pois.py              # POI endpoints
│   │   │   ├── navigation.py        # Pathfinding routes
│   │   │   └── beacons.py           # Beacon management
│   │   └── services/                 # Business logic
│   │       ├── __init__.py
│   │       └── pathfinding.py       # A* algorithm implementation
│   ├── uploads/                      # Uploaded floor plans
│   │   └── .gitkeep
│   ├── config.py                     # Configuration
│   ├── run.py                        # Application entry point
│   ├── requirements.txt              # Python dependencies
│   ├── Dockerfile                    # Docker configuration
│   ├── docker-compose.yml            # Multi-container setup
│   └── .env.example                  # Environment variables template
│
├── mobile/                           # React Native Mobile App
│   ├── src/
│   │   ├── screens/                  # App screens
│   │   │   ├── HomeScreen.js         # Home dashboard
│   │   │   ├── BuildingListScreen.js # Building selection
│   │   │   ├── BuildingMapScreen.js  # Floor map & POI selection
│   │   │   ├── ARNavigationScreen.js # AR navigation view
│   │   │   ├── SearchScreen.js       # POI search
│   │   │   └── SettingsScreen.js     # User settings
│   │   ├── services/                 # Core services
│   │   │   ├── ARService.js          # AR engine wrapper
│   │   │   ├── SensorFusionService.js # Sensor data processing
│   │   │   ├── BeaconService.js      # Beacon scanning & localization
│   │   │   └── NavigationService.js  # Route guidance & TTS
│   │   ├── config/
│   │   │   └── api.js                # API configuration
│   │   └── assets/                   # Images and resources
│   │       └── logo.png              # App logo
│   ├── android/                      # Android project files
│   ├── ios/                          # iOS project files
│   ├── App.js                        # Root component
│   ├── index.js                      # Entry point
│   ├── package.json                  # Dependencies
│   ├── babel.config.js               # Babel configuration
│   └── app.json                      # App metadata
│
├── admin-dashboard/                  # React Admin Web Interface
│   ├── src/
│   │   ├── pages/                    # Page components
│   │   │   ├── Dashboard.jsx         # Main dashboard
│   │   │   ├── Buildings/
│   │   │   │   ├── BuildingsList.jsx # Building list
│   │   │   │   └── BuildingEdit.jsx  # Building form
│   │   │   ├── Floors/
│   │   │   │   └── FloorEditor.jsx   # Floor plan editor
│   │   │   ├── POIs/
│   │   │   │   └── POIManager.jsx    # POI management
│   │   │   ├── Navigation/
│   │   │   │   └── NavigationEditor.jsx # Graph editor
│   │   │   ├── Beacons/
│   │   │   │   └── BeaconManager.jsx # Beacon configuration
│   │   │   └── Settings.jsx          # System settings
│   │   ├── components/
│   │   │   └── Layout.jsx            # App layout
│   │   ├── services/
│   │   │   └── api.js                # API client
│   │   └── main.jsx                  # Entry point
│   ├── index.html                    # HTML template
│   ├── package.json                  # Dependencies
│   └── vite.config.js                # Vite configuration
│
├── docs/                             # Documentation
│   ├── SETUP.md                      # Installation guide
│   ├── API.md                        # API documentation
│   ├── INDOOR_MAPPING.md             # Mapping guidelines
│   ├── AR_INTEGRATION.md             # AR development guide
│   ├── DATASET_FORMAT.md             # Data format specification
│   └── ARCHITECTURE.md               # System architecture
│
├── datasets/                         # Example datasets
│   ├── sample-mall.json              # Shopping mall example
│   ├── sample-airport.json           # (to be added)
│   └── sample-hospital.json          # (to be added)
│
├── README.md                         # Project overview
├── .gitignore                        # Git ignore rules
└── PROJECT_STRUCTURE.md              # This file
```

## Component Descriptions

### Backend (`/backend`)

The Flask-based REST API server that handles all business logic and data storage.

**Key Responsibilities:**
- Building and map management
- POI CRUD operations
- A* pathfinding algorithm
- Beacon-based localization
- User authentication (JWT)

### Mobile App (`/mobile`)

React Native cross-platform mobile application with AR capabilities.

**Key Features:**
- ARCore/ARKit integration
- Real-time navigation with AR overlays
- Sensor fusion (gyro, accel, mag)
- BLE beacon scanning
- WiFi fingerprinting
- QR code detection
- Turn-by-turn voice guidance

### Admin Dashboard (`/admin-dashboard`)

React web application for building managers and administrators.

**Key Features:**
- Building and floor management
- Floor plan upload and editing
- POI placement and categorization
- Navigation graph visualization
- Beacon deployment planning
- QR code generation

### Documentation (`/docs`)

Comprehensive guides and references for developers and administrators.

**Includes:**
- Setup and installation
- API reference
- Indoor mapping best practices
- AR integration guide
- Data format specifications
- Architecture overview

### Datasets (`/datasets`)

Example configurations for different building types.

**Sample Buildings:**
- Shopping mall
- Airport terminal
- Hospital
- University campus

## Technology Stack Summary

### Backend
- **Framework**: Flask 3.0
- **Database**: PostgreSQL 14 + PostGIS
- **Cache**: Redis 7
- **Language**: Python 3.10+

### Mobile
- **Framework**: React Native 0.72
- **AR**: ViroReact (ARCore/ARKit)
- **Navigation**: React Navigation 6
- **Language**: JavaScript/ES6

### Admin Dashboard
- **Framework**: React 18
- **UI Library**: Material-UI 5
- **Build Tool**: Vite
- **Language**: JavaScript/JSX

## Development Workflow

1. **Backend Development**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   python run.py
   ```

2. **Mobile Development**
   ```bash
   cd mobile
   npm install
   npm run android  # or npm run ios
   ```

3. **Admin Dashboard Development**
   ```bash
   cd admin-dashboard
   npm install
   npm run dev
   ```

## Port Configuration

- Backend API: `http://localhost:5000`
- Admin Dashboard: `http://localhost:3000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## File Naming Conventions

- **Python**: `snake_case.py`
- **JavaScript/React**: `PascalCase.jsx` for components, `camelCase.js` for services
- **Documentation**: `UPPERCASE.md`
- **Configuration**: `lowercase.config.js`

## Build & Deployment

### Backend
```bash
cd backend
docker-compose up -d
```

### Mobile App
```bash
cd mobile
# Android
cd android && ./gradlew assembleRelease
# iOS
cd ios && xcodebuild -workspace...
```

### Admin Dashboard
```bash
cd admin-dashboard
npm run build
```

## Testing Structure

```
backend/tests/
├── test_models.py
├── test_routes.py
└── test_pathfinding.py

mobile/
├── __tests__/
│   ├── services/
│   └── screens/

admin-dashboard/
└── src/__tests__/
```

## Contributing

When adding new features:
1. Update relevant documentation
2. Add tests
3. Follow existing code style
4. Update this structure file if needed
