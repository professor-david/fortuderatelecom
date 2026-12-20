import { useState, useEffect, useCallback } from 'react';
import { useAuthContext } from '../auth/useAuthContext';
import dashboardApi, { UserDashboardData } from '../services/dashboard/dashboardApi';
import recentActivityApi, { RecentActivityItem } from '../services/dashboard/recentActivity';

// Cache interface
interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresIn: number; // milliseconds
}

// Cache storage
const cache = new Map<string, CacheItem<any>>();

// Cache utilities
const getCacheKey = (key: string, token: string) => `${key}_${token.substring(0, 10)}`;

const setCache = <T>(key: string, data: T, expiresIn: number = 60000) => {
  cache.set(key, {
    data,
    timestamp: Date.now(),
    expiresIn
  });
};

const getCache = <T>(key: string): T | null => {
  const item = cache.get(key);
  if (!item) return null;
  
  if (Date.now() - item.timestamp > item.expiresIn) {
    cache.delete(key);
    return null;
  }
  
  return item.data;
};

// Loading states interface
interface LoadingStates {
  critical: boolean;    // Wallet balance, essential data
  secondary: boolean;   // Recent activity, charts
  background: boolean;  // Background refresh
}

interface OptimizedDashboardReturn {
  // Data
  dashboardData: UserDashboardData | null;
  recentActivity: RecentActivityItem[];
  
  // Loading states
  loading: LoadingStates;
  
  // Error states
  error: string | null;
  
  // Actions
  refetch: () => void;
  refetchBackground: () => void;
}

