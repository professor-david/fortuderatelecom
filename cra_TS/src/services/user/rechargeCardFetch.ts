import { apiClient } from '../api-config';

// Types for recharge card plans
export interface RechargeCardPlan {
  name: string;  // Backend returns 'name' not 'plan_name'
  plan_id: string;
  amount: string;
  plan_type?: string;  // Optional, not always returned
  network?: string;    // Optional, not always returned
}

export interface RechargeCardPlansResponse {
  status: string;
  plan: RechargeCardPlan[];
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

// Recharge card fetch service
const rechargeCardFetchApi = {
  // Get available networks (reuse from dataFetch)
  getNetworks: async (): Promise<NetworkResponse> => {
    console.log('🌐 [RechargeCardFetch] Getting networks...');
    console.log('📍 [RechargeCardFetch] Request URL: /website/app/network');

    try {
      const response = await apiClient.get('/website/app/network', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [RechargeCardFetch] Networks response status:', response.status);
      console.log('📦 [RechargeCardFetch] Networks response data:', response.data);
      console.log('🔢 [RechargeCardFetch] Number of networks found:', response.data.network?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [RechargeCardFetch] Networks fetch error:', error);
      throw error;
    }
  },

  // Get recharge card plans for a specific user with token and network
  // Note: network should be the network plan_id, not the network name
  getRechargeCardPlans: async (userToken: string, networkPlanId: string): Promise<RechargeCardPlansResponse> => {
    console.log('💳 [RechargeCardFetch] Getting recharge card plans...');
    console.log('📍 [RechargeCardFetch] Request URL: /get/recharge_card_plans/' + userToken + '/adex');
    console.log('🔑 [RechargeCardFetch] Using token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');
    console.log('🌐 [RechargeCardFetch] Network plan_id:', networkPlanId);

    try {
      const response = await apiClient.post(`/get/recharge_card_plans/${userToken}/adex`, {
        network: networkPlanId
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [RechargeCardFetch] Recharge card plans response status:', response.status);
      console.log('📦 [RechargeCardFetch] Recharge card plans response data:', response.data);
      console.log('🔢 [RechargeCardFetch] Number of recharge card plans found:', response.data.plan?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [RechargeCardFetch] Recharge card plans fetch error:', error);
      throw error;
    }
  },

  // Helper function to get network name by plan_id
  getNetworkName: (networks: Network[], planId: string): string => {
    const network = networks.find(n => n.plan_id === planId);
    return network?.network || 'Unknown Network';
  },

  // Helper function to get recharge card plan name by plan_id
  getRechargeCardPlanName: (rechargeCardPlans: RechargeCardPlan[], planId: string): string => {
    const plan = rechargeCardPlans.find(p => p.plan_id === planId);
    return plan?.name || 'Unknown Plan';
  },

  // Helper function to get recharge card plan details by plan_id
  getRechargeCardPlanDetails: (rechargeCardPlans: RechargeCardPlan[], planId: string): RechargeCardPlan | null => {
    return rechargeCardPlans.find(p => p.plan_id === planId) || null;
  },

  // Filter recharge card plans by network
  filterPlansByNetwork: (rechargeCardPlans: RechargeCardPlan[], networkName: string): RechargeCardPlan[] => {
    return rechargeCardPlans.filter(plan => plan.network === networkName);
  },

  // Filter recharge card plans by plan type
  filterPlansByType: (rechargeCardPlans: RechargeCardPlan[], planType: string): RechargeCardPlan[] => {
    return rechargeCardPlans.filter(plan => 
      plan.plan_type && plan.plan_type.toUpperCase() === planType.toUpperCase()
    );
  },

  // Get available plan types for selected network
  getAvailablePlanTypes: (rechargeCardPlans: RechargeCardPlan[], networkName: string): string[] => {
    const networkPlans = rechargeCardPlans.filter(plan => plan.network === networkName);
    const planTypes = Array.from(new Set(networkPlans.map(plan => plan.plan_type).filter((type): type is string => !!type)));
    return planTypes.filter(type => type.trim() !== '');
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

export default rechargeCardFetchApi;

