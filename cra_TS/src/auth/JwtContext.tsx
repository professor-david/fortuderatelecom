import { createContext, useEffect, useReducer, useCallback, useMemo, useRef } from 'react';
// utils
import axios from '../utils/axios';
import localStorageAvailable from '../utils/localStorageAvailable';
//
import { isValidToken, setSession } from './utils';
import { ActionMapType, AuthStateType, AuthUserType, JWTContextType } from './types';
import userInfoApi from '../services/user/userInfo';

// --------------------------------------------we have this error --------------------------

// NOTE:
// this is my login controller and state management for login and registe page
// 

// ----------------------------------------------------------------------

enum Types {
  INITIAL = 'INITIAL',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  LOGOUT = 'LOGOUT',
}

type Payload = {
  [Types.INITIAL]: {
    isAuthenticated: boolean;
    user: AuthUserType;
  };
  [Types.LOGIN]: {
    user: AuthUserType;
  };
  [Types.REGISTER]: {
    user: AuthUserType;
  };
  [Types.LOGOUT]: undefined;
};

type ActionsType = ActionMapType<Payload>[keyof ActionMapType<Payload>];

// ----------------------------------------------------------------------

const initialState: AuthStateType = {
  isInitialized: false,
  isAuthenticated: false,
  user: null,
};

const reducer = (state: AuthStateType, action: ActionsType) => {
  console.log('Reducer called with action:', action.type, 'payload:', action.type === Types.LOGOUT ? 'none' : action.payload); // Debug log
  
  if (action.type === Types.INITIAL) {
    const newState = {
      isInitialized: true,
      isAuthenticated: action.payload.isAuthenticated,
      user: action.payload.user,
    };
    console.log('INITIAL state:', newState); // Debug log
    return newState;
  }
  if (action.type === Types.LOGIN) {
    const newState = {
      ...state,
      isAuthenticated: true,
      user: action.payload.user,
    };
    console.log('LOGIN state:', newState); // Debug log
    return newState;
  }
  if (action.type === Types.REGISTER) {
    return {
      ...state,
      isAuthenticated: true,
      user: action.payload.user,
    };
  }
  if (action.type === Types.LOGOUT) {
    return {
      ...state,
      isAuthenticated: false,
      user: null,
    };
  }
  return state;
};

// ----------------------------------------------------------------------

export const AuthContext = createContext<JWTContextType | null>(null);

// ----------------------------------------------------------------------

