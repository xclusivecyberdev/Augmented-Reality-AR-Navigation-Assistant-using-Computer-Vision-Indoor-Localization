# System Architecture

Complete system architecture documentation for the AR Indoor Navigation Assistant.

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Mobile AR App (Client)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  AR Engine   │  │ Sensor Fusion│  │   Beacon     │     │
│  │ ARCore/ARKit │  │ Gyro/Accel   │  │  Detection   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Navigation Service & Route Calculation        │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTPS/REST API
┌─────────────────────────────────────────────────────────────┐
│                    Backend API Server                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Flask REST API with JWT Authentication        │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   A* Path    │  │  Localization│  │    Cache     │     │
│  │   Finding    │  │    Service   │  │   (Redis)    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │            PostgreSQL + PostGIS Database              │  │
│  │         (Buildings, Maps, POIs, Navigation)           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                  Admin Dashboard (React)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Building   │  │   Floor Plan │  │     POI      │     │
│  │  Management  │  │    Editor    │  │   Manager    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────────────────────────┐   │
│  │  Navigation  │  │      Beacon Calibration          │   │
│  │Graph Editor  │  │     & QR Generation              │   │
│  └──────────────┘  └──────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Mobile Application

**Technology Stack:**
- React Native 0.72+
- ViroReact (AR)
- React Navigation
- Axios (HTTP client)
- TensorFlow Lite (ML inference)

**Key Modules:**

#### AR Engine (`services/ARService.js`)
- Manages ARCore/ARKit session
- Creates and updates AR anchors
- Renders 3D navigation elements
- Handles coordinate transformations

#### Sensor Fusion (`services/SensorFusionService.js`)
- Combines gyroscope, accelerometer, magnetometer
- Complementary filter for orientation
- Dead reckoning for position estimation
- Kalman filtering for noise reduction

#### Beacon Service (`services/BeaconService.js`)
- BLE beacon scanning and ranging
- WiFi fingerprinting
- QR code detection and parsing
- Trilateration for position calculation

#### Navigation Service (`services/NavigationService.js`)
- Route calculation interface
- Turn-by-turn guidance
- Voice feedback (TTS)
- Route recalculation on deviation

**Data Flow:**
```
Sensors → Sensor Fusion → Position Estimate
                ↓
Beacons → Localization → Corrected Position
                ↓
        Navigation Service → Route Following
                ↓
         AR Service → Visual Overlays
```

### 2. Backend API

**Technology Stack:**
- Python Flask 3.0
- PostgreSQL 14 with PostGIS
- Redis 7 (caching)
- SQLAlchemy (ORM)
- Gunicorn (WSGI server)

**Architecture Pattern:** RESTful API with JWT authentication

**Key Modules:**

#### Models (`app/models/`)
- `Building`: Building information
- `Floor`: Floor plans and metadata
- `POI`: Points of Interest
- `NavigationNode`: Graph vertices
- `NavigationEdge`: Graph edges
- `Beacon`: Positioning anchors
- `User`: Authentication

#### Services (`app/services/`)
- `PathfindingService`: A* algorithm implementation
- Trilateration for beacon-based positioning
- Route optimization and caching

#### Routes (`app/routes/`)
- `/auth`: Authentication endpoints
- `/buildings`: Building management
- `/maps`: Floor plan operations
- `/pois`: POI CRUD operations
- `/navigation`: Pathfinding and routing
- `/beacons`: Beacon management

**Database Schema:**

```sql
buildings
├── floors
│   ├── pois
│   ├── navigation_nodes
│   └── beacons
└── routes

navigation_nodes
├── outgoing_edges → navigation_edges
└── incoming_edges → navigation_edges
```

### 3. Admin Dashboard

**Technology Stack:**
- React 18
- Material-UI 5
- Vite (build tool)
- Konva/Fabric.js (canvas editing)
- Axios (HTTP client)

**Key Features:**
- Building and floor management
- Interactive floor plan editor
- POI placement and categorization
- Navigation graph visualization
- Beacon deployment planning
- QR code generation

### 4. Computer Vision & SLAM

**Indoor Localization Pipeline:**

```
Camera Frame
    ↓
Feature Detection (ORB)
    ↓
Feature Matching
    ↓
Pose Estimation (PnP)
    ↓
Bundle Adjustment
    ↓
Position & Orientation
```

**Technologies:**
- OpenCV for image processing
- ORB-SLAM2 for visual SLAM
- ARCore/ARKit for native tracking
- Sensor fusion for drift correction

## Data Models

### Building Hierarchy

```
Building
└── Floors
    ├── POIs
    ├── Navigation Nodes
    │   └── Navigation Edges
    └── Beacons
```

### Navigation Graph

```
Graph = (V, E)

V = {NavigationNode}
  - Position (x, y, floor_id)
  - Type (junction, poi, entrance, stairs, elevator)
  - Accessibility

E = {NavigationEdge}
  - Connection (from_node, to_node)
  - Distance
  - Type (corridor, stairs, elevator)
  - Bidirectionality
  - Accessibility
```

### Coordinate Systems

**1. Geographic (WGS84)**
- Building entrance coordinates
- Format: (latitude, longitude)

