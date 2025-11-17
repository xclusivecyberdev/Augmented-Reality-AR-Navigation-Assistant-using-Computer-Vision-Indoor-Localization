# Indoor Mapping Guidelines

Comprehensive guide for creating accurate indoor maps for AR navigation.

## Overview

Creating high-quality indoor maps is crucial for accurate AR navigation. This guide covers best practices for mapping indoor spaces.

## Floor Plan Preparation

### 1. Obtaining Floor Plans

**Sources:**
- Building blueprints from architects
- CAD files (DWG, DXF)
- PDF floor plans
- Manual measurements with laser distance meters

**Recommended Formats:**
- PNG or JPG (high resolution: 300+ DPI)
- SVG (vector format, preferred)
- PDF (can be converted to images)

### 2. Floor Plan Requirements

**Technical Specifications:**
- Minimum resolution: 2000x2000 pixels
- Clear, high-contrast lines
- North orientation marked
- Scale indicator included
- Doors, walls, and corridors clearly visible

**Information to Include:**
- Room numbers
- Door locations
- Stairwells and elevators
- Emergency exits
- Wheelchair-accessible routes

### 3. Coordinate System Setup

**Define Origin Point:**
```json
{
  "origin": {
    "x": 0,
    "y": 0,
    "description": "Main entrance"
  },
  "scale": {
    "pixels_per_meter": 20,
    "real_width_meters": 100,
    "real_height_meters": 80
  }
}
```

**Transform Matrix:**
For converting between pixel coordinates and real-world meters:
```json
{
  "transform_matrix": [
    0.05,  // a: x-scale (meters per pixel)
    0,     // b: x-skew
    0,     // c: y-skew
    0.05,  // d: y-scale
    0,     // e: x-offset
    0      // f: y-offset
  ]
}
```

## Creating Points of Interest (POIs)

### POI Placement Guidelines

1. **Accuracy**: Place POIs at the center of the location
2. **Visibility**: Ensure POIs are easily identifiable
3. **Accessibility**: Mark wheelchair-accessible POIs
4. **Categories**: Use consistent categorization

### POI Types and Icons

```javascript
const poiCategories = {
  restroom: { icon: 'wc', color: '#2196F3' },
  restaurant: { icon: 'restaurant', color: '#FF5722' },
  shop: { icon: 'store', color: '#4CAF50' },
  information: { icon: 'info', color: '#FFC107' },
  exit: { icon: 'exit_to_app', color: '#9E9E9E' },
  elevator: { icon: 'elevator', color: '#673AB7' },
  stairs: { icon: 'stairs', color: '#795548' },
  parking: { icon: 'local_parking', color: '#607D8B' },
  atm: { icon: 'atm', color: '#009688' },
  medical: { icon: 'local_hospital', color: '#F44336' }
};
```

### POI Metadata Example

```json
{
  "id": 1,
  "name": "Starbucks Coffee",
  "category": "restaurant",
  "floor_id": 2,
  "x": 45.5,
  "y": 30.2,
  "description": "Coffee shop on the second floor",
  "is_accessible": true,
  "metadata": {
    "opening_hours": "8:00-22:00",
    "phone": "+1-555-0123",
    "website": "https://starbucks.com"
  },
  "tags": ["coffee", "cafe", "food"]
}
```

## Building Navigation Graphs

### 1. Navigation Node Placement

**Node Types:**
- **Junction**: Corridor intersections
- **POI**: At points of interest
- **Entrance**: Building entrances
- **Exit**: Emergency exits
- **Stairs**: Staircase access points
- **Elevator**: Elevator doors

**Placement Rules:**
- Place nodes at every corridor intersection
- Add nodes at doorways
- Space nodes 3-5 meters apart in corridors
- Always place nodes at floor transitions (stairs, elevators)

### 2. Navigation Edges

**Edge Properties:**
```json
{
  "from_node_id": 1,
  "to_node_id": 2,
  "edge_type": "corridor",
  "distance": 12.5,
  "is_bidirectional": true,
  "is_accessible": true,
  "requires_stairs": false,
  "requires_elevator": false,
  "base_cost": 12.5,
  "time_estimate": 9.0
}
```

**Edge Types:**
- `corridor`: Standard walkway
- `stairs`: Staircase connection
- `elevator`: Elevator connection
- `escalator`: Escalator
- `outdoor`: Outdoor path
- `door`: Through a door

### 3. Multi-Floor Connections

**Vertical Navigation:**
```json
{
  "stairs": {
    "floor_from": 1,
    "floor_to": 2,
    "node_from_id": 15,
    "node_to_id": 42,
    "edge_type": "stairs",
    "time_estimate": 20
  },
  "elevator": {
    "floor_from": 1,
    "floor_to": 2,
    "node_from_id": 18,
    "node_to_id": 45,
    "edge_type": "elevator",
    "time_estimate": 30
  }
}
```

