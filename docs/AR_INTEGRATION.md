# AR Integration Guide

Complete guide for integrating AR features into the indoor navigation system.

## Overview

This guide covers ARCore (Android) and ARKit (iOS) integration for augmented reality navigation.

## Platform Support

### Android - ARCore

**Requirements:**
- Android 7.0 (API 24) or higher
- ARCore-supported device
- Google Play Services for AR

**Supported Features:**
- Motion tracking
- Environmental understanding
- Light estimation
- Anchors and trackables
- Augmented Images
- Cloud Anchors

### iOS - ARKit

**Requirements:**
- iOS 11.0 or higher
- A9 processor or later
- iPhone 6S and newer

**Supported Features:**
- World tracking
- Plane detection
- Hit testing
- Light estimation
- Image tracking
- Face tracking (iPhone X+)

## AR Session Setup

### Basic AR Scene (ViroReact)

```javascript
import { ViroARScene, ViroText, ViroBox } from 'viro-react';

class ARNavigationScene extends Component {
  render() {
    return (
      <ViroARScene>
        {/* AR content here */}
        <ViroBox
          position={[0, 0, -2]}
          scale={[0.3, 0.3, 0.3]}
          materials={['arrow']}
        />
      </ViroARScene>
    );
  }
}
```

### AR Initialization

```javascript
// Initialize AR service
import ARService from './services/ARService';

async componentDidMount() {
  const initialized = await ARService.initialize();

  if (!initialized) {
    console.error('AR initialization failed');
    return;
  }

  // Start AR session
  this.startARSession();
}
```

## AR Navigation Elements

### 1. Directional Arrows

**Arrow Component:**
```javascript
const ARArrow = ({ position, direction, color }) => {
  return (
    <Viro3DObject
      source={require('./assets/arrow.obj')}
      position={position}
      rotation={[0, direction, 0]}
      scale={[0.3, 0.3, 0.3]}
      type="OBJ"
      materials={[{
        diffuseColor: color || '#2196F3'
      }]}
    />
  );
};
```

**Usage:**
```javascript
<ARArrow
  position={[0, -0.5, -2]}
  direction={calculateDirection(currentPos, targetPos)}
  color="#4CAF50"
/>
```

### 2. POI Labels

**Label Component:**
```javascript
const ARLabel = ({ text, position, distance }) => {
  return (
    <ViroNode position={position}>
      <ViroText
        text={text}
        scale={[0.5, 0.5, 0.5]}
        position={[0, 0.5, 0]}
        style={{
          fontFamily: 'Arial',
          fontSize: 24,
          color: '#FFFFFF',
          textAlign: 'center'
        }}
      />
      <ViroText
        text={`${distance.toFixed(0)}m`}
        scale={[0.4, 0.4, 0.4]}
        position={[0, 0.2, 0]}
        style={{
          fontFamily: 'Arial',
          fontSize: 20,
          color: '#FFFFFF',
          textAlign: 'center'
        }}
      />
      <ViroQuad
        position={[0, 0.35, -0.01]}
        scale={[1, 0.5, 1]}
        materials={['labelBackground']}
      />
    </ViroNode>
  );
};
```

### 3. Navigation Path

**Path Visualization:**
```javascript
const ARPath = ({ waypoints }) => {
  return (
    <ViroNode>
      {waypoints.map((waypoint, index) => {
        if (index === 0) return null;

        const prev = waypoints[index - 1];
        const curr = waypoint;

        return (
          <ViroBox
            key={index}
            position={[
              (prev.x + curr.x) / 2,
              0,
              (prev.y + curr.y) / 2
            ]}
            scale={[
              Math.abs(curr.x - prev.x) || 0.1,
              0.05,
              Math.abs(curr.y - prev.y) || 0.1
            ]}
            materials={['pathMaterial']}
          />
        );
      })}
    </ViroNode>
  );
};
```

## Coordinate Transformations

### World to AR Coordinates

