/**
 * AR Service - Handles AR functionality using ARCore/ARKit
 */

class ARService {
  constructor() {
    this.isInitialized = false;
    this.arSession = null;
    this.anchors = [];
    this.trackingQuality = 'normal';
  }

  async initialize() {
    try {
      // Initialize AR session
      // Platform-specific initialization will be handled by ViroReact
      this.isInitialized = true;
      console.log('AR Service initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize AR:', error);
      return false;
    }
  }

  /**
   * Create AR anchor at position
   */
  createAnchor(position, rotation = [0, 0, 0]) {
    const anchor = {
      id: Date.now().toString(),
      position,
      rotation,
      timestamp: Date.now(),
    };
    this.anchors.push(anchor);
    return anchor;
  }

  /**
   * Update anchor position
   */
  updateAnchor(anchorId, position, rotation) {
    const anchor = this.anchors.find(a => a.id === anchorId);
    if (anchor) {
      anchor.position = position;
      anchor.rotation = rotation;
      anchor.timestamp = Date.now();
    }
  }

  /**
   * Remove anchor
   */
  removeAnchor(anchorId) {
    this.anchors = this.anchors.filter(a => a.id !== anchorId);
  }

  /**
   * Get all anchors
   */
  getAnchors() {
    return this.anchors;
  }

  /**
   * Convert world coordinates to screen coordinates
   */
  worldToScreen(worldPosition, cameraPosition, cameraRotation) {
    // Simplified transformation
    // In production, use proper projection matrices
    const dx = worldPosition[0] - cameraPosition[0];
    const dy = worldPosition[1] - cameraPosition[1];
    const dz = worldPosition[2] - cameraPosition[2];

    return {
      x: dx * 100 + 200, // Scale and offset
      y: dy * 100 + 300,
      depth: dz,
    };
  }

  /**
   * Calculate distance between two 3D points
   */
  calculateDistance(pos1, pos2) {
    const dx = pos2[0] - pos1[0];
    const dy = pos2[1] - pos1[1];
    const dz = pos2[2] - pos1[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  /**
   * Generate AR arrow mesh for navigation
   */
  createNavigationArrow(direction) {
    return {
      type: 'arrow',
      direction,
      color: '#2196F3',
      scale: [0.3, 0.3, 0.3],
    };
  }

  /**
   * Generate AR label for POI
   */
  createPOILabel(poi, distance) {
    return {
      type: 'label',
      text: poi.name,
      subtext: `${distance.toFixed(1)}m`,
      color: '#FFFFFF',
      backgroundColor: poi.category?.color || '#2196F3',
      scale: [1, 1, 1],
    };
  }

  /**
   * Check if position is visible in camera view
   */
  isPositionVisible(position, cameraPosition, cameraRotation, fov = 60) {
    // Calculate if position is within camera's field of view
    const dx = position[0] - cameraPosition[0];
    const dz = position[2] - cameraPosition[2];

    const angle = Math.atan2(dx, dz) * (180 / Math.PI);
    const cameraAngle = cameraRotation[1];

    const angleDiff = Math.abs(angle - cameraAngle);
    return angleDiff < fov / 2;
  }

  /**
   * Update tracking quality
   */
  updateTrackingQuality(quality) {
    this.trackingQuality = quality;
  }

  /**
   * Get current tracking quality
   */
  getTrackingQuality() {
    return this.trackingQuality;
  }

  /**
   * Reset AR session
   */
  reset() {
    this.anchors = [];
    this.trackingQuality = 'normal';
  }

  /**
   * Cleanup
   */
  cleanup() {
    this.reset();
    this.isInitialized = false;
    this.arSession = null;
  }
}

export default new ARService();
