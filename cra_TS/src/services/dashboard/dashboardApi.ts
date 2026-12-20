import { apiClient } from '../api-config';

// Types for dashboard data
export interface UserDashboardData {
  walletBalance: number;
  earnings: number;
  todayTransactions: number;
  dataPurchasedToday: number;
  dataPurchasedTodayGB: string;
}

export interface TransactionCalculatorResponse {
  status: string;
  data?: {
    total_data_amount?: number;
    total_airtime_amount?: number;
    total_cable_amount?: number;
    total_bill_amount?: number;
    total_transactions?: number;
  };
}

export interface UserStockResponse {
  status: string;
  stock?: {
    bal: string;
    refbal: string;
  };
}

export interface DataPurchasedResponse {
  status: string;
  data_purchased?: string;
}

const dashboardApi = {
  // Get user wallet balance
  getUserBalance: async (userToken: string): Promise<UserStockResponse> => {
    const response = await apiClient.get(`/user/stock/wallet/${userToken}/secure/adex`);
    return response.data;
  },

  // Get user transaction data for today
  getUserTransactions: async (userToken: string): Promise<TransactionCalculatorResponse> => {
    const response = await apiClient.post(`/user/calculator/${userToken}/adex/secure`, {
      status: 'TODAY'
    });
    return response.data;
  },



  // Get total data purchased today in GB/TB format
  getDataPurchasedToday: async (userToken: string): Promise<DataPurchasedResponse> => {
    const response = await apiClient.get(`/total/data/purchase/${userToken}/secure`);
    return response.data;
  },

  // Format dashboard data
  formatDashboardData: (
    balanceData: UserStockResponse,
    todayData: TransactionCalculatorResponse,
    dataPurchasedData?: DataPurchasedResponse
  ): UserDashboardData => {
    // Parse wallet balance (remove commas and convert to number)
    const walletBalance = balanceData.stock?.bal 
      ? parseFloat(balanceData.stock.bal.replace(/,/g, '')) 
      : 0;

    // Calculate today's data purchases
    const dataPurchasedToday = todayData.data?.total_data_amount || 0;

    // Calculate earnings based on today's data (simplified for now)
    const earnings = todayData.data?.total_data_amount
      ? (todayData.data.total_data_amount +
         (todayData.data.total_airtime_amount || 0) +
         (todayData.data.total_cable_amount || 0) +
         (todayData.data.total_bill_amount || 0)) * 0.02 // Assuming 2% commission
      : 0;

    // Today's transaction count
    const todayTransactions = todayData.data?.total_transactions || 0;

    // Get data purchased in GB/TB format
    const dataPurchasedTodayGB = dataPurchasedData?.data_purchased || '0GB';

    return {
      walletBalance,
      earnings,
      todayTransactions,
      dataPurchasedToday,
      dataPurchasedTodayGB,
    };
  },
};

export default dashboardApi;
