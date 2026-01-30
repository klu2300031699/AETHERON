import { useState, useEffect } from 'react';

/**
 * Custom hook to detect online/offline status
 */
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) {
        console.log('Back online - you may want to refresh data');
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      console.warn('Network connection lost');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [wasOffline]);

  return { isOnline, wasOffline };
};

/**
 * Component to show network status banner
 */
export const NetworkStatusBanner = () => {
  const { isOnline, wasOffline } = useNetworkStatus();
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    if (isOnline && wasOffline) {
      setShowReconnected(true);
      setTimeout(() => setShowReconnected(false), 5000);
    }
  }, [isOnline, wasOffline]);

  if (!isOnline) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: '#dc3545',
        color: 'white',
        padding: '12px 20px',
        textAlign: 'center',
        zIndex: 9999,
        fontSize: '14px',
        fontWeight: '500'
      }}>
        ⚠️ No internet connection. Please check your network.
      </div>
    );
  }

  if (showReconnected) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: '#28a745',
        color: 'white',
        padding: '12px 20px',
        textAlign: 'center',
        zIndex: 9999,
        fontSize: '14px',
        fontWeight: '500'
      }}>
        ✓ Back online! Connection restored.
      </div>
    );
  }

  return null;
};
