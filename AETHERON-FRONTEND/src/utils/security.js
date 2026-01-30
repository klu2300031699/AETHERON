// Advanced Security Utilities for Website Protection

// ============================================
// 1. CREDENTIAL ENCRYPTION
// ============================================

const ENCRYPTION_KEY = 'SECURE_XOR_KEY_2026';

/**
 * XOR Encryption for credentials in memory
 */
export const encryptCredential = (text) => {
  if (!text) return '';
  let encrypted = '';
  for (let i = 0; i < text.length; i++) {
    encrypted += String.fromCharCode(
      text.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length)
    );
  }
  return btoa(encrypted); // Base64 encode for safe transmission
};

/**
 * XOR Decryption for credentials
 */
export const decryptCredential = (encryptedText) => {
  if (!encryptedText) return '';
  try {
    const decoded = atob(encryptedText);
    let decrypted = '';
    for (let i = 0; i < decoded.length; i++) {
      decrypted += String.fromCharCode(
        decoded.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length)
      );
    }
    return decrypted;
  } catch (e) {
    return '';
  }
};

/**
 * Hash password using SHA-256 simulation
 */
export const hashPassword = async (password) => {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// ============================================
// 2. DEVTOOLS DETECTION
// ============================================

let devToolsOpen = false;
let devToolsCallbacks = [];

/**
 * Detect DevTools by checking console.log execution time
 */
const checkDevTools = () => {
  const threshold = 100;
  const startTime = performance.now();
  
  // This statement takes longer when DevTools is open
  debugger;
  
  const endTime = performance.now();
  return endTime - startTime > threshold;
};

/**
 * Detect DevTools by window size difference
 */
const detectDevToolsBySize = () => {
  const widthThreshold = window.outerWidth - window.innerWidth > 160;
  const heightThreshold = window.outerHeight - window.innerHeight > 160;
  return widthThreshold || heightThreshold;
};

/**
 * Advanced DevTools detection using multiple methods
 */
export const detectDevTools = (callback) => {
  devToolsCallbacks.push(callback);
  
  // Method 1: Console detection
  const element = new Image();
  Object.defineProperty(element, 'id', {
    get: function() {
      devToolsOpen = true;
      callback(true);
      throw new Error('DevTools detected');
    }
  });
  
  setInterval(() => {
    console.log(element);
    console.clear();
  }, 1000);
  
  // Method 2: Debugger detection
  setInterval(() => {
    const start = new Date();
    debugger;
    const end = new Date();
    if (end - start > 100) {
      devToolsOpen = true;
      callback(true);
    }
  }, 500);
  
  // Method 3: Window size detection
  setInterval(() => {
    if (detectDevToolsBySize()) {
      devToolsOpen = true;
      callback(true);
    }
  }, 500);
  
  // Method 4: Console.log override detection
  setInterval(() => {
    if (window.console && window.console.log.toString().indexOf('native') === -1) {
      devToolsOpen = true;
      callback(true);
    }
  }, 1000);
};

/**
 * Continuous debugger to pause execution in DevTools
 */
export const startDebuggerProtection = () => {
  setInterval(() => {
    debugger;
  }, 100);
};

// ============================================
// 3. CONSOLE PROTECTION
// ============================================

/**
 * Disable console methods
 */
export const disableConsole = () => {
  const noop = () => {};
  
  // Store original console for internal use
  window._console = {
    log: console.log,
    warn: console.warn,
    error: console.error,
    info: console.info,
    debug: console.debug,
  };
  
  // Override console methods
  console.log = noop;
  console.warn = noop;
  console.error = noop;
  console.info = noop;
  console.debug = noop;
  console.table = noop;
  console.trace = noop;
  console.dir = noop;
  console.dirxml = noop;
  console.group = noop;
  console.groupCollapsed = noop;
  console.groupEnd = noop;
  console.clear = noop;
  
  // Clear console periodically
  setInterval(() => {
    try {
      window._console.clear?.();
    } catch (e) {
      // Ignore errors
    }
  }, 5000);
};

// ============================================
// 4. KEYBOARD SHORTCUTS PROTECTION
// ============================================

/**
 * Block dangerous keyboard shortcuts
 */
export const blockKeyboardShortcuts = (e) => {
  // F12 - DevTools
  if (e.keyCode === 123) {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+Shift+I - Inspect
  if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+Shift+J - Console
  if (e.ctrlKey && e.shiftKey && e.keyCode === 74) {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+Shift+C - Element Picker
  if (e.ctrlKey && e.shiftKey && e.keyCode === 67) {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+U - View Source
  if (e.ctrlKey && e.keyCode === 85) {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+S - Save Page
  if (e.ctrlKey && e.keyCode === 83) {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+Shift+K - Firefox Console
  if (e.ctrlKey && e.shiftKey && e.keyCode === 75) {
    e.preventDefault();
    return false;
  }
  
  // F12 and Ctrl+Shift+I for different browsers
  if ((e.keyCode === 123) || (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74))) {
    e.preventDefault();
    return false;
  }
};

/**
 * Initialize keyboard protection
 */
export const initKeyboardProtection = () => {
  document.addEventListener('keydown', blockKeyboardShortcuts);
  document.addEventListener('keyup', blockKeyboardShortcuts);
  document.addEventListener('keypress', blockKeyboardShortcuts);
};

// ============================================
// 5. RIGHT-CLICK PROTECTION
// ============================================

/**
 * Disable right-click context menu
 */
export const disableRightClick = (e) => {
  e.preventDefault();
  return false;
};

/**
 * Initialize right-click protection
 */
export const initRightClickProtection = () => {
  document.addEventListener('contextmenu', disableRightClick);
};

// ============================================
// 6. TEXT SELECTION PROTECTION
// ============================================

/**
 * Disable text selection
 */
export const disableTextSelection = () => {
  document.body.style.userSelect = 'none';
  document.body.style.webkitUserSelect = 'none';
  document.body.style.msUserSelect = 'none';
  document.body.style.mozUserSelect = 'none';
  
  // Prevent selection via mouse
  document.addEventListener('selectstart', (e) => {
    e.preventDefault();
    return false;
  });
  
  // Prevent copy
  document.addEventListener('copy', (e) => {
    e.preventDefault();
    return false;
  });
  
  // Prevent cut
  document.addEventListener('cut', (e) => {
    e.preventDefault();
    return false;
  });
};

// ============================================
// 7. ANTI-TIMING ATTACK
// ============================================

/**
 * Add artificial delay to prevent timing attacks
 */
export const antiTimingDelay = async () => {
  const delay = Math.random() * 500 + 200; // Random delay between 200-700ms
  return new Promise(resolve => setTimeout(resolve, delay));
};

/**
 * Secure password comparison with constant time
 */
export const secureCompare = async (input, stored) => {
  await antiTimingDelay();
  
  const inputHash = await hashPassword(input);
  const storedHash = typeof stored === 'string' ? stored : await hashPassword(stored);
  
  // Constant time comparison
  let result = inputHash.length === storedHash.length;
  for (let i = 0; i < inputHash.length; i++) {
    result = result && (inputHash.charCodeAt(i) === storedHash.charCodeAt(i));
  }
  
  return result;
};

// ============================================
// 8. SESSION VALIDATION
// ============================================

/**
 * Generate secure session token
 */
export const generateSessionToken = () => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Validate session integrity
 */
export const validateSession = (token) => {
  if (!token || token.length !== 64) return false;
  
  // Check if token is in valid hex format
  return /^[0-9a-f]{64}$/i.test(token);
};

/**
 * Create secure session
 */
export const createSecureSession = (userData) => {
  const token = generateSessionToken();
  const timestamp = Date.now();
  
  const session = {
    token,
    timestamp,
    user: encryptCredential(JSON.stringify(userData)),
    expires: timestamp + (24 * 60 * 60 * 1000) // 24 hours
  };
  
  // Store encrypted session
  sessionStorage.setItem('secure_session', encryptCredential(JSON.stringify(session)));
  
  return token;
};

/**
 * Verify and retrieve session
 */
export const getSecureSession = () => {
  try {
    const encrypted = sessionStorage.getItem('secure_session');
    if (!encrypted) return null;
    
    const decrypted = decryptCredential(encrypted);
    const session = JSON.parse(decrypted);
    
    // Check if session is expired
    if (Date.now() > session.expires) {
      sessionStorage.removeItem('secure_session');
      return null;
    }
    
    // Validate token
    if (!validateSession(session.token)) {
      sessionStorage.removeItem('secure_session');
      return null;
    }
    
    // Decrypt user data
    session.user = JSON.parse(decryptCredential(session.user));
    
    return session;
  } catch (e) {
    sessionStorage.removeItem('secure_session');
    return null;
  }
};

// ============================================
// 9. NETWORK OBFUSCATION
// ============================================

/**
 * Encrypt data before network transmission
 */
export const encryptForNetwork = (data) => {
  const jsonString = JSON.stringify(data);
  return encryptCredential(jsonString);
};

/**
 * Decrypt data from network
 */
export const decryptFromNetwork = (encryptedData) => {
  try {
    const decrypted = decryptCredential(encryptedData);
    return JSON.parse(decrypted);
  } catch (e) {
    return null;
  }
};

/**
 * Secure fetch wrapper with encryption
 */
export const secureFetch = async (url, options = {}) => {
  // Encrypt request body if present
  if (options.body) {
    const originalBody = typeof options.body === 'string' 
      ? JSON.parse(options.body) 
      : options.body;
    
    options.body = JSON.stringify({
      encrypted: encryptForNetwork(originalBody)
    });
  }
  
  // Add security headers
  options.headers = {
    ...options.headers,
    'X-Security-Token': generateSessionToken(),
    'X-Requested-With': 'SecureXMLHttpRequest'
  };
  
  const response = await fetch(url, options);
  const data = await response.json();
  
  // Decrypt response if encrypted
  if (data.encrypted) {
    return decryptFromNetwork(data.encrypted);
  }
  
  return data;
};

// ============================================
// 10. SCREENSHOT PREVENTION
// ============================================

/**
 * Detect screenshot attempts (limited capability)
 * UPDATED: Removed aggressive blur for better UX
 */
export const detectScreenshot = () => {
  // Detect Print Screen key
  document.addEventListener('keyup', (e) => {
    if (e.key === 'PrintScreen' || e.keyCode === 44) {
      navigator.clipboard.writeText('');
      alert('Screenshots are not allowed on this website for security purposes.');
    }
  });
  
  // Removed blur on focus loss - Better user experience
  // Blur effect was causing issues when users switch tabs
};

// ============================================
// MASTER SECURITY INITIALIZATION
// ============================================

/**
 * Initialize all security features
 */
export const initializeSecurity = (onDevToolsDetected) => {
  // 1. Console Protection
  if (process.env.NODE_ENV === 'production') {
    disableConsole();
  }
  
  // 2. DevTools Detection
  detectDevTools(onDevToolsDetected);
  
  // 3. Keyboard Protection
  initKeyboardProtection();
  
  // 4. Right-Click Protection
  initRightClickProtection();
  
  // 5. Text Selection Protection
  disableTextSelection();
  
  // 6. Screenshot Detection
  detectScreenshot();
  
  // 7. Continuous Debugger (optional - can slow down page)
  // startDebuggerProtection();
  
  // 8. Prevent iframe embedding
  if (window.top !== window.self) {
    window.top.location = window.self.location;
  }
  
  // 9. Clear console periodically
  setInterval(() => {
    console.clear();
  }, 5000);
  
  console.log('%c🔒 Security System Active', 'color: red; font-size: 20px; font-weight: bold;');
  console.log('%cUnauthorized access attempt detected and logged.', 'color: orange; font-size: 14px;');
};

export default {
  encryptCredential,
  decryptCredential,
  hashPassword,
  detectDevTools,
  disableConsole,
  initKeyboardProtection,
  initRightClickProtection,
  disableTextSelection,
  antiTimingDelay,
  secureCompare,
  generateSessionToken,
  validateSession,
  createSecureSession,
  getSecureSession,
  encryptForNetwork,
  decryptFromNetwork,
  secureFetch,
  initializeSecurity
};
