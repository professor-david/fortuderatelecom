import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface WelcomeMessageData {
  message: string;
  enabled: boolean;
}

export interface WelcomeMessageResponse {
  status: string;
  message: string;
}

// ----------------------------------------------------------------------

export const welcomeMessageService = {
  // Get current welcome message settings
  getWelcomeMessage: async (): Promise<WelcomeMessageData> => {
    try {
      console.log('📬 [WelcomeMessage] Fetching welcome message settings...');
      
      // Get system settings which includes notif_message and notif_show
      const response = await apiClient.get('/website/app/setting');
      
      console.log('✅ [WelcomeMessage] Response:', response.data);
      
      if (response.data.status === 'success') {
        const settings = response.data.setting;
        
        return {
          message: settings.notif_message || '',
          enabled: isOn(settings.notif_show),
        };
      } else {
        throw new Error('Failed to fetch welcome message settings');
      }
    } catch (error: any) {
      console.error('❌ [WelcomeMessage] Error fetching welcome message:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch welcome message');
    }
  },

  // Update welcome message settings
  updateWelcomeMessage: async (userToken: string, data: WelcomeMessageData): Promise<WelcomeMessageResponse> => {
    try {
      console.log('📝 [WelcomeMessage] Updating welcome message...');
      console.log('🔑 [WelcomeMessage] User token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');
      console.log('📦 [WelcomeMessage] Data:', data);

      if (!userToken) {
        throw new Error('User token is required');
      }

      const requestData = {
        notif_message: data.message,
        notif_show: data.enabled ? 1 : 0,
      };

      console.log('📤 [WelcomeMessage] Sending request data:', requestData);

      const response = await apiClient.post(`/system/message/${userToken}/adex/secure`, requestData);

      console.log('✅ [WelcomeMessage] Response status:', response.status);
      console.log('📦 [WelcomeMessage] Response data:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: 'Welcome message updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update welcome message');
      }
    } catch (error: any) {
      console.error('❌ [WelcomeMessage] Error updating welcome message:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to update welcome message');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to update welcome message');
    }
  },
};
