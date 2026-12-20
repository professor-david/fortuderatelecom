import { useState, useEffect } from 'react';
import recentActivityApi, { RecentActivityItem } from '../services/dashboard/recentActivity';

interface UseRecentActivityReturn {
  recentActivity: RecentActivityItem[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useRecentActivity = (): UseRecentActivityReturn => {
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecentActivity = async () => {
    // Get the accessToken from localStorage (this is the adex_key)
    const accessToken = localStorage.getItem('accessToken');
    
    if (!accessToken) {
      setLoading(false);
      setError('No access token found');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await recentActivityApi.getRecentActivity(accessToken);
      
      if (response.status === 'success') {
        setRecentActivity(response.data);
      } else {
        setError('Failed to fetch recent activity');
        setRecentActivity([]);
      }
    } catch (err: any) {
      console.error('Error fetching recent activity:', err);
      setError(err.message || 'Failed to fetch recent activity');
      setRecentActivity([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentActivity();
  }, []);

  return {
    recentActivity,
    loading,
    error,
    refetch: fetchRecentActivity
  };
};