## Beacon Deployment

### 1. BLE Beacon Placement

**Optimal Placement:**
- Height: 2.5-3 meters above ground
- Spacing: 8-10 meters apart
- Line of sight when possible
- Away from metal surfaces

**Coverage Map:**
```
Floor Plan:
┌─────────────────────────┐
│  B1    B2    B3    B4   │
│                         │
│  B5    B6    B7    B8   │
│                         │
│  B9    B10   B11   B12  │
└─────────────────────────┘

B = Beacon
Coverage radius: ~10 meters
```

### 2. WiFi Fingerprinting

**WiFi AP Mapping:**
```json
{
  "wifi_access_points": [
    {
      "ssid": "BuildingWiFi-Floor1",
      "bssid": "00:11:22:33:44:55",
      "floor_id": 1,
      "x": 50.0,
      "y": 40.0,
      "typical_rssi": -60
    }
  ]
}
```

**Fingerprinting Process:**
1. Walk a grid pattern on each floor
2. Record WiFi signals every 1-2 meters
3. Record at least 5 samples per location
4. Store RSSI values for each AP

### 3. QR Code Anchors

**QR Code Placement:**
- Near entrances and exits
- At corridor intersections
- Near elevators and stairs
- Every 20-30 meters in long corridors

**QR Code Format:**
```
beacon:BEACON-ID:floor:FLOOR-ID:x:X-COORD:y:Y-COORD
```

**Example:**
```
beacon:QR-ENTRANCE-01:floor:1:x:10.5:y:5.2
```

## Calibration and Testing

### 1. Path Accuracy Testing

**Test Procedure:**
1. Calculate routes between known points
2. Physically walk the route
3. Measure actual distance
4. Compare with calculated distance
5. Adjust navigation graph if error > 5%

### 2. Beacon Calibration

**RSSI Calibration:**
```python
def calibrate_beacon(beacon_id, distance_meters):
    """
    Measure RSSI at known distances
    distances: [1m, 2m, 5m, 10m]
    """
    measurements = [
        (1.0, -59),  # 1 meter
        (2.0, -65),  # 2 meters
        (5.0, -75),  # 5 meters
        (10.0, -85)  # 10 meters
    ]

    # Calculate path loss exponent (n)
    # RSSI = measured_power - 10*n*log10(distance)
    return calculate_path_loss_exponent(measurements)
```

### 3. AR Anchor Verification

**Testing AR Anchors:**
1. Place physical QR codes
2. Scan with mobile app
3. Verify AR overlay alignment
4. Adjust coordinates if misaligned
5. Document offset corrections

## Quality Checklist

- [ ] Floor plans are high-resolution and clear
- [ ] All POIs are correctly placed and categorized
- [ ] Navigation graph is fully connected
- [ ] All floors have vertical connections (stairs/elevators)
- [ ] Wheelchair-accessible routes are marked
- [ ] Beacons provide adequate coverage
- [ ] QR codes are placed at key locations
- [ ] Routes are tested and validated
- [ ] Beacon RSSI is calibrated
- [ ] AR anchors are aligned

## Common Issues and Solutions

### Issue: Inaccurate Routes

**Solution:**
- Verify node positions are accurate
- Check edge distances are correct
- Ensure all connections are bidirectional where appropriate

### Issue: Poor Localization Accuracy

**Solution:**
- Add more beacons for better coverage
- Calibrate beacon RSSI values
- Use WiFi fingerprinting in addition to BLE
- Place QR codes for manual correction

### Issue: AR Overlay Misalignment

**Solution:**
- Recalibrate coordinate transform matrix
- Verify floor plan scale is correct
- Use more QR code anchors
- Improve lighting conditions

## Advanced Techniques

### Dynamic Obstacle Detection

Use computer vision to detect temporary obstacles:
```python
def detect_obstacles(camera_frame):
    # Detect people, furniture, wet floors
    # Update navigation graph dynamically
    # Recalculate routes if needed
    pass
```

### Crowd-sourced Path Optimization

Learn optimal paths from user behavior:
```python
def update_path_costs(route_id, actual_time):
    # Update edge costs based on real usage
    # Adjust for congestion patterns
    # Optimize for time of day
    pass
```

### Predictive Positioning

Use sensor fusion and Kalman filtering:
```python
def predict_position(accel, gyro, mag, last_position):
    # Combine sensor data
    # Apply Kalman filter
    # Predict next position
    return predicted_position
```

## Tools and Resources

**Recommended Tools:**
- QGIS: GIS mapping software
- AutoCAD: CAD file editing
- Inkscape: Vector graphics editor
- Beacon Simulator: Test beacon signals
- WiFi Analyzer: Measure WiFi signals

**Sample Datasets:**
See `datasets/` directory for example configurations.
