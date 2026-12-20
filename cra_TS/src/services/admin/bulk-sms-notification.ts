import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface BulkSmsNotificationData {
  title: string;
  message: string;
  user_type: string;
  selected_users?: string[];
  custom_usernames?: string[];
}

export interface BulkSmsNotificationResponse {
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

export const bulkSmsNotificationService = {
  // Send Bulk SMS notification
  sendBulkSmsNotification: async (userToken: string, notificationData: BulkSmsNotificationData): Promise<BulkSmsNotificationResponse> => {
    try {
      console.log('📱 [BulkSmsNotification] Sending bulk SMS notification...');
      console.log('📝 [BulkSmsNotification] Notification data:', notificationData);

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

      console.log('📤 [BulkSmsNotification] API data:', apiData);

      const response = await apiClient.post(`/bulksms/sendmessage/${userToken}/adex/secure`, apiData);

      console.log('✅ [BulkSmsNotification] Bulk SMS notification response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else if (response.data && response.data.status === 403) {
        throw new Error(response.data.message || 'Not authorized to send notifications');
      } else {
        throw new Error(response.data?.message || 'Failed to send bulk SMS notification');
      }
    } catch (error: any) {
      console.error('❌ [BulkSmsNotification] Error sending bulk SMS notification:', error);
      throw new Error(error.response?.data?.message || 'Failed to send bulk SMS notification');
    }
  },

  // Get users by type
  getUsersByType: async (userToken: string, userType: string): Promise<UserListResponse> => {
    try {
      console.log('👥 [BulkSmsNotification] Fetching users by type:', userType);

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/admin/users/by/type/${userToken}/secure`, {
        params: { user_type: userType }
      });

      console.log('✅ [BulkSmsNotification] Users response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch users');
      }
    } catch (error: any) {
      console.error('❌ [BulkSmsNotification] Error fetching users:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  // Get all users for selection
  getAllUsers: async (userToken: string): Promise<UserListResponse> => {
    try {
      console.log('👥 [BulkSmsNotification] Fetching all users...');

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/admin/all/users/${userToken}/secure`);

      console.log('✅ [BulkSmsNotification] All users response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch all users');
      }
    } catch (error: any) {
      console.error('❌ [BulkSmsNotification] Error fetching all users:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch all users');
    }
  },

  // Validate usernames
  validateUsernames: (usernames: string[]): { valid: string[], invalid: string[] } => {
    const valid: string[] = [];
    const invalid: string[] = [];

    usernames.forEach(username => {
      const trimmedUsername = username.trim();
      if (trimmedUsername.length > 0) {
        valid.push(trimmedUsername);
      } else {
        invalid.push(trimmedUsername);
      }
    });

    return { valid, invalid };
  },

  // Format notification data for API
  formatNotificationData: (data: BulkSmsNotificationData): any => {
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