type AuthProviderProps = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const storageAvailable = localStorageAvailable();

  // Create a ref to store the logout function for periodic validation
  const logoutRef = useRef<(() => void) | null>(null);

  // Periodic validation to enforce single session
  const startPeriodicValidation = useCallback((token: string) => {
    // Validate every 10 minutes (less aggressive)
    const validationInterval = setInterval(async () => {
      try {
        console.log('🔄 [Auth] Performing periodic session validation...');
        const { tokenValidationService } = await import('../services/auth/tokenValidation');
        const validation = await tokenValidationService.validateCompleteSession(token);

        if (!validation.isValid && validation.shouldLogout) {
          console.log('❌ [Auth] Periodic validation failed - session invalid, logging out user');
          console.log('📝 [Auth] Logout reason:', validation.message);
          clearInterval(validationInterval);
          if (logoutRef.current) {
            logoutRef.current();
          }
        } else if (!validation.isValid) {
          console.log('⚠️ [Auth] Periodic validation failed but not logging out:', validation.message);
        } else {
          console.log('✅ [Auth] Periodic validation successful');
        }
      } catch (error: any) {
        console.error('❌ [Auth] Periodic validation error:', error);

        // Only logout on specific authentication errors
        if (error.response?.status === 401 && error.response?.data?.message?.includes('session')) {
          console.log('🚪 [Auth] Session expired - logging out user');
          clearInterval(validationInterval);
          if (logoutRef.current) {
            logoutRef.current();
          }
        }
      }
    }, 10 * 60 * 1000); // 10 minutes

    // Store interval ID for cleanup
    return validationInterval;
  }, []);

  const initialize = useCallback(async () => {
    try {
      const token = storageAvailable ? localStorage.getItem('accessToken') : '';
      const user = storageAvailable ? JSON.parse(localStorage.getItem('user') || 'null') : null;

      if (token && isValidToken(token) && user) {
        console.log('✅ [Auth] Found valid token and user data in localStorage');
        console.log('👤 [Auth] Cached user data:', {
          username: user.username,
          name: user.name,
          balance: user.bal,
          hasToken: !!token
        });

        // Set session first with cached data
        setSession(token);
        dispatch({
          type: Types.INITIAL,
          payload: {
            isAuthenticated: true,
            user,
          },
        });

        // Start periodic validation for single session enforcement
        startPeriodicValidation(token);

        console.log('🎉 [Auth] User successfully authenticated from localStorage');

        try {
          console.log('🔄 [Auth] Fetching fresh user data from server...');
          const { default: userInfoApiRefresh } = await import('../services/user/userInfo');

          const adexKey = token;
          const freshUserData = await userInfoApiRefresh.refreshUserData(adexKey, { force: true });

          dispatch({
            type: Types.LOGIN,
            payload: {
              user: freshUserData,
            },
          });
          console.log('✅ [Auth] User synced from server', {
            balance: freshUserData.bal,
          });
        } catch (refreshError: any) {
          console.error('⚠️ [Auth] Failed to refresh user data:', refreshError);

          if (refreshError.message === 'ACCESS_TOKEN_EXPIRED') {
            console.log('🔑 [Auth] Access token expired - logging out user');
            setSession(null);
            if (storageAvailable) {
              localStorage.removeItem('user');
            }
            dispatch({
              type: Types.LOGOUT,
            });
            return;
          }

          console.log('📱 [Auth] Continuing with cached user data');
        }
      } else {
        console.log('⚠️ [Auth] No valid token or user data found in localStorage');
        dispatch({
          type: Types.INITIAL,
          payload: {
            isAuthenticated: false,
            user: null,
          },
        });
      }
    } catch (error) {
      console.error('❌ [Auth] Initialization error:', error);
      // Only clear data if there's a parsing error or corruption
      if (storageAvailable) {
        console.log('🧹 [Auth] Clearing corrupted localStorage data');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
      }
      dispatch({
        type: Types.INITIAL,
        payload: {
          isAuthenticated: false,
          user: null,
        },
      });
    }
  }, [storageAvailable, startPeriodicValidation]);

  useEffect(() => {
    initialize();
  }, [initialize]);


  // LOGIN api request 
  const login = useCallback(async (username: string, password: string) => {
    try {
      const response = await axios.post('/api/login/verify/user', {
        username,
        password,
      });
      
      console.log('Login response:', response.data); // Debug log
      
      const { token: accessToken, user } = response.data;

      if (!accessToken) {
        throw new Error('No access token received from server');
      }

      console.log('Access token received:', accessToken);

      setSession(accessToken);

      // Map backend user data to frontend expected format
      const mappedUser = {
        ...user,
        displayName: user.name,
        username: user.username,
        photoURL: user.profile_image,
      };

      // Store user data in localStorage
      if (storageAvailable) {
        localStorage.setItem('user', JSON.stringify(mappedUser));
      }

      dispatch({
        type: Types.LOGIN,
        payload: {
          user: mappedUser,
        },
      });

      startPeriodicValidation(accessToken);

      try {
        const freshUser = await userInfoApi.refreshUserData(accessToken, { force: true });
        dispatch({
          type: Types.LOGIN,
          payload: { user: freshUser },
        });
      } catch (refreshErr) {
        console.warn('⚠️ [Auth] Post-login refresh failed, using login payload:', refreshErr);
      }

      console.log('Login completed with user:', mappedUser);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [startPeriodicValidation, storageAvailable]);






  // REGISTER
  const register = useCallback(
    async (name: string, email: string, password: string, username: string, phone: string, pin: string, ref?: string): Promise<void> => {
      console.log('📝 [Auth] Starting registration process...');

      const registrationData = {
        name,
        email,
        password,
        username,
        phone,
        pin,
        ...(ref && { ref }),
      };

      console.log('📤 [Auth] Registration data:', { ...registrationData, password: '[HIDDEN]', pin: '[HIDDEN]' });

      const response = await axios.post('/api/register', registrationData);

      console.log('✅ [Auth] Registration response:', response.data);

      const { token, user } = response.data;

      localStorage.setItem('accessToken', token);

      // Map backend user data to frontend expected format
      const mappedUser = {
        ...user,
        displayName: user.name, // Map 'name' from backend to 'displayName' for frontend
        username: user.username, // Keep username available for other purposes
        photoURL: user.profile_image, // Map 'profile_image' from backend to 'photoURL' for frontend
      };

      console.log('👤 [Auth] Mapped user data:', mappedUser);

      dispatch({
        type: Types.REGISTER,
        payload: {
          user: mappedUser,
        },
      });
    },
    []
  );


    
  // LOGOUT
  const logout = useCallback(() => {
    setSession(null);
    if (storageAvailable) {
      localStorage.removeItem('user');
    }
    dispatch({
      type: Types.LOGOUT,
    });
  }, [storageAvailable]);

  // Set the logout ref for periodic validation
  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  // REFRESH USER DATA
  const refreshUser = useCallback(async () => {
    try {
      const token = storageAvailable ? localStorage.getItem('accessToken') : '';
      
      if (!token || !isValidToken(token)) {
        console.log('⚠️ [Auth] Cannot refresh user: Invalid or missing token');
        return false;
      }

  console.log('🔄 [Auth] Refreshing user data...');
  const { default: userInfoApiRefresh } = await import('../services/user/userInfo');
  const refreshedUser = await userInfoApiRefresh.refreshUserData(token, { force: true });
      
      if (refreshedUser) {
        // Update the context state with fresh user data
        dispatch({
          type: Types.LOGIN,
          payload: {
            user: refreshedUser,
          },
        });
        
        console.log('✅ [Auth] User data refreshed successfully');
        console.log('💰 [Auth] Updated balance:', refreshedUser.bal);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('❌ [Auth] Failed to refresh user data:', error);
      // Don't logout on refresh failure - just log the error
      return false;
    }
  }, [storageAvailable]);

  // Listen for auth errors from API interceptor
  useEffect(() => {
    const handleAuthError = (event: CustomEvent) => {
      console.log('🚨 [Auth] Received auth error event:', event.detail);
      console.log('🚪 [Auth] Logging out user due to API authentication error');
      logout();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('auth-error', handleAuthError as EventListener);

      return () => {
        window.removeEventListener('auth-error', handleAuthError as EventListener);
      };
    }
    return undefined; // Explicit return for non-browser environment
  }, [logout]);

  const memoizedValue = useMemo(
    () => ({
      isInitialized: state.isInitialized,
      isAuthenticated: state.isAuthenticated,
      user: state.user,
      method: 'jwt',
      login,
      loginWithGoogle: () => {},
      loginWithGithub: () => {},
      loginWithTwitter: () => {},
      register,
      logout,
      refreshUser,
    }),
    [state.isAuthenticated, state.isInitialized, state.user, login, logout, register, refreshUser]
  );

  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}
