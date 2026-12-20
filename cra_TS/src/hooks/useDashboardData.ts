import { useState, useEffect } from 'react';
import { useAuthContext } from '../auth/useAuthContext';
import dashboardApi, { UserDashboardData } from '../services/dashboard/dashboardApi';

interface UseDashboardDataReturn {
  dashboardData: UserDashboardData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useDashboardData = (): UseDashboardDataReturn => {
  const { user } = useAuthContext();
  const [dashboardData, setDashboardData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    // Get the accessToken from localStorage (this is the adex_key)
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken || !user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch data purchased first (this is working)
      let dataPurchasedResponse;
      try {
        dataPurchasedResponse = await dashboardApi.getDataPurchasedToday(accessToken);
      } catch (err) {
        console.error('❌ [Dashboard] Failed to fetch data purchased:', err);
        dataPurchasedResponse = { status: 'fail', data_purchased: '0GB' };
      }

      // Try to fetch other data, but don't fail if they error
      let balanceResponse, todayResponse;

      try {
        balanceResponse = await dashboardApi.getUserBalance(accessToken);
      } catch (err) {
        console.error('❌ [Dashboard] Failed to fetch balance:', err);
        balanceResponse = { status: 'fail', stock: { bal: '0', refbal: '0' } };
      }

      try {
        todayResponse = await dashboardApi.getUserTransactions(accessToken);
      } catch (err) {
        console.error('❌ [Dashboard] Failed to fetch today transactions:', err);
        todayResponse = { status: 'fail', data: { total_data_amount: 0, total_transactions: 0 } };
      }

      // Format the data
      const formattedData = dashboardApi.formatDashboardData(
        balanceResponse,
        todayResponse,
        dataPurchasedResponse
      );

      setDashboardData(formattedData);
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to fetch dashboard data');

      // Set default data on error
      setDashboardData({
        walletBalance: 0,
        earnings: 0,
        todayTransactions: 0,
        dataPurchasedToday: 0,
        dataPurchasedTodayGB: '0GB',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const refetch = () => {
    fetchDashboardData();
  };

  return {
    dashboardData,
    loading,
    error,
    refetch,
  };
};
