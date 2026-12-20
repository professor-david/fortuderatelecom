import { apiClient } from '../api-config';

// Types for notifications (we'll adjust based on actual API response)
export interface UserNotification {
  id: string | number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isUnRead: boolean;
  createdAt: string;
  avatar?: string;
  category?: string;
}

export interface NotificationResponse {
  status: string;
  message: string;
  notifications: UserNotification[];
  total?: number;
  unread_count?: number;
}

const notificationApi = {
  // Get user notifications
  getUserNotifications: async (userToken: string): Promise<NotificationResponse> => {
    try {
      console.log('📬 [Notifications] Fetching user notifications...');
      console.log('🔑 [Notifications] User token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');

      const response = await apiClient.get(`/system/notification/user/${userToken}/request/user`);

      console.log('✅ [Notifications] Response status:', response.status);
      console.log('📦 [Notifications] Response data:', response.data);

      if (response.status === 200) {
        return {
          status: 'success',
          message: 'Notifications fetched successfully',
          notifications: notificationApi.formatNotifications(response.data),
          total: response.data?.total || 0,
          unread_count: response.data?.unread_count || 0
        };
      } else {
        throw new Error(`API returned status ${response.status}`);
      }
    } catch (error: any) {
      console.error('❌ [Notifications] Error fetching notifications:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch notifications');
    }
  },

  // Clear all user notifications
  clearAllNotifications: async (userToken: string): Promise<{ status: string; message: string }> => {
    try {
      console.log('🗑️ [Notifications] Clearing all notifications...');
      console.log('🔑 [Notifications] User token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');

      const response = await apiClient.get(`/clear/notification/clear/all/${userToken}/by/user`);

      console.log('✅ [Notifications] Clear response status:', response.status);
      console.log('📦 [Notifications] Clear response data:', response.data);

      if (response.status === 200) {
        return {
          status: 'success',
          message: 'All notifications cleared successfully'
        };
      } else {
        throw new Error(`API returned status ${response.status}`);
      }
    } catch (error: any) {
      console.error('❌ [Notifications] Error clearing notifications:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to clear notifications');
    }
  },

  // Format notifications from backend response
  formatNotifications: (data: any): UserNotification[] => {
    console.log('🔄 [Notifications] Formatting backend response:', data);

    // Handle different possible response structures
    let notificationsArray: any[] = [];

    if (Array.isArray(data)) {
      notificationsArray = data;
    } else if (data?.notif && Array.isArray(data.notif)) {
      // Backend returns 'notif' array
      notificationsArray = data.notif;
    } else if (data?.notifications && Array.isArray(data.notifications)) {
      notificationsArray = data.notifications;
    } else if (data?.data && Array.isArray(data.data)) {
      notificationsArray = data.data;
    } else {
      console.log('⚠️ [Notifications] Unexpected data structure, returning empty array');
      console.log('🔍 [Notifications] Available keys:', Object.keys(data || {}));
      return [];
    }

    console.log('📊 [Notifications] Found notifications array:', notificationsArray);
    console.log('🔢 [Notifications] Number of notifications:', notificationsArray.length);

    return notificationsArray.map((notification: any) => ({
      id: notification.id || Math.random().toString(),
      title: `Notification from ${notification.username || 'System'}`,
      message: notification.message || '',
      type: notificationApi.getNotificationType(notification.status || 'info'),
      isUnRead: notification.status === "0" || notification.adex === "0", // "0" = unread, "1" = read
      createdAt: notification.date || new Date().toISOString(),
      avatar: notification.profile_image || null,
      category: 'general'
    }));
  },

  // Get notification type based on status or content
  getNotificationType: (status: any): 'info' | 'success' | 'warning' | 'error' => {
    // If status is a number (0 or 1), default to info
    if (typeof status === 'number') {
      return 'info';
    }

    // If status is a string, check content
    const lowerType = String(status).toLowerCase();
    if (['success', 'completed', 'approved', 'successful'].includes(lowerType)) return 'success';
    if (['warning', 'pending', 'review', 'low'].includes(lowerType)) return 'warning';
    if (['error', 'failed', 'rejected', 'cancelled'].includes(lowerType)) return 'error';
    return 'info';
  },

  // Format time for display
  formatTime: (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

      if (diffInMinutes < 1) return 'Just now';
      if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
      if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d ago`;
      return date.toLocaleDateString();
    } catch (error) {
      return 'Unknown';
    }
  }
};

export default notificationApi;
