import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface ResetPasswordData {
  user_username: string; // Backend expects 'user_username' not 'username'
  password: string;
  isnotif: boolean; // Whether to send email notification
}

export interface ChangeApiKeyData {
  username: string;
}

export interface SecurityResponse {
  status: string;
  message: string;
}

// ----------------------------------------------------------------------

export const userSecurityService = {
  // Reset user password
  resetUserPassword: async (userToken: string, data: ResetPasswordData): Promise<SecurityResponse> => {
    try {
      console.log('🔐 [UserSecurity] Resetting user password...');
      console.log('👤 [UserSecurity] Reset data:', { user_username: data.user_username, isnotif: data.isnotif });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`/reset/user/account/${userToken}/adex/secure`, data);

      console.log('✅ [UserSecurity] Reset password response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Password reset successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to reset password');
      }
    } catch (error: any) {
      console.error('❌ [UserSecurity] Error resetting password:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to reset user passwords');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to reset password');
    }
  },

  // Change user API key
  changeUserApiKey: async (userToken: string, data: ChangeApiKeyData): Promise<SecurityResponse> => {
    try {
      console.log('🔑 [UserSecurity] Changing user API key...');
      console.log('👤 [UserSecurity] API key data:', { username: data.username });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`/system/admin/change_key/changes/of/key/url/${userToken}/secure`, data);

      console.log('✅ [UserSecurity] Change API key response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'API key changed successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to change API key');
      }
    } catch (error: any) {
      console.error('❌ [UserSecurity] Error changing API key:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to change user API keys');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to change API key');
    }
  },
};
