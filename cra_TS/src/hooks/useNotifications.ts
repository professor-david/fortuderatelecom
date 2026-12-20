import { useState, useEffect, useCallback } from 'react';
import notificationApi, { UserNotification } from '../services/user/notifications';
import { useAuthContext } from '../auth/useAuthContext';

interface UseNotificationsReturn {
  notifications: UserNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refreshNotifications: () => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearAllNotifications: () => Promise<void>;
}

export const useNotifications = (): UseNotificationsReturn => {
  const { user } = useAuthContext();
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get access token (same as other services)
  const getAccessToken = useCallback(() => localStorage.getItem('accessToken'), []);

  // Get user ID from auth context
  const userId = user?.id || user?.user_id || user?.username;

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    const token = getAccessToken();
    if (!token || !userId) {
      console.log('⚠️ [useNotifications] No token or user ID available');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      console.log('🔄 [useNotifications] Fetching notifications for user:', userId);
      console.log('🔑 [useNotifications] Using token:', token ? `${token.substring(0, 10)}...` : 'undefined');

      const response = await notificationApi.getUserNotifications(token);
      
      setNotifications(response.notifications);
      setUnreadCount(response.notifications.filter(n => n.isUnRead).length);
      
      console.log('✅ [useNotifications] Notifications loaded:', {
        total: response.notifications.length,
        unread: response.notifications.filter(n => n.isUnRead).length
      });
      
    } catch (err: any) {
      console.error('❌ [useNotifications] Error:', err);
      setError(err.message);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, [userId, getAccessToken]);

  // Refresh notifications
  const refreshNotifications = useCallback(async () => {
    await fetchNotifications();
    return undefined;
  }, [fetchNotifications]);

  // Mark all notifications as read (local state only)
  const markAllAsRead = useCallback(async () => {
    setNotifications(prev => 
      prev.map(notification => ({
        ...notification,
        isUnRead: false
      }))
    );
    setUnreadCount(0);
    return undefined;
  }, [setNotifications, setUnreadCount]);

  // Clear all notifications
  const clearAllNotifications = useCallback(async () => {
    const token = getAccessToken();
    if (!token || !userId) {
      console.log('⚠️ [useNotifications] Cannot clear notifications: No token or user ID');
      return;
    }

    try {
      setLoading(true);

      console.log('🗑️ [useNotifications] Clearing all notifications...');

      await notificationApi.clearAllNotifications(token);
      
      // Clear local state
      setNotifications([]);
      setUnreadCount(0);
      
      console.log('✅ [useNotifications] All notifications cleared');
      
    } catch (err: any) {
      console.error('❌ [useNotifications] Error clearing notifications:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getAccessToken, userId, setNotifications, setUnreadCount, setError, setLoading]);

  // Fetch notifications on mount and when user changes
  useEffect(() => {
    if (userId) {
      fetchNotifications();
    }
  }, [fetchNotifications, userId]);

  // Auto-refresh notifications every 2 minutes
  useEffect(() => {
    if (!userId) return undefined;

    const interval = setInterval(() => {
      console.log('🔄 [useNotifications] Auto-refreshing notifications...');
      fetchNotifications();
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, [fetchNotifications, userId]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    markAllAsRead,
    clearAllNotifications
  };
};
