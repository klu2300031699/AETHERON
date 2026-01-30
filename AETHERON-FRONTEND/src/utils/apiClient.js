import API_BASE_URL from '../config';

/**
 * Enhanced fetch with timeout, retry logic, and better error handling
 * @param {string} url - API endpoint
 * @param {object} options - Fetch options
 * @param {number} retries - Number of retry attempts (default: 2)
 * @param {number} timeout - Request timeout in ms (default: 30000)
 */
export const apiFetch = async (url, options = {}, retries = 2, timeout = 30000) => {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  
  // Default options with CORS support
  const defaultOptions = {
    mode: 'cors',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
  };

  const mergedOptions = { ...defaultOptions, ...options };

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(fullUrl, {
        ...mergedOptions,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      // Don't retry on last attempt
      if (attempt === retries) {
        throw error;
      }

      // Only retry on network errors or timeouts
      if (
        error.name === 'AbortError' ||
        error.message === 'Failed to fetch' ||
        error.message.includes('NetworkError')
      ) {
        console.warn(`Request failed (attempt ${attempt + 1}/${retries + 1}), retrying...`);
        // Wait before retry with exponential backoff
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
      } else {
        // Don't retry on other errors (like CORS)
        throw error;
      }
    }
  }
};

/**
 * Handle API response and parse JSON
 */
export const handleResponse = async (response) => {
  if (!response.ok) {
    let errorMsg = 'Request failed. Please try again.';
    try {
      const errorData = await response.json();
      if (errorData && errorData.message) {
        errorMsg = errorData.message;
      }
    } catch (e) {
      const errorText = await response.text();
      if (errorText) {
        errorMsg = errorText;
      }
    }
    throw new Error(errorMsg);
  }
  return response.json();
};

/**
 * Format error messages for display
 */
export const formatErrorMessage = (error) => {
  if (error.name === 'AbortError') {
    return 'Request timeout. The server is taking too long to respond. Please try again.';
  } else if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
    return 'Network error. Please check your internet connection and try again.';
  } else if (error.message.includes('CORS')) {
    return 'Connection blocked. Please refresh the page and try again.';
  }
  return error.message || 'Unable to connect to server. Please try again later.';
};
