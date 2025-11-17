# Dataset Format Specification

Complete specification for indoor navigation map data formats.

## Overview

This document describes the JSON format for storing indoor navigation maps, including buildings, floors, POIs, navigation graphs, and beacons.

## Complete Building Dataset

```json
{
  "version": "1.0",
  "building": {
    "id": 1,
    "name": "Central Shopping Mall",
    "building_type": "mall",
    "address": "123 Main Street, City, State 12345",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "total_floors": 3,
    "metadata": {
      "opening_hours": "10:00-22:00",
      "parking_available": true,
      "wheelchair_accessible": true
    }
  },
  "floors": [...],
  "pois": [...],
  "navigation": {...},
  "beacons": [...]
}
```

## Floor Data Format

```json
{
  "floors": [
    {
      "id": 1,
      "floor_number": 0,
      "floor_name": "Ground Floor",
      "floor_plan_url": "/uploads/floor_1_plan.png",
      "floor_plan_width": 100.0,
      "floor_plan_height": 80.0,
      "transform_matrix": [0.05, 0, 0, 0.05, 0, 0],
      "height_from_ground": 0.0,
      "ceiling_height": 4.0,
      "has_elevator": true,
      "has_stairs": true,
      "has_escalator": true,
      "is_accessible": true,
      "metadata": {
        "area_sqm": 8000,
        "main_entrance": true
      }
    },
    {
      "id": 2,
      "floor_number": 1,
      "floor_name": "First Floor",
      "floor_plan_url": "/uploads/floor_2_plan.png",
      "floor_plan_width": 100.0,
      "floor_plan_height": 80.0,
      "transform_matrix": [0.05, 0, 0, 0.05, 0, 0],
      "height_from_ground": 5.0,
      "ceiling_height": 3.5,
      "has_elevator": true,
      "has_stairs": true,
      "has_escalator": true,
      "is_accessible": true
    }
  ]
}
```

## POI Data Format

```json
{
  "poi_categories": [
    {
      "id": 1,
      "name": "Restroom",
      "icon": "wc",
      "color": "#2196F3"
    },
    {
      "id": 2,
      "name": "Restaurant",
      "icon": "restaurant",
      "color": "#FF5722"
    },
    {
      "id": 3,
      "name": "Shop",
      "icon": "store",
      "color": "#4CAF50"
    }
  ],
  "pois": [
    {
      "id": 1,
      "floor_id": 1,
      "category_id": 3,
      "name": "Apple Store",
      "description": "Premium electronics and accessories",
      "x": 25.5,
      "y": 40.2,
      "icon": "phone_iphone",
      "image_url": "/images/apple-store.jpg",
      "is_navigable": true,
      "is_accessible": true,
      "is_public": true,
      "metadata": {
        "store_number": "A101",
        "phone": "+1-555-0100",
        "opening_hours": "10:00-21:00",
        "website": "https://apple.com"
      },
      "tags": ["electronics", "phones", "computers"]
    },
    {
      "id": 2,
      "floor_id": 1,
      "category_id": 1,
      "name": "Women's Restroom",
      "description": "Accessible restroom facility",
      "x": 15.0,
      "y": 20.5,
      "is_navigable": true,
      "is_accessible": true,
      "is_public": true,
      "tags": ["facilities", "restroom"]
    },
    {
      "id": 3,
      "floor_id": 1,
      "category_id": 2,
      "name": "Starbucks Coffee",
      "description": "Coffee and light refreshments",
      "x": 50.0,
      "y": 30.0,
      "is_navigable": true,
      "is_accessible": true,
      "is_public": true,
      "metadata": {
        "cuisine": "Coffee",
        "seating": 40,
        "takeaway": true
      },
      "tags": ["food", "coffee", "cafe"]
    }
  ]
}
```

## Navigation Graph Format