```javascript
function worldToAR(worldPos, cameraPos, cameraRotation) {
  // Transform world coordinates to AR space

  // 1. Translate relative to camera
  const relative = {
    x: worldPos.x - cameraPos.x,
    y: worldPos.y - cameraPos.y,
    z: worldPos.z - cameraPos.z
  };

  // 2. Rotate based on camera orientation
  const rotated = rotatePoint(relative, cameraRotation);

  // 3. Return AR position
  return [rotated.x, rotated.y, rotated.z];
}

function rotatePoint(point, rotation) {
  const radians = rotation * (Math.PI / 180);
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return {
    x: point.x * cos - point.z * sin,
    y: point.y,
    z: point.x * sin + point.z * cos
  };
}
```

### Floor Plan to AR

```javascript
function floorPlanToAR(floorX, floorY, userFloorPos, userARPos) {
  // Convert 2D floor plan coordinates to 3D AR space

  // Scale factor (meters per floor plan unit)
  const scale = 0.05; // 20 pixels per meter

  // Calculate offset
  const offsetX = (floorX - userFloorPos.x) * scale;
  const offsetZ = (floorY - userFloorPos.y) * scale;

  // Return AR position
  return [
    userARPos[0] + offsetX,
    userARPos[1],
    userARPos[2] + offsetZ
  ];
}
```

## Anchor Management

### Creating Anchors

```javascript
async function createAnchorAtPosition(position) {
  const anchor = await ARService.createAnchor(position);

  // Store anchor
  anchors.set(anchor.id, anchor);

  return anchor;
}
```

### Updating Anchors

```javascript
function updateAnchor(anchorId, newPosition) {
  ARService.updateAnchor(anchorId, newPosition);

  // Update UI
  this.setState({ anchorsUpdated: Date.now() });
}
```

### Removing Anchors

```javascript
function removeAnchor(anchorId) {
  ARService.removeAnchor(anchorId);
  anchors.delete(anchorId);
}
```

## Image Tracking

### QR Code Detection

```javascript
import { RNCamera } from 'react-native-camera';

const QRScanner = ({ onQRDetected }) => {
  const handleBarCodeRead = (event) => {
    const qrData = event.data;
    const beacon = BeaconService.processQRCode(qrData);

    if (beacon) {
      onQRDetected(beacon);
    }
  };

  return (
    <RNCamera
      style={{ flex: 1 }}
      onBarCodeRead={handleBarCodeRead}
      barCodeTypes={[RNCamera.Constants.BarCodeType.qr]}
    />
  );
};
```

### Visual Marker Detection

```javascript
// Register image for tracking
ViroARImageMarker.registerARImageMarker(
  'marker1',
  require('./assets/marker1.png'),
  0.3 // Width in meters
);

// Detect marker in scene
<ViroARImageMarker
  target="marker1"
  onAnchorFound={() => console.log('Marker found')}
  onAnchorUpdated={(anchor) => {
    // Update position based on marker
    this.updatePositionFromMarker(anchor);
  }}
>
  {/* AR content anchored to marker */}
</ViroARImageMarker>
```

## Lighting and Materials

### Dynamic Lighting

```javascript
<ViroAmbientLight
  color="#FFFFFF"
  intensity={1000}
/>

<ViroSpotLight
  innerAngle={5}
  outerAngle={90}
  direction={[0, -1, 0]}
  position={[0, 5, 0]}
  color="#FFFFFF"
  castsShadow={true}
  intensity={1000}
/>
```

### Material Configuration

```javascript
ViroMaterials.createMaterials({
  arrow: {
    diffuseColor: '#2196F3',
    shininess: 2.0
  },
  path: {
    diffuseColor: '#4CAF50',
    opacity: 0.7,
    blendMode: 'Alpha'
  },
  label: {
    diffuseColor: '#FFFFFF',
    cullMode: 'None'
  }
});
```

## Performance Optimization

### 1. Object Pooling

