/**
 * Navigation Service
 * Handles route calculation, turn-by-turn guidance, and voice feedback
 */

import Tts from 'react-native-tts';
import { navigationAPI } from '../config/api';

class NavigationService {
  constructor() {
    this.currentRoute = null;
    this.currentStep = 0;
    this.isNavigating = false;
    this.userPosition = null;
    this.listeners = [];

    // Voice settings
    this.voiceEnabled = true;
    this.voiceLanguage = 'en-US';
  }

  /**
   * Initialize TTS
   */
  async initialize() {
    try {
      await Tts.setDefaultLanguage(this.voiceLanguage);
      await Tts.setDefaultRate(0.5);
      await Tts.setDefaultPitch(1.0);

      Tts.addEventListener('tts-start', () => console.log('TTS started'));
      Tts.addEventListener('tts-finish', () => console.log('TTS finished'));
      Tts.addEventListener('tts-cancel', () => console.log('TTS cancelled'));

      console.log('Navigation Service initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize TTS:', error);
      return false;
    }
  }

  /**
   * Calculate route
   */
  async calculateRoute(startLocation, endLocation, options = {}) {
    try {
      const requestData = {
        building_id: startLocation.building_id || endLocation.building_id,
        accessible_only: options.accessibleOnly || false,
      };

      // Start location
      if (startLocation.poi_id) {
        requestData.start_poi_id = startLocation.poi_id;
      } else {
        requestData.start_floor_id = startLocation.floor_id;
        requestData.start_x = startLocation.x;
        requestData.start_y = startLocation.y;
      }

      // End location
      if (endLocation.poi_id) {
        requestData.end_poi_id = endLocation.poi_id;
      } else {
        requestData.end_floor_id = endLocation.floor_id;
        requestData.end_x = endLocation.x;
        requestData.end_y = endLocation.y;
      }

      const response = await navigationAPI.calculateRoute(requestData);
      this.currentRoute = response.data;
      this.currentStep = 0;

      console.log('Route calculated:', this.currentRoute);
      this.notifyListeners('route_calculated', this.currentRoute);

      return this.currentRoute;
    } catch (error) {
      console.error('Route calculation error:', error);
      throw error;
    }
  }

  /**
   * Start navigation
   */
  startNavigation() {
    if (!this.currentRoute) {
      throw new Error('No route available');
    }

    this.isNavigating = true;
    this.currentStep = 0;

    // Announce first instruction
    const firstInstruction = this.currentRoute.path.instructions[0];
    this.speak(firstInstruction.description);

    this.notifyListeners('navigation_started', this.currentRoute);
    console.log('Navigation started');
  }

  /**
   * Stop navigation
   */
  stopNavigation() {
    this.isNavigating = false;
    this.currentStep = 0;
    Tts.stop();

    this.notifyListeners('navigation_stopped');
    console.log('Navigation stopped');
  }

  /**
   * Update user position
   */
  updateUserPosition(position) {
    this.userPosition = position;

    if (!this.isNavigating || !this.currentRoute) {
      return;
    }

    // Check if user has reached current waypoint
    const currentInstruction = this.currentRoute.path.instructions[this.currentStep];
    if (!currentInstruction) {
      return;
    }

    const distance = this.calculateDistance(
      position,
      currentInstruction.position
    );

    // If within 3 meters of waypoint, move to next step
    if (distance < 3.0) {
      this.advanceToNextStep();
    }

    // Check if user deviated from path
    const nearestPoint = this.findNearestPointOnRoute(position);
    if (nearestPoint.distance > 5.0) {
      this.handleOffRoute();
    }

    this.notifyListeners('position_updated', {
      position,
      distance,
      currentStep: this.currentStep,
    });
  }

  /**
   * Advance to next navigation step
   */
  advanceToNextStep() {
    this.currentStep++;

    if (this.currentStep >= this.currentRoute.path.instructions.length) {
      this.onDestinationReached();
      return;
    }

    const instruction = this.currentRoute.path.instructions[this.currentStep];
    this.speak(instruction.description);

    this.notifyListeners('step_advanced', {
      step: this.currentStep,
      instruction,
    });
  }

  /**
   * Handle destination reached
   */
  onDestinationReached() {
    this.speak('You have arrived at your destination');
    this.isNavigating = false;
    this.notifyListeners('destination_reached');
    console.log('Destination reached');
  }

  /**
   * Handle user off route
   */
  async handleOffRoute() {
    console.log('User off route - recalculating...');
    this.speak('Recalculating route');

    try {
      // Get destination from current route
      const destination = {
        floor_id: this.currentRoute.end_node.floor_id,
        x: this.currentRoute.end_node.x,
        y: this.currentRoute.end_node.y,
      };

      // Recalculate from current position
      await this.calculateRoute(this.userPosition, destination);
      this.startNavigation();

      this.notifyListeners('route_recalculated', this.currentRoute);
    } catch (error) {
      console.error('Route recalculation failed:', error);
      this.speak('Unable to recalculate route');
    }
  }

  /**
   * Get current instruction
   */
  getCurrentInstruction() {
    if (!this.currentRoute || !this.isNavigating) {
      return null;
    }

    return this.currentRoute.path.instructions[this.currentStep];
  }

  /**
   * Get next instruction
   */
  getNextInstruction() {
    if (!this.currentRoute || !this.isNavigating) {
      return null;
    }

    const nextIndex = this.currentStep + 1;
    if (nextIndex < this.currentRoute.path.instructions.length) {
      return this.currentRoute.path.instructions[nextIndex];
    }

    return null;
  }

  /**
   * Get remaining distance
   */
  getRemainingDistance() {
    if (!this.currentRoute || !this.isNavigating || !this.userPosition) {
      return 0;
    }

    let distance = 0;

    // Distance to current waypoint
    const currentInstruction = this.getCurrentInstruction();
    if (currentInstruction) {
      distance += this.calculateDistance(
        this.userPosition,
        currentInstruction.position
      );
    }

    // Add remaining distances
    for (let i = this.currentStep + 1; i < this.currentRoute.path.instructions.length; i++) {
      const instruction = this.currentRoute.path.instructions[i];
      if (instruction.distance) {
        distance += instruction.distance;
      }
    }

    return distance;
  }

  /**
   * Calculate distance between two points
   */
  calculateDistance(pos1, pos2) {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Find nearest point on route
   */
  findNearestPointOnRoute(position) {
    if (!this.currentRoute) {
      return { distance: Infinity };
    }

    let minDistance = Infinity;
    let nearestPoint = null;

    this.currentRoute.path.instructions.forEach(instruction => {
      const distance = this.calculateDistance(position, instruction.position);
      if (distance < minDistance) {
        minDistance = distance;
        nearestPoint = instruction.position;
      }
    });

    return { point: nearestPoint, distance: minDistance };
  }

  /**
   * Speak text using TTS
   */
  async speak(text) {
    if (!this.voiceEnabled) {
      return;
    }

    try {
      await Tts.speak(text);
    } catch (error) {
      console.error('TTS error:', error);
    }
  }

  /**
   * Set voice enabled
   */
  setVoiceEnabled(enabled) {
    this.voiceEnabled = enabled;
  }

  /**
   * Add listener
   */
  addListener(callback) {
    this.listeners.push(callback);
  }

  /**
   * Remove listener
   */
  removeListener(callback) {
    this.listeners = this.listeners.filter(cb => cb !== callback);
  }

  /**
   * Notify listeners
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }

  /**
   * Cleanup
   */
  cleanup() {
    this.stopNavigation();
    this.currentRoute = null;
    this.userPosition = null;
    this.listeners = [];
  }
}

export default new NavigationService();
