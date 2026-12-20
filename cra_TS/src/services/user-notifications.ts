import { apiClient } from './api-config';

// ----------------------------------------------------------------------

export interface UserNotification {
  id: number;
  username: string;
  message: string;
  date: string;
  status: string;
  profile_image?: string;
}

export interface UserNotificationsResponse {
  status: string;
  notif: UserNotification[];
  message?: string;
}

// ----------------------------------------------------------------------

export const userNotificationsService = {
  // Get user notifications
  getUserNotifications: async (userToken: string): Promise<UserNotification[]> => {
    try {
      console.log('📋 [UserNotifications] Fetching user notifications...');

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/system/notification/user/${userToken}/request/user`);
      
      console.log('✅ [UserNotifications] User notifications response:', response.data);
      
      if (response.data?.status === 'success' && response.data?.notif) {
        return response.data.notif;
      } else {
        throw new Error(response.data?.message || 'No notifications available');
      }
    } catch (error: any) {
      console.error('❌ [UserNotifications] Error fetching user notifications:', error);
      throw new Error(error.response?.data?.message || 'No notifications available');
    }
  },

  // Mark single notification as read
  markSingleAsRead: async (userToken: string, notificationId: number): Promise<string> => {
    try {
      console.log('✅ [UserNotifications] Marking single notification as read...');
      console.log('✅ [UserNotifications] User token:', userToken);
      console.log('✅ [UserNotifications] Notification ID:', notificationId);

      if (!userToken) {
        throw new Error('No access token found');
      }

      const url = `/mark/notification/read/single/${userToken}/${notificationId}/by/user`;
      console.log('✅ [UserNotifications] Making API call to:', url);
      
      const response = await apiClient.get(url);
      
      console.log('✅ [UserNotifications] Mark single as read response:', response.data);
      
      if (response.data?.status === 'success') {
        return response.data.message || 'Notification marked as read';
      } else {
        throw new Error(response.data?.message || 'Failed to mark notification as read');
      }
    } catch (error: any) {
      console.error('❌ [UserNotifications] Error marking single notification as read:', error);
      console.error('❌ [UserNotifications] Error details:', error.response?.data);
      throw new Error(error.response?.data?.message || 'Failed to mark notification as read');
    }
  },

  // Mark all notifications as read
  markAllAsRead: async (userToken: string): Promise<string> => {
    try {
      console.log('✅ [UserNotifications] Marking all notifications as read...');

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/mark/notification/read/all/${userToken}/by/user`);
      
      console.log('✅ [UserNotifications] Mark as read response:', response.data);
      
      if (response.data?.status === 'success') {
        return response.data.message || 'All notifications marked as read';
      } else {
        throw new Error(response.data?.message || 'Failed to mark notifications as read');
      }
    } catch (error: any) {
      console.error('❌ [UserNotifications] Error marking notifications as read:', error);
      throw new Error(error.response?.data?.message || 'Failed to mark notifications as read');
    }
  },

  // Clear all user notifications
  clearAllNotifications: async (userToken: string): Promise<string> => {
    try {
      console.log('🗑️ [UserNotifications] Clearing all notifications...');

      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/clear/notification/clear/all/${userToken}/by/user`);
      
      console.log('✅ [UserNotifications] Clear notifications response:', response.data);
      
      if (response.data?.status === 'success') {
        return response.data.message || 'All notifications cleared successfully';
      } else {
        throw new Error(response.data?.message || 'Failed to clear notifications');
      }
    } catch (error: any) {
      console.error('❌ [UserNotifications] Error clearing notifications:', error);
      throw new Error(error.response?.data?.message || 'Failed to clear notifications');
    }
  },

  // Format date
  formatDate: (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  },

  // Get notification type
  getNotificationType: (message: string): string => {
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('credited') || lowerMessage.includes('credit')) {
      return 'Credit';
    } else if (lowerMessage.includes('debited') || lowerMessage.includes('debit')) {
      return 'Debit';
    } else if (lowerMessage.includes('transfer')) {
      return 'Transfer';
    } else if (lowerMessage.includes('admin')) {
      return 'Admin';
    } else {
      return 'System';
    }
  },

  // Get notification icon
  getNotificationIcon: (message: string): string => {
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('credited') || lowerMessage.includes('credit')) {
      return 'eva:trending-up-fill';
    } else if (lowerMessage.includes('debited') || lowerMessage.includes('debit')) {
      return 'eva:trending-down-fill';
    } else if (lowerMessage.includes('transfer')) {
      return 'eva:swap-fill';
    } else if (lowerMessage.includes('admin')) {
      return 'eva:person-fill';
    } else {
      return 'eva:bell-fill';
    }
  },

  // Get notification color
  getNotificationColor: (message: string): string => {
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('credited') || lowerMessage.includes('credit')) {
      return '#388e3c'; // Green
    } else if (lowerMessage.includes('debited') || lowerMessage.includes('debit')) {
      return '#d32f2f'; // Red
    } else if (lowerMessage.includes('transfer')) {
      return '#1976d2'; // Blue
    } else if (lowerMessage.includes('admin')) {
      return '#7b1fa2'; // Purple
    } else {
      return '#757575'; // Grey
    }
  },
};
