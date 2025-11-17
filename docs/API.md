# API Documentation

Complete REST API reference for the AR Indoor Navigation system.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Most endpoints require authentication using JWT tokens.

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin"
  }
}
```

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "username": "user123",
  "email": "user@example.com",
  "password": "password123"
}
```

### Protected Requests

Include the JWT token in the Authorization header:

```http
Authorization: Bearer YOUR_TOKEN_HERE
```

## Buildings

### Get All Buildings

```http
GET /buildings
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Central Mall",
    "building_type": "mall",
    "address": "123 Main St",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "total_floors": 5,
    "is_active": true
  }
]
```

### Get Building by ID

```http
GET /buildings/{id}
```

### Create Building

```http
POST /buildings
Content-Type: application/json

{
  "name": "Central Mall",
  "building_type": "mall",
  "address": "123 Main St",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "total_floors": 5
}
```

### Update Building

```http
PUT /buildings/{id}
Content-Type: application/json

{
  "name": "Updated Name",
  "is_active": false
}
```

### Delete Building

```http
DELETE /buildings/{id}
```

### Get Building Floors

```http
GET /buildings/{id}/floors
```

## Floors

### Create Floor

```http
POST /maps/floors
Content-Type: application/json

{
  "building_id": 1,
  "floor_number": 0,
  "floor_name": "Ground Floor",
  "floor_plan_width": 100.0,
  "floor_plan_height": 80.0,
  "height_from_ground": 0.0,
  "ceiling_height": 3.5,
  "has_elevator": true,
  "is_accessible": true
}
```

### Get Floor

```http
GET /maps/floors/{id}
```

### Upload Floor Plan

```http
POST /maps/floors/{id}/upload
Content-Type: multipart/form-data

file: [floor_plan_image.png]
```

### Update Floor

```http
PUT /maps/floors/{id}
Content-Type: application/json

{
  "floor_name": "Main Level",
  "has_escalator": true
}
```

## Points of Interest (POIs)

### Get POIs

```http
GET /pois?floor_id=1
```

### Search POIs

```http
GET /pois/search?q=restroom&building_id=1
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Restroom - Women",
    "floor_id": 1,
    "category": {
      "name": "Restroom",
      "icon": "restroom",
      "color": "#2196F3"
    },
    "x": 50.5,
    "y": 30.2,
    "is_accessible": true
  }
]
```

### Create POI

```http
POST /pois
Content-Type: application/json

{
  "floor_id": 1,
  "category_id": 1,
  "name": "Apple Store",
  "description": "Electronics and accessories",
  "x": 45.5,
  "y": 60.3,
  "is_navigable": true,
  "is_accessible": true
}
```

### Get POI Categories

```http
GET /pois/categories
```

### Create POI Category

```http
POST /pois/categories
Content-Type: application/json

{
  "name": "Restaurant",
  "icon": "restaurant",
  "color": "#FF5722"
}
```

## Navigation

### Calculate Route

```http
POST /navigation/route
Content-Type: application/json

{
  "building_id": 1,
  "start_poi_id": 5,
  "end_poi_id": 12,
  "accessible_only": false
}
```

**Response:**
```json
{
  "route_id": 123,
  "path": {
    "path_nodes": [1, 5, 8, 12, 15],
    "path_edges": [1, 2, 3, 4],
    "total_distance": 125.5,
    "estimated_time": 90,
    "floor_changes": 1,
    "requires_elevator": false,
    "instructions": [
      {
        "step": 1,
        "type": "start",
        "description": "Start at junction",
        "floor": 1,
        "position": {"x": 10.0, "y": 20.0}
      },
      {
        "step": 2,
        "type": "corridor",
        "description": "Continue straight for 25.5m",
        "distance": 25.5,
        "floor": 1,
        "position": {"x": 35.5, "y": 20.0}
      }
    ]
  }
}
```

### Find Nearest Node

```http
POST /navigation/nearest-node
Content-Type: application/json

{
  "floor_id": 1,
  "x": 45.5,
  "y": 30.2
}
```

### Get Navigation Nodes

```http
GET /navigation/nodes?floor_id=1
```

### Create Navigation Node

```http
POST /navigation/nodes
Content-Type: application/json

{
  "floor_id": 1,
  "x": 50.0,
  "y": 40.0,
  "node_type": "junction",
  "is_accessible": true
}
```

### Create Navigation Edge

```http
POST /navigation/edges
Content-Type: application/json

{
  "from_node_id": 1,
  "to_node_id": 2,
  "edge_type": "corridor",
  "is_bidirectional": true,
  "is_accessible": true
}
```

## Beacons

### Get Beacons

```http
GET /beacons?floor_id=1&type=ble
```

### Create Beacon

```http
POST /beacons
Content-Type: application/json

{
  "floor_id": 1,
  "beacon_id": "BEACON-001",
  "beacon_type": "ble",
  "x": 25.0,
  "y": 35.0,
  "z": 2.5,
  "signal_range": 10.0,
  "ble_major": 1,
  "ble_minor": 100
}
```

### Generate QR Code

```http
POST /beacons/generate-qr
Content-Type: application/json

{
  "beacon_id": 1
}
```

**Response:**
```json
{
  "beacon_id": 1,
  "qr_data": "beacon:BEACON-001:floor:1:x:25.0:y:35.0",
  "qr_image": "data:image/png;base64,iVBORw0KG..."
}
```

### Localize Position

```http
POST /beacons/localize
Content-Type: application/json

{
  "signals": [
    {"beacon_id": "BEACON-001", "rssi": -65},
    {"beacon_id": "BEACON-002", "rssi": -72},
    {"beacon_id": "WIFI-AP-1", "rssi": -58, "type": "wifi"}
  ]
}
```

**Response:**
```json
{
  "floor_id": 1,
  "x": 27.3,
  "y": 38.5,
  "accuracy": 2.0,
  "beacons_used": 3
}
```

## Error Responses

All endpoints return standard error responses:

```json
{
  "error": "Error message description"
}
```

### Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `409` - Conflict
- `500` - Server Error

## Rate Limiting

API requests are limited to 1000 requests per hour per IP address.

## Pagination

List endpoints support pagination:

```http
GET /pois?page=1&per_page=20
```

## Webhooks

Configure webhooks to receive real-time updates:

```http
POST /webhooks
Content-Type: application/json

{
  "url": "https://your-server.com/webhook",
  "events": ["poi.created", "beacon.updated"]
}
```