export const useOptimizedDashboard = (): OptimizedDashboardReturn => {
  const { user } = useAuthContext();
  
  // State management
  const [dashboardData, setDashboardData] = useState<UserDashboardData | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>([]);
  const [loading, setLoading] = useState<LoadingStates>({
    critical: true,
    secondary: true,
    background: false
  });
  const [error, setError] = useState<string | null>(null);

  // Get access token
  const getAccessToken = useCallback(() => localStorage.getItem('accessToken'), []);

  // Load critical data first (wallet balance, basic info)
  const loadCriticalData = useCallback(async (token: string) => {
   // console.log('🚀 [OptimizedDashboard] Loading critical data...');
    
    try {
      const cacheKey = getCacheKey('critical_data', token);
      const cachedData = getCache<UserDashboardData>(cacheKey);
      
      if (cachedData) {
      //  console.log('⚡ [OptimizedDashboard] Using cached critical data');
        setDashboardData(cachedData);
        setLoading(prev => ({ ...prev, critical: false }));
        return cachedData;
      }

      // Fetch only essential data
      const [balanceResponse, dataPurchasedResponse] = await Promise.allSettled([
        dashboardApi.getUserBalance(token),
        dashboardApi.getDataPurchasedToday(token),
      ]);

      const balanceData = balanceResponse.status === 'fulfilled' ? balanceResponse.value : 
        { status: 'fail', stock: { bal: '0', refbal: '0' } };
      
      const dataPurchasedData = dataPurchasedResponse.status === 'fulfilled' ? dataPurchasedResponse.value :
        { status: 'fail', data_purchased: '0GB' };

      // Create minimal dashboard data for immediate display
      const criticalData = dashboardApi.formatDashboardData(
        balanceData,
        { status: 'fail', data: { total_data_amount: 0, total_transactions: 0 } }, // Placeholder
        dataPurchasedData
      );

      setDashboardData(criticalData);
      setCache(cacheKey, criticalData, 30000); // Cache for 30 seconds
      setLoading(prev => ({ ...prev, critical: false }));

     // console.log('✅ [OptimizedDashboard] Critical data loaded');
      return criticalData;
      
    } catch (err: any) {
     // console.error('❌ [OptimizedDashboard] Failed to load critical data:', err);
      setError('Failed to load essential data');
      setLoading(prev => ({ ...prev, critical: false }));
      return null;
    }
  }, []);

  // Load secondary data (recent activity, detailed metrics)
  const loadSecondaryData = useCallback(async (token: string) => {
   // console.log('🔄 [OptimizedDashboard] Loading secondary data...');
    
    try {
      const activityCacheKey = getCacheKey('recent_activity', token);
      const cachedActivity = getCache<RecentActivityItem[]>(activityCacheKey);
      
      if (cachedActivity) {
      //  console.log('⚡ [OptimizedDashboard] Using cached activity data');
        setRecentActivity(cachedActivity);
        setLoading(prev => ({ ...prev, secondary: false }));
        return;
      }

      // Fetch recent activity and detailed metrics
      const [activityResponse, todayResponse] = await Promise.allSettled([
        recentActivityApi.getRecentActivity(token),
        dashboardApi.getUserTransactions(token),
      ]);

      // Handle recent activity
      if (activityResponse.status === 'fulfilled' && activityResponse.value.status === 'success') {
        setRecentActivity(activityResponse.value.data);
        setCache(activityCacheKey, activityResponse.value.data, 120000); // Cache for 2 minutes
      }

      // Update dashboard data with today's transactions if available
      // Use functional update so this callback does not depend on dashboardData
      // (depending on it recreates refetchBackground every fetch → infinite request loop)
      if (todayResponse.status === 'fulfilled') {
        setDashboardData((prev) => {
          if (!prev) {
            return prev;
          }
          return {
            ...prev,
            todayTransactions: todayResponse.value.data?.total_transactions || 0,
            earnings: todayResponse.value.data?.total_data_amount || 0,
          };
        });
      }

      setLoading(prev => ({ ...prev, secondary: false }));
    //  console.log('✅ [OptimizedDashboard] Secondary data loaded');
      
    } catch (err: any) {
    //  console.error('❌ [OptimizedDashboard] Failed to load secondary data:', err);
      setLoading(prev => ({ ...prev, secondary: false }));
    }
  }, []);

  // Background refresh (silent update)
  const refetchBackground = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return;

    setLoading(prev => ({ ...prev, background: true }));
    
    try {
      // Clear cache and fetch fresh data
      const criticalCacheKey = getCacheKey('critical_data', token);
      const activityCacheKey = getCacheKey('recent_activity', token);
      cache.delete(criticalCacheKey);
      cache.delete(activityCacheKey);
      
      await Promise.all([
        loadCriticalData(token),
        loadSecondaryData(token)
      ]);
      
    } finally {
      setLoading(prev => ({ ...prev, background: false }));
    }
  }, [getAccessToken, loadCriticalData, loadSecondaryData]);

  // Full refetch (with loading states)
  const refetch = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return;

    setLoading({ critical: true, secondary: true, background: false });
    setError(null);
    
    await loadCriticalData(token);
    await loadSecondaryData(token);
  }, [getAccessToken, loadCriticalData, loadSecondaryData]);

  // Initial load effect — depend on user id only, not the whole user object
  // (refreshUser replaces user every time and would re-fire this forever)
  useEffect(() => {
    const token = getAccessToken();
    if (!token || !user?.id) {
      setLoading({ critical: false, secondary: false, background: false });
      return;
    }

    // Staggered loading: critical first, then secondary
    const loadData = async () => {
      await loadCriticalData(token);
      // Small delay to let critical data render first
      setTimeout(() => {
        loadSecondaryData(token);
      }, 100);
    };

    loadData();
  }, [user?.id, getAccessToken, loadCriticalData, loadSecondaryData]);

  // Auto-refresh every 5 minutes in background
  useEffect(() => {
    const interval = setInterval(() => {
      refetchBackground();
    }, 300000); // 5 minutes

    return () => clearInterval(interval);
  }, [refetchBackground]);

  return {
    dashboardData,
    recentActivity,
    loading,
    error,
    refetch,
    refetchBackground
  };
};