```json
{
  "navigation": {
    "nodes": [
      {
        "id": 1,
        "floor_id": 1,
        "x": 10.0,
        "y": 10.0,
        "node_type": "entrance",
        "is_accessible": true,
        "is_indoor": true,
        "poi_id": null,
        "metadata": {
          "label": "Main Entrance"
        }
      },
      {
        "id": 2,
        "floor_id": 1,
        "x": 20.0,
        "y": 10.0,
        "node_type": "junction",
        "is_accessible": true,
        "is_indoor": true,
        "poi_id": null
      },
      {
        "id": 3,
        "floor_id": 1,
        "x": 25.5,
        "y": 40.2,
        "node_type": "poi",
        "is_accessible": true,
        "is_indoor": true,
        "poi_id": 1,
        "metadata": {
          "poi_name": "Apple Store"
        }
      },
      {
        "id": 4,
        "floor_id": 1,
        "x": 30.0,
        "y": 10.0,
        "node_type": "stairs",
        "is_accessible": false,
        "is_indoor": true,
        "metadata": {
          "connects_to_floor": 2
        }
      },
      {
        "id": 5,
        "floor_id": 1,
        "x": 35.0,
        "y": 10.0,
        "node_type": "elevator",
        "is_accessible": true,
        "is_indoor": true,
        "metadata": {
          "elevator_id": "ELEV-01",
          "connects_to_floors": [1, 2, 3]
        }
      }
    ],
    "edges": [
      {
        "id": 1,
        "from_node_id": 1,
        "to_node_id": 2,
        "distance": 10.0,
        "edge_type": "corridor",
        "is_bidirectional": true,
        "is_accessible": true,
        "requires_stairs": false,
        "requires_elevator": false,
        "base_cost": 10.0,
        "time_estimate": 7.0
      },
      {
        "id": 2,
        "from_node_id": 2,
        "to_node_id": 3,
        "distance": 30.5,
        "edge_type": "corridor",
        "is_bidirectional": true,
        "is_accessible": true,
        "requires_stairs": false,
        "requires_elevator": false,
        "base_cost": 30.5,
        "time_estimate": 22.0
      },
      {
        "id": 3,
        "from_node_id": 2,
        "to_node_id": 4,
        "distance": 10.0,
        "edge_type": "corridor",
        "is_bidirectional": true,
        "is_accessible": true,
        "requires_stairs": false,
        "requires_elevator": false,
        "base_cost": 10.0,
        "time_estimate": 7.0
      },
      {
        "id": 4,
        "from_node_id": 4,
        "to_node_id": 10,
        "distance": 5.0,
        "edge_type": "stairs",
        "is_bidirectional": true,
        "is_accessible": false,
        "requires_stairs": true,
        "requires_elevator": false,
        "base_cost": 15.0,
        "time_estimate": 20.0,
        "metadata": {
          "floor_change": 1,
          "steps": 20
        }
      },
      {
        "id": 5,
        "from_node_id": 5,
        "to_node_id": 11,
        "distance": 5.0,
        "edge_type": "elevator",
        "is_bidirectional": true,
        "is_accessible": true,
        "requires_stairs": false,
        "requires_elevator": true,
        "base_cost": 10.0,
        "time_estimate": 30.0,
        "metadata": {
          "floor_change": 1
        }
      }
    ]
  }
}
```

## Beacon Data Format

```json
{
  "beacons": [
    {
      "id": 1,
      "floor_id": 1,
      "beacon_id": "BLE-BEACON-001",
      "beacon_type": "ble",
      "x": 20.0,
      "y": 30.0,
      "z": 2.5,
      "signal_range": 10.0,
      "signal_strength": -59,
      "ble_major": 1,
      "ble_minor": 100,
      "calibration_data": {
        "path_loss_exponent": 2.0,
        "measured_power": -59,
        "rssi_at_1m": -59,
        "samples": [
          {"distance": 1.0, "rssi": -59},
          {"distance": 2.0, "rssi": -65},
          {"distance": 5.0, "rssi": -75}
        ]
      },
      "accuracy": 1.5,
      "is_active": true,
      "battery_level": 85,
      "metadata": {
        "installation_date": "2024-01-15",
        "last_maintenance": "2024-06-01"
      }
    },
    {
      "id": 2,
      "floor_id": 1,
      "beacon_id": "WIFI-AP-01",
      "beacon_type": "wifi",
      "x": 40.0,
      "y": 50.0,
      "z": 3.0,
      "signal_range": 30.0,
      "wifi_mac": "00:11:22:33:44:55",
      "wifi_ssid": "MallWiFi-Floor1",
      "calibration_data": {
        "fingerprint_samples": 50,
        "average_rssi": -65
      },
      "accuracy": 3.0,
      "is_active": true
    },
    {
      "id": 3,
      "floor_id": 1,
      "beacon_id": "QR-ENTRANCE-01",
      "beacon_type": "qr_code",
      "x": 10.0,
      "y": 10.0,
      "z": 1.5,
      "qr_code_data": "beacon:QR-ENTRANCE-01:floor:1:x:10.0:y:10.0",
      "qr_code_image_url": "/qrcodes/entrance-01.png",
      "accuracy": 0.5,
      "is_active": true,
      "metadata": {
        "size_cm": 20,
        "location_description": "Main entrance wall"
      }
    }
  ]
}
```

