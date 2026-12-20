import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface AnalyticsData {
  // User Statistics
  wallet_balance: number;
  ref_balance: number;
  all_user: number;
  smart_total: number;
  awuf_total: number;
  special_total: number;
  api_total: number;
  agent_total: number;
  customer_total: number;
  admin_total: number;
  active_user: number;
  deactivate_user: number;
  banned_user: number;
  unverified_user: number;
  
  // Network Balances
  mtn_cg_bal: number;
  mtn_g_bal: number;
  mtn_sme_bal: number;
  airtel_cg_bal: number;
  airtel_g_bal: number;
  airtel_sme_bal: number;
  glo_cg_bal: number;
  glo_g_bal: number;
  glo_sme_bal: number;
  mobile_cg_bal: number;
  mobile_g_bal: number;
  mobile_sme_bal: number;
  
  // Transaction Statistics
  total_process: number;
  total_data_proccess: number;
  
  // Payment Info
  payment?: {
    name?: string;
    key?: string;
  };
}

// ----------------------------------------------------------------------

export const analyticsService = {
  // Get comprehensive analytics data
  getAnalytics: async (): Promise<AnalyticsData> => {
    try {
      console.log('🔍 [Analytics] Fetching analytics data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/system/all/user/adex/admin/safe/url/${userToken}/secure`);
      
      console.log('✅ [Analytics] Analytics data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to fetch analytics data');
      }
      
      return response.data.user;
    } catch (error: any) {
      console.error('❌ [Analytics] Error fetching analytics data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch analytics data');
    }
  },

  // Format currency values
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  },

  // Format numbers with commas
  formatNumber: (num: number): string => {
    return num.toLocaleString();
  },

  // Auto Success All Transactions
  autoSuccessAll: async (): Promise<string> => {
    try {
      console.log('🔄 [Analytics] Auto success all transactions...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/success/adex/success`, {
        headers: {
          'Authorization': `Bearer ${userToken}`,
        }
      });
      
      console.log('✅ [Analytics] Auto success response:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [Analytics] Error in auto success:', error);
      throw new Error(error.response?.data?.message || 'Failed to auto success transactions');
    }
  },

  // Auto Refund All Transactions
  autoRefundAll: async (): Promise<string> => {
    try {
      console.log('🔄 [Analytics] Auto refund all transactions...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/refund/adex/refund`, {
        headers: {
          'Authorization': `Bearer ${userToken}`,
        }
      });
      
      console.log('✅ [Analytics] Auto refund response:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [Analytics] Error in auto refund:', error);
      throw new Error(error.response?.data?.message || 'Failed to auto refund transactions');
    }
  }
};
