import React, { Component } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {
  ViroARSceneNavigator,
  ViroARScene,
  ViroText,
  ViroBox,
  ViroAmbientLight,
  Viro3DObject,
  ViroQuad,
  ViroMaterials,
} from 'viro-react';

import ARService from '../services/ARService';
import SensorFusionService from '../services/SensorFusionService';
import BeaconService from '../services/BeaconService';
import NavigationService from '../services/NavigationService';

// Register materials
ViroMaterials.createMaterials({
  arrow: {
    diffuseColor: '#2196F3',
  },
  label: {
    diffuseColor: '#FFFFFF',
  },
});

class ARNavigationScreen extends Component {
  constructor(props) {
    super(props);

    this.state = {
      currentPosition: null,
      currentInstruction: null,
      distance: 0,
      isTracking: false,
      arObjects: [],
    };

    this._onInitialized = this._onInitialized.bind(this);
    this._onTrackingUpdated = this._onTrackingUpdated.bind(this);
    this._onCameraTransformUpdate = this._onCameraTransformUpdate.bind(this);
  }

  componentDidMount() {
    // Initialize services
    this.initializeServices();

    // Get route from navigation params
    const { route } = this.props.route.params || {};
    if (route) {
      NavigationService.currentRoute = route;
      NavigationService.startNavigation();
    }

    // Add navigation listener
    NavigationService.addListener(this.handleNavigationEvent.bind(this));
  }

  componentWillUnmount() {
    // Cleanup
    SensorFusionService.stop();
    BeaconService.stopScanning();
    NavigationService.stopNavigation();
  }

  async initializeServices() {
    await ARService.initialize();
    await SensorFusionService.start();
    await BeaconService.initialize();
    await BeaconService.startScanning();

    // Add sensor listener
    SensorFusionService.addListener((type, data) => {
      if (type === 'position') {
        this.updatePosition(data);
      }
    });

    // Add beacon listener
    BeaconService.addListener(async (event, data) => {
      if (event === 'qr_beacon_detected') {
        // Update position from QR beacon
        NavigationService.updateUserPosition(data);
      } else if (event === 'position_updated') {
        NavigationService.updateUserPosition(data);
      }
    });

    // Localize position
    await BeaconService.localizePosition();
  }

  handleNavigationEvent(event, data) {
    if (event === 'position_updated') {
      this.setState({
        currentPosition: data.position,
        distance: data.distance,
      });
    } else if (event === 'step_advanced') {
      this.setState({
        currentInstruction: data.instruction,
      });
      this.updateARObjects();
    } else if (event === 'destination_reached') {
      // Show success message
      this.onNavigationComplete();
    }
  }

  updatePosition(position) {
    NavigationService.updateUserPosition(position);
  }

  updateARObjects() {
    const instruction = NavigationService.getCurrentInstruction();
    if (!instruction) {
      return;
    }

    // Create AR objects for current instruction
    const arObjects = [
      {
        type: 'arrow',
        position: [instruction.position.x, 0, instruction.position.y],
        rotation: [0, 0, 0],
        text: instruction.description,
      },
    ];

    this.setState({ arObjects });
  }

  _onInitialized(state, reason) {
    if (state === 3) {
      // AR Initialized
      this.setState({ isTracking: true });
      this.updateARObjects();
    } else if (state === 2) {
      // AR Failed
      console.error('AR initialization failed:', reason);
    }
  }

  _onTrackingUpdated(state, reason) {
    // Update tracking quality
    ARService.updateTrackingQuality(state);
  }

  _onCameraTransformUpdate(cameraTransform) {
    // Camera position and rotation updated
    const { position, rotation } = cameraTransform;
    // Can be used for more precise AR object placement
  }

  onNavigationComplete() {
    this.props.navigation.goBack();
  }

  onStopNavigation() {
    NavigationService.stopNavigation();
    this.props.navigation.goBack();
  }

  renderARScene() {
    return (
      <ViroARScene
        onTrackingUpdated={this._onTrackingUpdated}
        onCameraTransformUpdate={this._onCameraTransformUpdate}
      >
        <ViroAmbientLight color="#FFFFFF" intensity={200} />

        {/* Render AR objects */}
        {this.state.arObjects.map((obj, index) => (
          <View key={index}>
            {obj.type === 'arrow' && (
              <ViroBox
                position={obj.position}
                rotation={obj.rotation}
                scale={[0.2, 0.05, 0.5]}
                materials={['arrow']}
              />
            )}
            {obj.text && (
              <ViroText
                text={obj.text}
                position={[obj.position[0], obj.position[1] + 1, obj.position[2]]}
                scale={[0.5, 0.5, 0.5]}
                style={styles.arText}
              />
            )}
          </View>
        ))}
      </ViroARScene>
    );
  }

  render() {
    const { currentInstruction, distance, isTracking } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar hidden />

        {/* AR View */}
        <ViroARSceneNavigator
          initialScene={{ scene: this.renderARScene.bind(this) }}
          onInitialized={this._onInitialized}
          style={styles.arView}
        />

        {/* Tracking indicator */}
        {!isTracking && (
          <View style={styles.trackingIndicator}>
            <Text style={styles.trackingText}>
              Initializing AR tracking...
            </Text>
          </View>
        )}

        {/* Navigation info overlay */}
        {currentInstruction && (
          <View style={styles.instructionOverlay}>
            <Text style={styles.instructionText}>
              {currentInstruction.description}
            </Text>
            {distance > 0 && (
              <Text style={styles.distanceText}>
                {distance.toFixed(0)}m
              </Text>
            )}
          </View>
        )}

        {/* Control buttons */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.stopButton}
            onPress={() => this.onStopNavigation()}
          >
            <Text style={styles.buttonText}>Stop Navigation</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  arView: {
    flex: 1,
  },
  trackingIndicator: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
  },
  trackingText: {
    color: '#FFF',
    fontSize: 18,
  },
  instructionOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(33, 150, 243, 0.9)',
    borderRadius: 10,
    padding: 15,
  },
  instructionText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  distanceText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 5,
  },
  controls: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  stopButton: {
    backgroundColor: '#F44336',
    padding: 15,
    borderRadius: 25,
    minWidth: 150,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  arText: {
    fontFamily: 'Arial',
    fontSize: 20,
    color: '#FFFFFF',
    textAlignVertical: 'center',
    textAlign: 'center',
  },
});

export default ARNavigationScreen;
