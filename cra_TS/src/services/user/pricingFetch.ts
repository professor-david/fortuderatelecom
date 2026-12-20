import { apiClient } from '../api-config';
import { handleAuthError } from '../../auth/utils';

// Types for cable services
export interface CableService {
  cable_name: string;
  plan_name: string;
  plan_price: string;
  plan_id: string;
}

export interface CableServicesResponse {
  status: string;
  plan: CableService[];
}

// Types for data plans (with pricing information)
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

// Types for network plans
export interface NetworkPlan {
  id: number;
  network: string;
  plan_id: string;
}

export interface NetworkPlansResponse {
  status: string;
  network: NetworkPlan[];
}

// Types for cable IDs
export interface CableId {
  plan_id: number;
  cable_name: string;
}

export interface CableIdsResponse {
  status: string;
  plan: CableId[];
}

// Types for exam IDs
export interface ExamId {
  id: number;
  exam_name: string;
  plan_id: string;
}

export interface ExamIdsResponse {
  status: string;
  plan: ExamId[];
}

// Types for disco providers
export interface DiscoProvider {
  plan_id: string;
  disco_name: string;
  id?: string;
  disco_id?: string;
  name?: string;
  status?: number;
}

export interface DiscoProvidersResponse {
  status: string;
  bill: DiscoProvider[];
}

// Combined pricing data
export interface PricingData {
  cable_services: CableService[];
  data_plans: DataPlan[];
  network_plans: NetworkPlan[];
  cable_ids: CableId[];
  exam_ids: ExamId[];
  disco_providers: DiscoProvider[];
}

