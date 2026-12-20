import { apiClient } from '../api-config';

// Types for data plans
export interface DataPlan {
  plan_name: string;
  plan_id: string;
  amount: string;
  plan_type: string;
  plan_day: string;
  network: string;
}

export interface DataPlansResponse {
  status: string;
  plan: DataPlan[];
}

export interface Network {
  plan_id: string;
  network: string;
  network_vtu: string | number;
  network_share: string | number;
  network_sme: string | number;
  network_cg: string | number;
  network_g: string | number;
  network_data?: string | number;
  recharge_card?: string | number;
  cash?: string | number;
  data_card?: string | number;
}

export interface NetworkResponse {
  status: string;
  network: Network[];
}

// Data fetch service
const dataFetchApi = {
  // Get available networks
  getNetworks: async (): Promise<NetworkResponse> => {
    console.log('🌐 [DataFetch] Getting networks...');
    console.log('📍 [DataFetch] Request URL: /website/app/network');
    console.log('📋 [DataFetch] Request headers:', {
      'Content-Type': 'application/json'
    });

    try {
      const response = await apiClient.get('/website/app/network', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [DataFetch] Networks response status:', response.status);
      console.log('📦 [DataFetch] Networks response data:', response.data);
      console.log('🔢 [DataFetch] Number of networks found:', response.data.network?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [DataFetch] Networks fetch error:', error);
      throw error;
    }
  },

  // Get data plans for a specific user with token
  getDataPlans: async (userToken: string): Promise<DataPlansResponse> => {
    console.log('📱 [DataFetch] Getting data plans...');
    console.log('📍 [DataFetch] Request URL: /website/app/' + userToken + '/dataplan');
    console.log('🔑 [DataFetch] Using token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');

    try {
      const response = await apiClient.get(`/website/app/${userToken}/dataplan`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [DataFetch] Data plans response status:', response.status);
      console.log('📦 [DataFetch] Data plans response data:', response.data);
      console.log('🔢 [DataFetch] Number of data plans found:', response.data.plan?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [DataFetch] Data plans fetch error:', error);
      throw error;
    }
  },

  // Helper function to get network name by plan_id
  getNetworkName: (networks: Network[], planId: string): string => {
    const network = networks.find(n => n.plan_id === planId);
    return network?.network || 'Unknown Network';
  },

  // Helper function to get data plan name by plan_id
  getDataPlanName: (dataPlans: DataPlan[], planId: string): string => {
    const plan = dataPlans.find(p => p.plan_id === planId);
    return plan?.plan_name || 'Unknown Plan';
  },

  // Helper function to get data plan details by plan_id
  getDataPlanDetails: (dataPlans: DataPlan[], planId: string): DataPlan | null => {
    return dataPlans.find(p => p.plan_id === planId) || null;
  },

  // Filter data plans by network
  filterPlansByNetwork: (dataPlans: DataPlan[], networkName: string): DataPlan[] => {
    return dataPlans.filter(plan => plan.network === networkName);
  },

  // Format amount for display
  formatAmount: (amount: string): string => {
    // Remove any existing formatting and reformat
    const numericAmount = parseFloat(amount.replace(/[^\d.]/g, ''));
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(numericAmount);
  }
};

export default dataFetchApi; 