```javascript
class ARObjectPool {
  constructor(objectType, initialSize = 10) {
    this.pool = [];
    this.active = new Set();

    // Pre-create objects
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createObject());
    }
  }

  acquire() {
    let obj = this.pool.pop();
    if (!obj) {
      obj = this.createObject();
    }
    this.active.add(obj);
    return obj;
  }

  release(obj) {
    this.active.delete(obj);
    this.pool.push(obj);
  }
}
```

### 2. Level of Detail (LOD)

```javascript
function selectLOD(distance) {
  if (distance < 5) {
    return 'high'; // Detailed model
  } else if (distance < 15) {
    return 'medium'; // Medium detail
  } else {
    return 'low'; // Simple model
  }
}
```

### 3. Culling

```javascript
function isObjectVisible(objectPos, cameraPos, cameraRotation, fov = 60) {
  // Calculate if object is in camera view
  const dx = objectPos[0] - cameraPos[0];
  const dz = objectPos[2] - cameraPos[2];

  const angle = Math.atan2(dx, dz) * (180 / Math.PI);
  const angleDiff = Math.abs(angle - cameraRotation);

  // Only render if within FOV
  return angleDiff < fov / 2;
}
```

## Tracking Quality

### Monitor Tracking State

```javascript
onTrackingUpdated = (state, reason) => {
  const trackingStates = {
    1: 'NOT_AVAILABLE',
    2: 'LIMITED',
    3: 'NORMAL'
  };

  const quality = trackingStates[state];

  if (quality === 'LIMITED') {
    this.showTrackingWarning('Move device slowly');
  } else if (quality === 'NOT_AVAILABLE') {
    this.showTrackingWarning('AR tracking unavailable');
  }

  ARService.updateTrackingQuality(quality);
};
```

### Improve Tracking

**Best Practices:**
1. Good lighting conditions
2. Textured surfaces (avoid blank walls)
3. Steady, slow device movement
4. Regular QR code scanning for correction
5. Sensor fusion for better accuracy

## Error Handling

### AR Session Errors

```javascript
try {
  await ARService.initialize();
} catch (error) {
  if (error.code === 'AR_NOT_SUPPORTED') {
    this.showMessage('AR not supported on this device');
  } else if (error.code === 'CAMERA_PERMISSION_DENIED') {
    this.requestCameraPermission();
  } else {
    this.showMessage('AR initialization failed');
  }
}
```

### Fallback Mode

```javascript
if (!arSupported) {
  // Fall back to 2D map view
  this.setState({ useMapView: true });
}
```

## Testing AR Features

### Debug Visualization

```javascript
const DebugOverlay = ({ enabled, cameraPos, orientation }) => {
  if (!enabled) return null;

  return (
    <View style={styles.debugOverlay}>
      <Text>Camera: [{cameraPos.x.toFixed(2)}, {cameraPos.z.toFixed(2)}]</Text>
      <Text>Heading: {orientation.azimuth.toFixed(0)}°</Text>
      <Text>Tracking: {ARService.getTrackingQuality()}</Text>
    </View>
  );
};
```

### Simulated AR (Development)

```javascript
// For testing without physical device
const useSimulatedAR = __DEV__ && !hasARCapability;

if (useSimulatedAR) {
  // Use mock AR positions
  cameraPosition = [0, 0, 0];
  cameraRotation = [0, heading, 0];
}
```

## Best Practices

1. **Initialize early**: Start AR session during app launch
2. **Handle interruptions**: Pause/resume AR when app backgrounds
3. **Conserve battery**: Reduce AR update frequency when idle
4. **Provide feedback**: Show tracking quality indicators
5. **Use anchors**: Place AR content relative to stable anchors
6. **Test thoroughly**: Test in various lighting and environments
7. **Optimize rendering**: Use LOD and culling
8. **Calibrate regularly**: Use QR codes for position correction

## Resources

- [ARCore Documentation](https://developers.google.com/ar)
- [ARKit Documentation](https://developer.apple.com/arkit/)
- [ViroReact Documentation](https://docs.viromedia.com/)
- [React Native Camera](https://react-native-camera.github.io/react-native-camera/)
