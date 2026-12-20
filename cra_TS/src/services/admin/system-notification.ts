import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface SystemNotificationData {
  title: string;
  message: string;
  user_type: string;
  selected_users?: string[];
  custom_usernames?: string[];
}

export interface SystemNotificationResponse {
  status: string;
  message: string;
  sent_count?: number;
  failed_count?: number;
}

export interface UserListResponse {
  status: string;
  users: Array<{
    id: number;
    username: string;
    email: string;
    type: string;
  }>;
}

// ----------------------------------------------------------------------

export const systemNotificationService = {
  // Send System notification
  sendSystemNotification: async (userToken: string, notificationData: SystemNotificationData): Promise<SystemNotificationResponse> => {
    try {
      console.log('🔔 [SystemNotification] Sending system notification...');
      console.log('📝 [SystemNotification] Notification data:', notificationData);

      if (!userToken) {
        throw new Error('No access token found');
      }

      // Format data for existing API
      const apiData = {
        title: notificationData.title,
        message: notificationData.message,
        status: notificationData.user_type === 'all_users' ? 'ALL' : 
                notificationData.user_type === 'custom' ? 'CUSTOM' : 
                notificationData.user_type, // Already in correct format (SMART, AWUF, API, etc.)
        user_username: notificationData.user_type === 'custom' && notificationData.custom_usernames ? 
                      notificationData.custom_usernames.join(',') : undefined
      };

      console.log('📤 [SystemNotification] API data:', apiData);

      const response = await apiClient.post(`/system/sendmessage/${userToken}/adex/secure`, apiData);

      console.log('✅ [SystemNotification] System notification response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else if (response.data && response.data.status === 403) {
        throw new Error(response.data.message || 'Not authorized to send notifications');
      } else {
        throw new Error(response.data?.message || 'Failed to send system notification');
      }
    } catch (error: any) {
      console.error('❌ [SystemNotification] Error sending system notification:', error);
      throw new Error(error.response?.data?.message || 'Failed to send system notification');
    }
  },

  // Get users by type
  getUsersByType: async (userToken: string, userType: string): Promise<UserListResponse> => {
    try {
      console.log('👥 [SystemNotification] Fetching users by type:', userType);

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/admin/users/by/type/${userToken}/secure`, {
        params: { user_type: userType }
      });

      console.log('✅ [SystemNotification] Users response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch users');
      }
    } catch (error: any) {
      console.error('❌ [SystemNotification] Error fetching users:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  // Get all users for selection
  getAllUsers: async (userToken: string): Promise<UserListResponse> => {
    try {
      console.log('👥 [SystemNotification] Fetching all users...');

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/admin/all/users/${userToken}/secure`);

      console.log('✅ [SystemNotification] All users response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch all users');
      }
    } catch (error: any) {
      console.error('❌ [SystemNotification] Error fetching all users:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch all users');
    }
  },

  // Validate email addresses
  validateEmails: (emails: string[]): { valid: string[], invalid: string[] } => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid: string[] = [];
    const invalid: string[] = [];

    emails.forEach(email => {
      const trimmedEmail = email.trim();
      if (emailRegex.test(trimmedEmail)) {
        valid.push(trimmedEmail);
      } else {
        invalid.push(trimmedEmail);
      }
    });

    return { valid, invalid };
  },

  // Format notification data for API
  formatNotificationData: (data: SystemNotificationData): any => {
    const formattedData: any = {
      title: data.title,
      message: data.message,
      user_type: data.user_type,
    };

    if (data.user_type === 'custom' && data.custom_usernames) {
      formattedData.custom_usernames = data.custom_usernames;
    } else if (data.selected_users && data.selected_users.length > 0) {
      formattedData.selected_users = data.selected_users;
    }

    return formattedData;
  },
};
