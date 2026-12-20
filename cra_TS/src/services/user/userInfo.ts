import { apiClient } from '../api-config';

// Types for user info
export interface UserInfoResponse {
  status: string;
  message: string;
  user: {
    username: string;
    name: string;
    phone: string;
    email: string;
    bal: string;
    refbal: string;
    kyc: number;
    type: string;
    pin: string;
    profile_image: string | null;
    webhook: string | null;
    about: string | null;
    address: string;
    apikey: string;
    autofund: string | null; // Added autofund field
  };
}

export interface UserStockResponse {
  status: string;
  message?: string;
  stock?: {
    username: string;
    bal: string;
    refbal: string;
  };
}

const ACCOUNT_CACHE_TTL_MS = 20_000;

type CachedAccount = {
  at: number;
  data: UserInfoResponse;
};

const accountInflight = new Map<string, Promise<UserInfoResponse>>();
const accountCache = new Map<string, CachedAccount>();

// User info service
const userInfoApi = {
  // Get fresh user account details (full user info)
  getUserAccount: async (
    userToken: string,
    options?: { force?: boolean }
  ): Promise<UserInfoResponse> => {
    const force = options?.force === true;
    const cached = accountCache.get(userToken);
    if (!force && cached && Date.now() - cached.at < ACCOUNT_CACHE_TTL_MS) {
      return cached.data;
    }

    const existing = accountInflight.get(userToken);
    if (!force && existing) {
      return existing;
    }

    const request = (async () => {
      try {
        const response = await apiClient.get(`/account/my-account/${userToken}`);
        const data = response.data as UserInfoResponse;
        accountCache.set(userToken, { at: Date.now(), data });
        return data;
      } catch (error: any) {
        // Don't chain another API call on 429 — it makes the outage worse.
        if (error.response?.status === 429 && cached) {
          return cached.data;
        }
        throw error;
      } finally {
        accountInflight.delete(userToken);
      }
    })();

    accountInflight.set(userToken, request);
    return request;
  },

  // Get fresh user balance (lightweight balance check)
  getUserBalance: async (userToken: string): Promise<UserStockResponse> => {
    try {
      const response = await apiClient.get(`/user/stock/wallet/${userToken}/secure/adex`);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserInfo] Failed to fetch user balance:', error);
      throw error;
    }
  },

  // Map backend user data to frontend format
  mapUserData: (backendUser: UserInfoResponse['user']) => {
    return {
      ...backendUser,
      displayName: backendUser.name,
      username: backendUser.username,
      photoURL: backendUser.profile_image,
      // Keep all original fields for compatibility
      bal: backendUser.bal,
      refbal: backendUser.refbal,
      kyc: backendUser.kyc,
      type: backendUser.type,
      pin: backendUser.pin,
      webhook: backendUser.webhook,
      about: backendUser.about,
      address: backendUser.address,
      apikey: backendUser.apikey,
      autofund: backendUser.autofund, // Added autofund field
    };
  },

  // Refresh user data and update localStorage
  refreshUserData: async (userToken: string, options?: { force?: boolean }) => {
    try {
      const accountResponse = await userInfoApi.getUserAccount(userToken, options);

      if (accountResponse.status === 'success' && accountResponse.user) {
        const mappedUser = userInfoApi.mapUserData(accountResponse.user);

        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(mappedUser));
        }

        return mappedUser;
      } else {
        throw new Error(accountResponse.message || 'Failed to fetch user account');
      }
    } catch (error: any) {
      console.error('❌ [UserInfo] Failed to refresh user data:', error);

      if (
        error.response?.status === 403 &&
        (error.response?.data?.message === 'AccessToken Expired' ||
          error.response?.data?.message === 'Unable to verify user')
      ) {
        throw new Error('ACCESS_TOKEN_EXPIRED');
      }

      // Avoid extra requests when already rate-limited.
      if (error.response?.status === 429) {
        throw error;
      }

      try {
        const balanceResponse = await userInfoApi.getUserBalance(userToken);

        if (balanceResponse.status === 'success' && balanceResponse.stock) {
          const existingUser = localStorage.getItem('user');
          if (existingUser) {
            const userData = JSON.parse(existingUser);
            userData.bal = balanceResponse.stock.bal;
            userData.refbal = balanceResponse.stock.refbal;

            localStorage.setItem('user', JSON.stringify(userData));
            return userData;
          }
        }
      } catch (balanceError) {
        console.error('❌ [UserInfo] Failed to refresh balance:', balanceError);
      }

      throw error;
    }
  },
};

export default userInfoApi;
