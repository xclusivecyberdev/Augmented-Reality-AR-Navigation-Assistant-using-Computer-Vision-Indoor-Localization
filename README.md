# AR Indoor Navigation Assistant

A comprehensive Augmented Reality-based Navigation system for indoor environments like malls, airports, universities, and hospitals.

## Features

- **AR Navigation**: Real-time directional overlays using ARCore/ARKit
- **Computer Vision**: SLAM-based pose estimation and surface detection
- **Sensor Fusion**: Gyroscope, accelerometer, and magnetometer integration
- **Pathfinding**: A* algorithm for optimal route calculation
- **Multi-floor Navigation**: Support for complex building structures
- **Anchor Detection**: QR codes, BLE beacons, WiFi fingerprinting
- **Accessibility**: Wheelchair-accessible route options
- **Turn-by-Turn Guidance**: Visual and voice feedback
- **Admin Interface**: Easy map management and POI configuration

## Architecture

```
├── backend/              # Flask REST API server
├── mobile/              # React Native mobile app
├── admin-dashboard/     # React admin web interface
├── computer-vision/     # CV algorithms and SLAM
├── datasets/            # Example maps and configurations
└── docs/               # Comprehensive documentation
```

## Quick Start

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

### Mobile App Setup
```bash
cd mobile
npm install
# iOS
cd ios && pod install && cd ..
npm run ios
# Android
npm run android
```

### Admin Dashboard Setup
```bash
cd admin-dashboard
npm install
npm start
```

## Technology Stack

- **Backend**: Python Flask, PostgreSQL with PostGIS, Redis
- **Mobile**: React Native, ARCore/ARKit, OpenCV, TensorFlow Lite
- **Admin**: React, Material-UI, Fabric.js (for map editing)
- **Computer Vision**: OpenCV, ORB-SLAM2, OpenVSLAM
- **Pathfinding**: A* algorithm with obstacle avoidance

## Documentation

- [Setup Guide](docs/SETUP.md)
- [Indoor Mapping Guidelines](docs/INDOOR_MAPPING.md)
- [API Documentation](docs/API.md)
- [AR Integration Guide](docs/AR_INTEGRATION.md)
- [Dataset Format](docs/DATASET_FORMAT.md)

## License

MIT License
