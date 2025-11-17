# Setup Guide

Complete setup instructions for the AR Indoor Navigation system.

## Prerequisites

### Backend Requirements
- Python 3.10+
- PostgreSQL 14+ with PostGIS extension
- Redis 7+

### Mobile App Requirements
- Node.js 16+
- React Native CLI
- Android Studio (for Android) or Xcode (for iOS)
- Physical device with AR capabilities

### Admin Dashboard Requirements
- Node.js 16+
- Modern web browser

## Backend Setup

### 1. Install PostgreSQL with PostGIS

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib postgis

# macOS
brew install postgresql postgis
```

### 2. Create Database

```bash
# Create user and database
sudo -u postgres psql

CREATE USER arnavuser WITH PASSWORD 'arnavpass';
CREATE DATABASE ar_navigation OWNER arnavuser;
\c ar_navigation
CREATE EXTENSION postgis;
GRANT ALL PRIVILEGES ON DATABASE ar_navigation TO arnavuser;
\q
```

### 3. Install Redis

```bash
# Ubuntu/Debian
sudo apt-get install redis-server

# macOS
brew install redis
```

### 4. Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Initialize database
python run.py init_db

# Seed sample data
python run.py seed_db

# Run server
python run.py
```

The backend will be available at `http://localhost:5000`

## Mobile App Setup

### 1. Install Dependencies

```bash
cd mobile
npm install

# iOS specific (macOS only)
cd ios && pod install && cd ..
```

### 2. Configure API Endpoint

Edit `src/config/api.js` and set the backend URL:

```javascript
const API_BASE_URL = 'http://YOUR_SERVER_IP:5000/api';
```

### 3. Run the App

```bash
# Android
npm run android

# iOS
npm run ios
```

### 4. Enable AR Features

**Android (ARCore):**
- Requires Android 7.0+ with ARCore support
- Download Google Play Services for AR

**iOS (ARKit):**
- Requires iOS 11+ with A9 chip or later
- ARKit is built-in

## Admin Dashboard Setup

```bash
cd admin-dashboard

# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:5000/api" > .env

# Run development server
npm run dev
```

The dashboard will be available at `http://localhost:3000`

## Docker Deployment (Optional)

### Using Docker Compose

```bash
cd backend
docker-compose up -d
```

This will start:
- PostgreSQL with PostGIS
- Redis
- Backend API server

## Production Deployment

### Backend

```bash
# Install gunicorn
pip install gunicorn

# Run with gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 run:app
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        root /path/to/admin-dashboard/dist;
        try_files $uri /index.html;
    }
}
```

### Mobile App

Build release versions:

```bash
# Android
cd android
./gradlew assembleRelease

# iOS (macOS only)
cd ios
xcodebuild -workspace ARNavigation.xcworkspace -scheme ARNavigation -configuration Release
```

## Troubleshooting

### Database Connection Issues

Check PostgreSQL is running:
```bash
sudo systemctl status postgresql
```

Verify connection:
```bash
psql -U arnavuser -d ar_navigation -h localhost
```

### Redis Connection Issues

Check Redis is running:
```bash
redis-cli ping
# Should return: PONG
```

### Mobile App Build Issues

Clear cache and rebuild:
```bash
# React Native
npm start -- --reset-cache

# Android
cd android && ./gradlew clean && cd ..

# iOS
cd ios && pod install && cd ..
```

### AR Not Working

1. Verify device supports ARCore/ARKit
2. Check camera permissions
3. Ensure good lighting conditions
4. Update Google Play Services (Android)

## Next Steps

- [Indoor Mapping Guidelines](INDOOR_MAPPING.md)
- [API Documentation](API.md)
- [AR Integration Guide](AR_INTEGRATION.md)
- [Dataset Format](DATASET_FORMAT.md)
