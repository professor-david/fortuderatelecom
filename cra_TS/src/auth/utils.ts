// routes
import { PATH_AUTH } from '../routes/paths';
// utils
import axios from '../utils/axios';

// ----------------------------------------------------------------------

function jwtDecode(token: string) {
  if (!token || typeof token !== 'string') {
    throw new Error('Invalid token provided to jwtDecode');
  }

  // Check if it's a JWT token (has 3 parts separated by dots)
  const parts = token.split('.');
  if (parts.length === 3) {
    // This is a JWT token
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(jsonPayload);
  }
  
  // This is a custom token (not JWT), return a mock decoded object
  // with a far future expiration to prevent immediate expiration
  return {
    exp: Math.floor(Date.now() / 1000) + (365 * 24 * 60 * 60), // 1 year from now
    iat: Math.floor(Date.now() / 1000),
    sub: 'custom_token'
  };
}

// ----------------------------------------------------------------------

export const isValidToken = (accessToken: string) => {
  if (!accessToken) {
    return false;
  }
  const decoded = jwtDecode(accessToken);

  const currentTime = Date.now() / 1000;

  return decoded.exp > currentTime;
};

// ----------------------------------------------------------------------

export const tokenExpired = (exp: number) => {
  // eslint-disable-next-line prefer-const
  let expiredTimer;

  const currentTime = Date.now();

  // Test token expires after 10s
  // const timeLeft = currentTime + 10000 - currentTime; // ~10s
  const timeLeft = exp * 1000 - currentTime;

  clearTimeout(expiredTimer);

  expiredTimer = setTimeout(() => {
    alert('Token expired');

    localStorage.removeItem('accessToken');

    window.location.href = PATH_AUTH.login;
  }, timeLeft);
};

// ----------------------------------------------------------------------

export const setSession = (accessToken: string | null) => {
  if (accessToken) {
    localStorage.setItem('accessToken', accessToken);

    axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

    // This function below will handle when token is expired
    const { exp } = jwtDecode(accessToken); // ~3 days by minimals server
    tokenExpired(exp);
  } else {
    localStorage.removeItem('accessToken');

    delete axios.defaults.headers.common.Authorization;
  }
};

// ----------------------------------------------------------------------

export const clearInvalidSession = () => {
  console.log('🧹 [Auth] Clearing invalid session data...');
  
  // Remove authentication data
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
  
  // Clear axios authorization header
  delete axios.defaults.headers.common.Authorization;
  
  console.log('✅ [Auth] Session data cleared');
};

// ----------------------------------------------------------------------

export const handleAuthError = (error: any, context: string = 'Unknown') => {
  console.error(`🚨 [Auth] Authentication error in ${context}:`, error);
  
  // Check if it's a 401 or 403 error (unauthorized/forbidden)
  if (error.response?.status === 401 || error.response?.status === 403) {
    const errorMessage = error.response?.data?.message || error.message;
    console.log(`❌ [Auth] Authentication failed: ${errorMessage}`);
    
    // Only clear session for specific authentication errors
    const authenticationErrors = [
      'invalid token',
      'token expired',
      'unauthorized',
      'forbidden',
      'invalid credentials'
    ];

    // Business logic errors that should NOT log out the user
    const businessLogicErrors = [
      'invalid transaction pin',
      'insufficient balance',
      'insufficient account',  // Add this to catch "Insufficient Account" messages
      'kindly fund your wallet', // Add this to catch fund wallet messages
      'minimum electricity purchase',  // Add this to catch minimum amount errors
      'minimum amount',
      'invalid amount',
      'transaction failed',
      'invalid iuc number'
    ];
    
    const isAuthError = authenticationErrors.some(authError =>
      errorMessage.toLowerCase().includes(authError)
    );

    const isBusinessLogicError = businessLogicErrors.some(businessError =>
      errorMessage.toLowerCase().includes(businessError)
    );

    if (isBusinessLogicError) {
      console.log('💼 [Auth] Business logic error - keeping user logged in:', errorMessage);
    } else if (isAuthError) {
      console.log('🔄 [Auth] Clearing session due to authentication failure');
      clearInvalidSession();

      // Redirect to login page
      setTimeout(() => {
        window.location.href = PATH_AUTH.login;
      }, 1000);
    } else {
      console.log('⚠️ [Auth] API error but not clearing session - may be temporary');
    }
  } else {
    console.log('ℹ️ [Auth] Non-authentication error, session preserved');
  }
};

// ----------------------------------------------------------------------
