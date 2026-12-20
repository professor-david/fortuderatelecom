import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface GmailNotificationData {
  title: string;
  message: string;
  user_type: string;
  selected_users?: string[];
  custom_emails?: string[];
}

export interface GmailNotificationResponse {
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

export const gmailNotificationService = {
  // Send Gmail notification
  sendGmailNotification: async (userToken: string, notificationData: GmailNotificationData): Promise<GmailNotificationResponse> => {
    try {
      console.log('📧 [GmailNotification] Sending Gmail notification...');
      console.log('📝 [GmailNotification] Notification data:', notificationData);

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
        user_username: notificationData.user_type === 'custom' && notificationData.custom_emails ? 
                      notificationData.custom_emails.join(',') : undefined
      };

      console.log('📤 [GmailNotification] API data:', apiData);

      const response = await apiClient.post(`/gmail/sendmessage/${userToken}/adex/secure`, apiData);

      console.log('✅ [GmailNotification] Gmail notification response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else if (response.data && response.data.status === 403) {
        throw new Error(response.data.message || 'Not authorized to send notifications');
      } else {
        throw new Error(response.data?.message || 'Failed to send Gmail notification');
      }
    } catch (error: any) {
      console.error('❌ [GmailNotification] Error sending Gmail notification:', error);
      throw new Error(error.response?.data?.message || 'Failed to send Gmail notification');
    }
  },

  // Get users by type
  getUsersByType: async (userToken: string, userType: string): Promise<UserListResponse> => {
    try {
      console.log('👥 [GmailNotification] Fetching users by type:', userType);

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/admin/users/by/type/${userToken}/secure`, {
        params: { user_type: userType }
      });

      console.log('✅ [GmailNotification] Users response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch users');
      }
    } catch (error: any) {
      console.error('❌ [GmailNotification] Error fetching users:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  // Get all users for selection
  getAllUsers: async (userToken: string): Promise<UserListResponse> => {
    try {
      console.log('👥 [GmailNotification] Fetching all users...');

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/admin/all/users/${userToken}/secure`);

      console.log('✅ [GmailNotification] All users response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch all users');
      }
    } catch (error: any) {
      console.error('❌ [GmailNotification] Error fetching all users:', error);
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
  formatNotificationData: (data: GmailNotificationData): any => {
    const formattedData: any = {
      title: data.title,
      message: data.message,
      user_type: data.user_type,
    };

    if (data.user_type === 'custom' && data.custom_emails) {
      formattedData.custom_emails = data.custom_emails;
    } else if (data.selected_users && data.selected_users.length > 0) {
      formattedData.selected_users = data.selected_users;
    }

    return formattedData;
  },
};
