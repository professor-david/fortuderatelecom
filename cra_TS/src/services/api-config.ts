import axios from 'axios';

// Using REACT_APP_HOST_API_KEY for CRA (different from Next.js)
export const apiClient = axios.create({
  baseURL: `${process.env.REACT_APP_HOST_API_KEY}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include token
apiClient.interceptors.request.use(
  (config) => {
    // Add token to requests if available
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Token ${token}`;
    }

    // Note: Origin header is automatically set by the browser and cannot be manually overridden
    // The backend should check the Origin header that the browser automatically sends
    console.log('🌐 [API] Request origin (auto-set by browser):', window.location.origin);

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling and authentication
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle errors (e.g., unauthorized, server errors)
    console.error('API Error:', error.response?.data || error.message);

    // Check for authentication errors
    if (error.response?.status === 401 || error.response?.status === 403) {
      const errorMessage = error.response?.data?.message || error.message || '';

      // Check if it's a genuine authentication error (not just a validation error)
      const authErrors = [
        'not authorised',
        'unauthorized',
        'invalid token',
        'token expired',
        'session expired',
        'forbidden'
      ];

      const isAuthError = authErrors.some(authError =>
        errorMessage.toLowerCase().includes(authError)
      );

      if (isAuthError) {
        console.log('🚨 [API] Authentication error detected - triggering logout');
        console.log('📝 [API] Error message:', errorMessage);

        // Trigger logout through custom event (React will handle the UI change)
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth-error', {
            detail: {
              message: errorMessage,
              status: error.response?.status
            }
          }));
        }
      }
    }

    return Promise.reject(error);
  }
);

// Export the base URL if needed elsewhere
export const BASE_URL = process.env.REACT_APP_HOST_API_KEY;
