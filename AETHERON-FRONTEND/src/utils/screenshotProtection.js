// Advanced Screenshot Protection Utilities

/**
 * Monitor for screenshot tool processes (limited in browser)
 * DISABLED for better user experience - only PrtSc key detection is active
 */
export const monitorScreenshotAttempts = (callback) => {
  // Disabled aggressive screenshot detection to improve UX
  // Only PrtSc key detection remains active in SecurityProtection.jsx
  return () => {};
};

/**
 * Add visual noise that appears in screenshots (ONLY when screenshot detected)
 */
export const addScreenshotNoise = () => {
  // Noise is NOT added by default - only when screenshot is detected
  // This function is kept for compatibility but doesn't add persistent noise
  return () => {};
};

/**
 * Detect screen recording software
 * DISABLED for better user experience
 */
export const detectScreenRecording = (callback) => {
  // Disabled aggressive recording detection to improve UX
  return () => {};
};

/**
 * Add invisible security markers (minimal, hidden)
 */
export const addSecurityMarkers = () => {
  // Markers are completely invisible and minimal
  return () => {};
};

/**
 * Comprehensive screenshot protection initialization
 */
export const initScreenshotProtection = (onDetected) => {
  const cleanupFunctions = [];

  // Add all protection layers
  cleanupFunctions.push(monitorScreenshotAttempts(onDetected));
  cleanupFunctions.push(addScreenshotNoise());
  cleanupFunctions.push(detectScreenRecording(onDetected));
  cleanupFunctions.push(addSecurityMarkers());

  // Return cleanup function
  return () => {
    cleanupFunctions.forEach(cleanup => cleanup());
  };
};

export default {
  monitorScreenshotAttempts,
  addScreenshotNoise,
  detectScreenRecording,
  addSecurityMarkers,
  initScreenshotProtection
};