**2. Floor Plan (Pixel)**
- Image-based coordinates
- Origin: Top-left corner
- Units: Pixels

**3. Local Metric (Meters)**
- Real-world measurements
- Origin: Building entrance
- Units: Meters

**4. AR World (Unity)**
- AR engine coordinate space
- Origin: Initial camera position
- Units: Meters

**Transformations:**
```
Geographic ←→ Local Metric ←→ Floor Plan
                ↓
           AR World ←→ Screen
```

## Algorithms

### 1. A* Pathfinding

```python
def a_star(start, goal, graph):
    open_set = PriorityQueue()
    open_set.put((0, start))
    came_from = {}
    g_score = {start: 0}
    f_score = {start: heuristic(start, goal)}

    while not open_set.empty():
        current = open_set.get()[1]

        if current == goal:
            return reconstruct_path(came_from, current)

        for neighbor in graph.neighbors(current):
            tentative_g = g_score[current] + dist(current, neighbor)

            if neighbor not in g_score or tentative_g < g_score[neighbor]:
                came_from[neighbor] = current
                g_score[neighbor] = tentative_g
                f_score[neighbor] = tentative_g + heuristic(neighbor, goal)
                open_set.put((f_score[neighbor], neighbor))

    return None
```

**Heuristic:** Euclidean distance with floor penalties

### 2. Beacon Trilateration

```python
def trilaterate(beacons, rssi_values):
    positions = []
    weights = []

    for beacon, rssi in zip(beacons, rssi_values):
        distance = rssi_to_distance(rssi, beacon.measured_power)
        weight = 1 / (distance + 1)

        positions.append((beacon.x, beacon.y))
        weights.append(weight)

    # Weighted average
    total_weight = sum(weights)
    x = sum(p[0] * w for p, w in zip(positions, weights)) / total_weight
    y = sum(p[1] * w for p, w in zip(positions, weights)) / total_weight

    return (x, y)
```

### 3. Sensor Fusion (Complementary Filter)

```python
def complementary_filter(gyro, accel, mag, alpha=0.98):
    # High-pass filter on gyroscope
    orientation_gyro = integrate_gyro(gyro, dt)

    # Low-pass filter on accelerometer/magnetometer
    orientation_accel = calculate_from_accel_mag(accel, mag)

    # Combine
    orientation = alpha * orientation_gyro + (1 - alpha) * orientation_accel

    return orientation
```

## Security

### Authentication Flow

```
Client → POST /auth/login (username, password)
Server → Verify credentials
Server → Generate JWT token
Server → Return {token, user}
Client → Store token
Client → Include token in headers: "Authorization: Bearer {token}"
Server → Verify token on each request
```

### JWT Token Structure

```json
{
  "user_id": 123,
  "username": "admin",
  "role": "admin",
  "exp": 1640000000
}
```

### API Security Measures

- JWT-based authentication
- HTTPS only in production
- CORS restrictions
- Rate limiting (1000 req/hour)
- Input validation
- SQL injection protection (ORM)
- XSS protection

## Scalability

### Horizontal Scaling

**Backend:**
```
Load Balancer (Nginx)
├── API Server 1
├── API Server 2
└── API Server N

Redis Cluster
└── Session Store

PostgreSQL
└── Read Replicas
```

**Caching Strategy:**
- Building metadata: 1 hour
- Floor plans: 24 hours
- Navigation graphs: 1 hour
- Routes: 5 minutes

### Performance Optimization

**Backend:**
- Database indexing on foreign keys
- Connection pooling
- Query optimization
- Spatial indexes (PostGIS)
- Result caching (Redis)

**Mobile:**
- AR object pooling
- Level of detail (LOD)
- View frustum culling
- Texture compression
- Route pre-calculation

## Monitoring & Logging

### Metrics

- API response times
- Error rates
- Active users
- Route calculations/min
- Beacon localization accuracy
- AR tracking quality

### Logging

```python
import logging

logger.info(f"Route calculated: {start} → {end}, distance: {dist}m")
logger.warning(f"Low tracking quality: {quality}")
logger.error(f"Pathfinding failed: {error}")
```

## Deployment

### Production Stack

```
├── Frontend (Admin Dashboard)
│   └── Nginx (Static files)
├── Backend API
│   ├── Gunicorn (WSGI)
│   └── Nginx (Reverse proxy)
├── Database
│   └── PostgreSQL + PostGIS
├── Cache
│   └── Redis
└── Mobile App
    ├── Google Play Store (Android)
    └── Apple App Store (iOS)
```

### CI/CD Pipeline

```
Code Push → GitHub
    ↓
GitHub Actions
    ↓
Run Tests
    ↓
Build Docker Images
    ↓
Deploy to Production
```

## Future Enhancements

1. **Machine Learning**
   - Predictive routing based on congestion
   - Automatic POI categorization
   - Visual landmark recognition

2. **Cloud Anchors**
   - Shared AR experiences
   - Persistent AR content

3. **Real-time Collaboration**
   - Live position sharing
   - Group navigation

4. **Analytics Dashboard**
   - Popular routes
   - Dwell time analysis
   - Heatmaps

5. **Offline Mode**
   - Download maps for offline use
   - Local pathfinding
   - Cached AR models
