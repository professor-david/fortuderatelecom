import { apiClient } from '../api-config';

// Token validation service
export const tokenValidationService = {
  // Validate token with backend (checks if still active/not replaced by another login)
  validateTokenWithBackend: async (token: string): Promise<{
    isValid: boolean;
    message?: string;
    shouldLogout?: boolean;
  }> => {
    try {
      console.log('🔍 [TokenValidation] Validating token with backend...');
      
      const response = await apiClient.post('/app/secure/check/login/details', {
        app_key: token
     
      });

      console.log('✅ [TokenValidation] Backend validation response:', response.data);

      if (response.data.status === 'success' || response.data.valid === true) {
        return {
          isValid: true,
          message: 'Token is valid'
        };
      } else {
        return {
          isValid: false,
          message: response.data.message || 'Token is invalid or expired',
          shouldLogout: true
        };
      }
    } catch (error: any) {
      console.error('❌ [TokenValidation] Backend validation failed:', error);
      
      // If it's a 401/403, the token is definitely invalid
      if (error.response?.status === 401 || error.response?.status === 403) {
        return {
          isValid: false,
          message: 'Session expired or invalid. Please login again.',
          shouldLogout: true
        };
      }

      // For network errors, assume token is still valid (don't logout user)
      return {
        isValid: true,
        message: 'Unable to validate token due to network error'
      };
    }
  },

  // Check if user data is still valid
  validateUserSession: async (): Promise<{
    isValid: boolean;
    user?: any;
    message?: string;
    shouldLogout?: boolean;
  }> => {
    try {
      console.log('👤 [TokenValidation] Validating user session...');
      
      const response = await apiClient.get('/user/profile');

      console.log('✅ [TokenValidation] User session response:', response.data);

      if (response.data.status === 'success' && response.data.user) {
        return {
          isValid: true,
          user: response.data.user,
          message: 'User session is valid'
        };
      } else {
        return {
          isValid: false,
          message: 'User session is invalid',
          shouldLogout: true
        };
      }
    } catch (error: any) {
      console.error('❌ [TokenValidation] User session validation failed:', error);
      
      // If it's a 401/403, the session is definitely invalid
      if (error.response?.status === 401 || error.response?.status === 403) {
        return {
          isValid: false,
          message: 'Session expired. Please login again.',
          shouldLogout: true
        };
      }

      // For network errors, assume session is still valid
      return {
        isValid: true,
        message: 'Unable to validate session due to network error'
      };
    }
  },

  // Comprehensive validation (JWT + Backend + User session)
  validateCompleteSession: async (token: string): Promise<{
    isValid: boolean;
    user?: any;
    message?: string;
    shouldLogout?: boolean;
  }> => {
    console.log('🔐 [TokenValidation] Starting complete session validation...');

    // Step 1: Basic JWT validation (local)
    const { isValidToken } = await import('../../auth/utils');
    if (!isValidToken(token)) {
      console.log('❌ [TokenValidation] JWT token is expired locally');
      return {
        isValid: false,
        message: 'Session expired. Please login again.',
        shouldLogout: true
      };
    }

    // Step 2: Backend token validation (single session enforcement)
    const tokenValidation = await tokenValidationService.validateTokenWithBackend(token);
    if (!tokenValidation.isValid) {
      console.log('❌ [TokenValidation] Backend token validation failed');
      return tokenValidation;
    }

    // Step 3: User session validation
    const userValidation = await tokenValidationService.validateUserSession();
    if (!userValidation.isValid) {
      console.log('❌ [TokenValidation] User session validation failed');
      return userValidation;
    }

    console.log('✅ [TokenValidation] Complete session validation passed');
    return {
      isValid: true,
      user: userValidation.user,
      message: 'Session is fully valid'
    };
  }
};

export default tokenValidationService;
