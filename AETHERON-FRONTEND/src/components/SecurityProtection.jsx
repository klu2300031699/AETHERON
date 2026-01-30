import React, { useEffect, useState } from 'react';
import './SecurityProtection.css';
import { initScreenshotProtection } from '../utils/screenshotProtection';

const SecurityProtection = ({ children }) => {
  const [devToolsDetected, setDevToolsDetected] = useState(false);
  const [securityActive, setSecurityActive] = useState(false);
  const [screenshotAttempt, setScreenshotAttempt] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminPage, setIsAdminPage] = useState(false);

  // Check if user is admin
  useEffect(() => {
    const checkAdminStatus = () => {
      try {
        const currentUser = sessionStorage.getItem('currentUser');
        if (currentUser) {
          const user = JSON.parse(currentUser);
          setIsAdmin(user.role === 'admin');
        }
      } catch (e) {
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
    
    // Check periodically in case user logs in/out
    const adminCheckInterval = setInterval(checkAdminStatus, 2000);
    
    return () => clearInterval(adminCheckInterval);
  }, []);

  // Check if on admin page
  useEffect(() => {
    const checkAdminPage = () => {
      const isOnAdminPage = window.location.hash.includes('admin') || 
                           document.querySelector('[class*="admin"]') !== null ||
                           document.title.toLowerCase().includes('admin');
      setIsAdminPage(isOnAdminPage);
    };

    checkAdminPage();
    
    // Monitor for page changes
    const observer = new MutationObserver(checkAdminPage);
    observer.observe(document.body, { childList: true, subtree: true });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Security activation flag
    setSecurityActive(true);

    let isDevToolsOpen = false;

    // DevTools Detection - Multiple Methods
    const detectDevToolsOpen = () => {
      const threshold = 160;
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      
      if (widthThreshold || heightThreshold) {
        if (!isDevToolsOpen) {
          isDevToolsOpen = true;
          setDevToolsDetected(true);
        }
      } else {
        if (isDevToolsOpen) {
          isDevToolsOpen = false;
          setDevToolsDetected(false);
        }
      }
    };

    // Method 1: Window size check
    const sizeInterval = setInterval(detectDevToolsOpen, 500);

    // Method 2: Debugger detection (non-aggressive)
    const debuggerInterval = setInterval(() => {
      const start = new Date();
      debugger; // This will pause if DevTools is open
      const end = new Date();
      
      if (end - start > 100) {
        if (!isDevToolsOpen) {
          isDevToolsOpen = true;
          setDevToolsDetected(true);
        }
      } else {
        if (isDevToolsOpen) {
          isDevToolsOpen = false;
          setDevToolsDetected(false);
        }
      }
    }, 1000);

    // Cleanup
    return () => {
      clearInterval(sizeInterval);
      clearInterval(debuggerInterval);
    };
  }, []);

  // Keyboard event blocker
  useEffect(() => {
    const blockKeys = (e) => {
      // F12 - DevTools
      if (e.keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      
      // Ctrl+Shift+I - Inspect
      if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      
      // Ctrl+Shift+J - Console
      if (e.ctrlKey && e.shiftKey && e.keyCode === 74) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      
      // Ctrl+Shift+C - Element Picker
      if (e.ctrlKey && e.shiftKey && e.keyCode === 67) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      
      // Ctrl+U - View Source
      if (e.ctrlKey && e.keyCode === 85) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      
      // Ctrl+Shift+K - Firefox Console
      if (e.ctrlKey && e.shiftKey && e.keyCode === 75) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    document.addEventListener('keydown', blockKeys, true);

    return () => {
      document.removeEventListener('keydown', blockKeys, true);
    };
  }, []);

  // Advanced Screenshot Protection (Disabled for admin)
  useEffect(() => {
    // Skip screenshot protection for admin users
    if (isAdmin) {
      return;
    }

    let hideTimeout;
    let blurTimeout;
    
    const hideContent = () => {
      // Hide all content immediately
      document.body.style.opacity = '0';
      document.body.style.filter = 'blur(50px)';
      
      // Show screenshot warning overlay
      const overlay = document.createElement('div');
      overlay.id = 'screenshot-protection-overlay';
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: white;
        z-index: 9999999;
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: Arial, sans-serif;
      `;
      overlay.innerHTML = `
        <div style="text-align: center; padding: 40px;">
          <div style="font-size: 64px; margin-bottom: 20px;">⚠️</div>
          <h1 style="color: #dc2626; font-size: 32px; margin-bottom: 16px;">Screenshot Protection Active</h1>
          <p style="color: #6b7280; font-size: 18px;">Screenshots are not allowed for security purposes.</p>
          <p style="color: #9ca3af; font-size: 14px; margin-top: 24px;">This message will disappear in 3 seconds.</p>
        </div>
      `;
      document.body.appendChild(overlay);
      
      // Clear clipboard
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('').catch(() => {});
      }
      
      // Restore content after 3 seconds
      setTimeout(() => {
        document.body.style.opacity = '1';
        document.body.style.filter = 'none';
        const existingOverlay = document.getElementById('screenshot-protection-overlay');
        if (existingOverlay) {
          existingOverlay.remove();
        }
      }, 3000);
    };

    const handleScreenshotKeys = (e) => {
      // Skip for admin users
      if (isAdmin) {
        return true;
      }
      
      // Print Screen key (44)
      if (e.keyCode === 44 || e.key === 'PrintScreen') {
        e.preventDefault();
        hideContent();
        return false;
      }
      
      // Windows + Shift + S (Snipping Tool)
      if ((e.metaKey || e.key === 'Meta') && e.shiftKey && e.keyCode === 83) {
        e.preventDefault();
        hideContent();
        return false;
      }
      
      // Alt + Print Screen
      if (e.altKey && (e.keyCode === 44 || e.key === 'PrintScreen')) {
        e.preventDefault();
        hideContent();
        return false;
      }
      
      // Ctrl + Print Screen
      if (e.ctrlKey && (e.keyCode === 44 || e.key === 'PrintScreen')) {
        e.preventDefault();
        hideContent();
        return false;
      }
      
      // Windows Key detection for Windows + PrtSc
      if (e.key === 'Meta' || e.keyCode === 91 || e.keyCode === 92) {
        // Start monitoring for PrtSc after Windows key
        const prtScListener = (evt) => {
          if (evt.keyCode === 44 || evt.key === 'PrintScreen') {
            evt.preventDefault();
            hideContent();
            document.removeEventListener('keyup', prtScListener);
            return false;
          }
        };
        document.addEventListener('keyup', prtScListener);
        setTimeout(() => {
          document.removeEventListener('keyup', prtScListener);
        }, 1000);
      }
    };

    // Listen for all key events to catch screenshot attempts
    document.addEventListener('keydown', handleScreenshotKeys, true);
    document.addEventListener('keyup', handleScreenshotKeys, true);

    return () => {
      document.removeEventListener('keydown', handleScreenshotKeys, true);
      document.removeEventListener('keyup', handleScreenshotKeys, true);
      clearTimeout(hideTimeout);
      clearTimeout(blurTimeout);
      const overlay = document.getElementById('screenshot-protection-overlay');
      if (overlay) overlay.remove();
    };
  }, [isAdmin]);

  // Right-click blocker (Allow for admin on admin pages)
  useEffect(() => {
    const blockRightClick = (e) => {
      // Allow right-click for admin users on admin pages
      if (isAdmin && isAdminPage) {
        return true;
      }
      
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    document.addEventListener('contextmenu', blockRightClick, true);

    return () => {
      document.removeEventListener('contextmenu', blockRightClick, true);
    };
  }, [isAdmin, isAdminPage]);

  // Text selection and copy blocker (Allow for admin on admin pages)
  useEffect(() => {
    const blockSelection = (e) => {
      // Allow selection for admin users on admin pages
      if (isAdmin && isAdminPage) {
        return true;
      }
      
      e.preventDefault();
      return false;
    };

    const blockCopy = (e) => {
      // Allow copy/paste for admin users on admin pages
      if (isAdmin && isAdminPage) {
        return true;
      }
      
      e.preventDefault();
      e.clipboardData?.setData('text/plain', '');
      return false;
    };

    // Disable text selection via CSS (but allow for admin on admin pages)
    if (!(isAdmin && isAdminPage)) {
      document.body.style.userSelect = 'none';
      document.body.style.webkitUserSelect = 'none';
      document.body.style.msUserSelect = 'none';
      document.body.style.mozUserSelect = 'none';
    } else {
      // Enable selection for admin
      document.body.style.userSelect = 'auto';
      document.body.style.webkitUserSelect = 'auto';
      document.body.style.msUserSelect = 'auto';
      document.body.style.mozUserSelect = 'auto';
    }

    document.addEventListener('selectstart', blockSelection, true);
    document.addEventListener('copy', blockCopy, true);
    document.addEventListener('cut', blockCopy, true);
    document.addEventListener('paste', blockCopy, true);

    return () => {
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      document.body.style.msUserSelect = '';
      document.body.style.mozUserSelect = '';
      
      document.removeEventListener('selectstart', blockSelection, true);
      document.removeEventListener('copy', blockCopy, true);
      document.removeEventListener('cut', blockCopy, true);
      document.removeEventListener('paste', blockCopy, true);
    };
  }, [isAdmin, isAdminPage]);

  // Console protection
  useEffect(() => {
    // Override console methods
    const noop = () => {};
    const originalConsole = {
      log: console.log,
      warn: console.warn,
      error: console.error,
      info: console.info,
      debug: console.debug,
    };

    // Disable console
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

    // Clear console periodically
    const clearInterval_id = setInterval(() => {
      try {
        console.clear();
      } catch (e) {
        // Ignore
      }
    }, 5000);

    return () => {
      clearInterval(clearInterval_id);
      // Restore console methods
      Object.assign(console, originalConsole);
    };
  }, []);

  // Prevent iframe embedding
  useEffect(() => {
    if (window.top !== window.self) {
      window.top.location = window.self.location;
    }
  }, []);

  // Hidden Screenshot Protection (Only activates on attempt - disabled for admin)
  useEffect(() => {
    // Skip screenshot protection for admin users
    if (isAdmin) {
      return;
    }

    // Initialize comprehensive screenshot protection WITHOUT visible watermarks
    const cleanupScreenshotProtection = initScreenshotProtection((detected) => {
      if (detected) {
        setScreenshotAttempt(true);
        // Hide content temporarily
        document.body.style.opacity = '0.1';
        setTimeout(() => {
          document.body.style.opacity = '1';
          setScreenshotAttempt(false);
        }, 2000);
      }
    });

    return () => {
      cleanupScreenshotProtection();
    };
  }, [isAdmin]);

  if (devToolsDetected) {
    return (
      <div className="security-block-overlay">
        <div className="security-block-content">
          <div className="security-header">
            <div className="security-icon-professional">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L3 7V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V7L12 2Z" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 8V12" stroke="#DC2626" strokeWidth="2" strokeLinecap="round"/>
                <path d="M12 16H12.01" stroke="#DC2626" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
          </div>
          
          <h1 className="security-title">Security Notice</h1>
          <h2 className="security-subtitle">Developer Tools Detected</h2>
          
          <div className="security-message">
            <p>For security purposes, this application monitors for developer tools.</p>
            <p>Please close the developer tools to continue using the application normally.</p>
          </div>
          
          <div className="security-info">
            <div className="info-item">
              <span className="info-label">Status:</span>
              <span className="info-value">Access Restricted</span>
            </div>
            <div className="info-item">
              <span className="info-label">Action Required:</span>
              <span className="info-value">Close Developer Tools</span>
            </div>
            <div className="info-item">
              <span className="info-label">Reference ID:</span>
              <span className="info-value">SEC-DT-001</span>
            </div>
          </div>
          
          <div className="security-footer">
            <p>This page will automatically resume once developer tools are closed.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
    </>
  );
};

export default SecurityProtection;