## Route Data Format

```json
{
  "route": {
    "id": 123,
    "building_id": 1,
    "start_node_id": 1,
    "end_node_id": 3,
    "path_nodes": [1, 2, 3],
    "path_edges": [1, 2],
    "total_distance": 40.5,
    "estimated_time": 29.0,
    "is_accessible": true,
    "requires_elevator": false,
    "floor_changes": 0,
    "instructions": [
      {
        "step": 1,
        "type": "start",
        "description": "Start at Main Entrance",
        "floor": 1,
        "position": {"x": 10.0, "y": 10.0}
      },
      {
        "step": 2,
        "type": "corridor",
        "description": "Continue straight for 10.0m",
        "distance": 10.0,
        "floor": 1,
        "position": {"x": 20.0, "y": 10.0}
      },
      {
        "step": 3,
        "type": "corridor",
        "description": "Turn left and continue for 30.5m",
        "distance": 30.5,
        "floor": 1,
        "position": {"x": 25.5, "y": 40.2}
      },
      {
        "step": 4,
        "type": "destination",
        "description": "You have arrived at Apple Store",
        "floor": 1,
        "position": {"x": 25.5, "y": 40.2}
      }
    ]
  }
}
```

## Import/Export Format

### Exporting a Complete Building

```bash
curl -X GET http://localhost:5000/api/buildings/1/export > building_1.json
```

### Importing a Building

```bash
curl -X POST http://localhost:5000/api/buildings/import \
  -H "Content-Type: application/json" \
  -d @building_1.json
```

## Validation Schema

### JSON Schema for Buildings

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["building", "floors"],
  "properties": {
    "version": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+$"
    },
    "building": {
      "type": "object",
      "required": ["name", "latitude", "longitude"],
      "properties": {
        "name": {"type": "string", "minLength": 1},
        "latitude": {"type": "number", "minimum": -90, "maximum": 90},
        "longitude": {"type": "number", "minimum": -180, "maximum": 180},
        "total_floors": {"type": "integer", "minimum": 1}
      }
    },
    "floors": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["floor_number", "floor_plan_width", "floor_plan_height"]
      }
    }
  }
}
```

## Sample Datasets

Example datasets are provided in the `datasets/` directory:

- `sample-mall.json` - Shopping mall with 3 floors
- `sample-airport.json` - Airport terminal
- `sample-hospital.json` - Hospital with accessibility routes
- `sample-university.json` - University campus building

## Data Migration

### Version 1.0 to 1.1

```python
def migrate_v1_to_v1_1(data):
    # Add new fields
    for floor in data['floors']:
        if 'metadata' not in floor:
            floor['metadata'] = {}

    for poi in data['pois']:
        if 'tags' not in poi:
            poi['tags'] = []

    data['version'] = '1.1'
    return data
```

## Best Practices

1. **Validate JSON**: Always validate against schema before import
2. **Backup**: Keep backups before importing large datasets
3. **Incremental Updates**: Update POIs and navigation separately
4. **Version Control**: Track dataset versions
5. **Documentation**: Document custom metadata fields
6. **Test**: Test routes after importing navigation graphs