// Pricing fetch service
const pricingFetchApi = {
  // Get cable services
  getCableServices: async (): Promise<CableServicesResponse> => {
    console.log('📺 [PricingFetch] Getting cable services...');
    console.log('📍 [PricingFetch] Request URL: /website/app/cableplan');

    try {
      const response = await apiClient.get('/website/app/cableplan', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [PricingFetch] Cable services response status:', response.status);
      console.log('📦 [PricingFetch] Cable services response data:', response.data);
      console.log('🔢 [PricingFetch] Number of cable services found:', response.data.plan?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [PricingFetch] Cable services fetch error:', error);
      throw error;
    }
  },

  // Get data plans with pricing information
  getDataPlans: async (): Promise<DataPlansResponse> => {
    console.log('📱 [PricingFetch] Getting data plans with pricing...');

    // Get user token from localStorage
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('User token not found. Please login again.');
    }

    console.log('📍 [PricingFetch] Request URL: /website/app/' + userToken + '/dataplan');
    console.log('🔑 [PricingFetch] Using token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');

    try {
      const response = await apiClient.get(`/website/app/${userToken}/dataplan`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [PricingFetch] Data plans response status:', response.status);
      console.log('📦 [PricingFetch] Data plans response data:', response.data);
      console.log('🔢 [PricingFetch] Number of data plans found:', response.data.plan?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [PricingFetch] Data plans fetch error:', error);
      throw error;
    }
  },

  // Get network plans
  getNetworkPlans: async (): Promise<NetworkPlansResponse> => {
    console.log('🌐 [PricingFetch] Getting network plans...');
    console.log('📍 [PricingFetch] Request URL: /website/app/network');

    try {
      const response = await apiClient.get('/website/app/network', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [PricingFetch] Network plans response status:', response.status);
      console.log('📦 [PricingFetch] Network plans response data:', response.data);
      console.log('🔢 [PricingFetch] Number of network plans found:', response.data.network?.length || 0);

      return response.data;
    } catch (error) {
      console.error('❌ [PricingFetch] Network plans fetch error:', error);
      throw error;
    }
  },

  // Get cable IDs (static mapping)
  getCableIds: async (): Promise<CableIdsResponse> => {
    console.log('📺 [PricingFetch] Getting cable IDs...');

    // Return static cable ID mapping
    const cableIds: CableId[] = [
      { plan_id: 1, cable_name: 'GOTV' },
      { plan_id: 2, cable_name: 'DSTV' },
      { plan_id: 3, cable_name: 'STARTIME' },
    ];

    console.log('✅ [PricingFetch] Cable IDs loaded successfully');
    console.log('🔢 [PricingFetch] Number of cable IDs:', cableIds.length);

    return {
      status: 'success',
      plan: cableIds
    };
  },

  // Get exam IDs
  getExamIds: async (): Promise<ExamIdsResponse> => {
    try {
      console.log('📚 [PricingFetch] Getting exam IDs...');
      console.log('📍 [PricingFetch] Request URL: /website/app/exam');

      const response = await apiClient.get('/website/app/exam', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [PricingFetch] Exam IDs response status:', response.status);
      console.log('📦 [PricingFetch] Exam IDs response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [PricingFetch] Exam IDs fetch error:', error);
      handleAuthError(error, 'PricingFetch.getExamIds');
      throw error;
    }
  },

  // Get disco providers
  getDiscoProviders: async (): Promise<DiscoProvidersResponse> => {
    try {
      console.log('🏢 [PricingFetch] Getting disco providers...');
      console.log('📍 [PricingFetch] Request URL: /website/app/bill/list');

      const response = await apiClient.get('/website/app/bill/list', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [PricingFetch] Disco providers response status:', response.status);
      console.log('📦 [PricingFetch] Disco providers response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [PricingFetch] Disco providers fetch error:', error);
      handleAuthError(error, 'PricingFetch.getDiscoProviders');
      throw error;
    }
  },

  // Get all pricing data
  getAllPricingData: async (): Promise<PricingData> => {
    console.log('💰 [PricingFetch] Getting all pricing data...');

    try {
      const [cableResponse, dataResponse, networkResponse, cableIdsResponse, examIdsResponse, discoResponse] = await Promise.all([
        pricingFetchApi.getCableServices(),
        pricingFetchApi.getDataPlans(),
        pricingFetchApi.getNetworkPlans(),
        pricingFetchApi.getCableIds(),
        pricingFetchApi.getExamIds(),
        pricingFetchApi.getDiscoProviders(),
      ]);

      const pricingData: PricingData = {
        cable_services: cableResponse.plan || [],
        data_plans: dataResponse.plan || [],
        network_plans: networkResponse.network || [],
        cable_ids: cableIdsResponse.plan || [],
        exam_ids: examIdsResponse.plan || [],
        disco_providers: discoResponse.bill || [],
      };

      console.log('✅ [PricingFetch] All pricing data fetched successfully');
      console.log('📊 [PricingFetch] Summary:', {
        cable_services: pricingData.cable_services.length,
        data_plans: pricingData.data_plans.length,
        network_plans: pricingData.network_plans.length,
        cable_ids: pricingData.cable_ids.length,
        exam_ids: pricingData.exam_ids.length,
        disco_providers: pricingData.disco_providers.length,
      });

      return pricingData;
    } catch (error) {
      console.error('❌ [PricingFetch] Failed to fetch all pricing data:', error);
      throw error;
    }
  },

  // Helper functions
  getNetworkColor: (network: string): 'warning' | 'success' | 'error' | 'info' | 'default' => {
    switch (network?.toUpperCase()) {
      case 'MTN':
        return 'warning';
      case 'GLO':
        return 'success';
      case 'AIRTEL':
        return 'error';
      case '9MOBILE':
        return 'info';
      default:
        return 'default';
    }
  },

  getPlanTypeColor: (planType: string): 'primary' | 'secondary' | 'info' | 'default' => {
    switch (planType?.toUpperCase()) {
      case 'SME':
        return 'primary';
      case 'CORPORATE GIFTING':
        return 'secondary';
      case 'DIRECT':
        return 'info';
      default:
        return 'default';
    }
  },

  formatAmount: (amount: string): string => {
    const numericAmount = parseFloat(amount.replace(/[^\d.]/g, ''));
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(numericAmount);
  },

  // Filter functions
  filterDataPlansByNetwork: (dataPlans: DataPlan[], networkName: string): DataPlan[] => {
    return dataPlans.filter(plan => plan.network.toUpperCase() === networkName.toUpperCase());
  },

  filterDataPlansByType: (dataPlans: DataPlan[], planType: string): DataPlan[] => {
    // Filter by plan_type field
    if (planType.toLowerCase() === 'all') {
      return dataPlans;
    }
    return dataPlans.filter(plan => plan.plan_type.toLowerCase() === planType.toLowerCase());
  },

  // Search functions
  searchCableServices: (cableServices: CableService[], searchTerm: string): CableService[] => {
    const term = searchTerm.toLowerCase();
    return cableServices.filter(service =>
      service.cable_name.toLowerCase().includes(term) ||
      service.plan_name.toLowerCase().includes(term) ||
      service.plan_id.toLowerCase().includes(term)
    );
  },

  searchDataPlans: (dataPlans: DataPlan[], searchTerm: string): DataPlan[] => {
    const term = searchTerm.toLowerCase();
    return dataPlans.filter(plan =>
      plan.plan_name.toLowerCase().includes(term) ||
      plan.network.toLowerCase().includes(term) ||
      plan.plan_type.toLowerCase().includes(term) ||
      plan.plan_day.toLowerCase().includes(term) ||
      plan.amount.toLowerCase().includes(term)
    );
  },

  searchNetworkPlans: (networkPlans: NetworkPlan[], searchTerm: string): NetworkPlan[] => {
    const term = searchTerm.toLowerCase();
    return networkPlans.filter(network =>
      network.network.toLowerCase().includes(term) ||
      network.plan_id.toLowerCase().includes(term)
    );
  },

  searchCableIds: (cableIds: CableId[], searchTerm: string): CableId[] => {
    const term = searchTerm.toLowerCase();
    return cableIds.filter(cable =>
      cable.cable_name.toLowerCase().includes(term) ||
      cable.plan_id.toString().includes(term)
    );
  },
};

export default pricingFetchApi;
