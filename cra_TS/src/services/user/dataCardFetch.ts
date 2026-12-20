import { apiClient } from '../api-config';

// Types for data card plans
export interface DataCardPlan {
  plan_name: string;
  plan_id: string;
  amount: string;
  plan_type: string;
  plan_day: string;
  network: string;
  load_pin: string;
  check_balance: string;
}

export interface DataCardPlansResponse {
  status: string;
  plan: DataCardPlan[];
}

export interface Network {
  plan_id: string;
  network: string;
  network_vtu: string;
  network_share: string;
  network_sme: string;
  network_cg: string;
  network_g: string;
  network_data: string;
  recharge_card: string;
}

export interface NetworkResponse {
  status: string;
  network: Network[];
}

// Data card fetch service
const dataCardFetchApi = {
  // Get available networks (reuse from dataFetch)
  getNetworks: async (): Promise<NetworkResponse> => {
    console.log('🌐 [DataCardFetch] Getting networks...');
    console.log('📍 [DataCardFetch] Request URL: /website/app/network');
    console.log('📋 [DataCardFetch] Request headers:', {
      'Content-Type': 'application/json'
    });

    try {
      const response = await apiClient.get('/website/app/network', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [DataCardFetch] Networks response status:', response.status);
      console.log('📦 [DataCardFetch] Networks response data:', response.data);
      console.log('🔢 [DataCardFetch] Number of networks found:', response.data.network?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [DataCardFetch] Networks fetch error:', error);
      throw error;
    }
  },

  // Get data card plans for a specific user with token
  getDataCardPlans: async (userToken: string): Promise<DataCardPlansResponse> => {
    console.log('💳 [DataCardFetch] Getting data card plans...');
    console.log('📍 [DataCardFetch] Request URL: /website/app/' + userToken + '/data_card_pan');
    console.log('🔑 [DataCardFetch] Using token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');

    try {
      const response = await apiClient.get(`/website/app/${userToken}/data_card_pan`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [DataCardFetch] Data card plans response status:', response.status);
      console.log('📦 [DataCardFetch] Data card plans response data:', response.data);
      console.log('🔢 [DataCardFetch] Number of data card plans found:', response.data.plan?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [DataCardFetch] Data card plans fetch error:', error);
      throw error;
    }
  },

  // Helper function to get network name by plan_id
  getNetworkName: (networks: Network[], planId: string): string => {
    const network = networks.find(n => n.plan_id === planId);
    return network?.network || 'Unknown Network';
  },

  // Helper function to get data card plan name by plan_id
  getDataCardPlanName: (dataCardPlans: DataCardPlan[], planId: string): string => {
    const plan = dataCardPlans.find(p => p.plan_id === planId);
    return plan?.plan_name || 'Unknown Plan';
  },

  // Helper function to get data card plan details by plan_id
  getDataCardPlanDetails: (dataCardPlans: DataCardPlan[], planId: string): DataCardPlan | null => {
    return dataCardPlans.find(p => p.plan_id === planId) || null;
  },

  // Filter data card plans by network
  filterPlansByNetwork: (dataCardPlans: DataCardPlan[], networkName: string): DataCardPlan[] => {
    return dataCardPlans.filter(plan => plan.network === networkName);
  },

  // Filter data card plans by plan type
  filterPlansByType: (dataCardPlans: DataCardPlan[], planType: string): DataCardPlan[] => {
    return dataCardPlans.filter(plan => 
      plan.plan_type && plan.plan_type.toUpperCase() === planType.toUpperCase()
    );
  },

  // Get available plan types for selected network
  getAvailablePlanTypes: (dataCardPlans: DataCardPlan[], networkName: string): string[] => {
    const networkPlans = dataCardPlans.filter(plan => plan.network === networkName);
    const planTypes = Array.from(new Set(networkPlans.map(plan => plan.plan_type)));
    return planTypes.filter(type => type && type.trim() !== '');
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

export default dataCardFetchApi;
