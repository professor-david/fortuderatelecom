import { apiClient } from '../api-config';
import { handleAuthError } from '../../auth/utils';

// Types for cable services
export interface CableProvider {
  plan_id: number;
  cable_name: string;
  plan_name: string;
  plan_price: string;
}

export interface CablePlan {
  plan_id: number;
  cable_name: string;
  cable_plan?: string;
  plan_name?: string;
  amount?: string;
  plan_price?: string;
  status: number;
}

export interface CableValidationResponse {
  status: string;
  name?: string;
  message?: string;
}

export interface CableProvidersResponse {
  status: string;
  plan: CableProvider[];
}

export interface CablePlansResponse {
  status: string;
  plan: CablePlan[];
}

export interface CableLockResponse {
  status: string;
  cable?: {
    dstv: number;
    gotv: number;
    startime: number;
  };
}

export interface CableChargesResponse {
  status: string;
  charges: number;
  is_discount?: boolean | number | string;
  amount?: number;
  total_amount?: number;
  discount_message?: string | null;
}

// Cable provider ID mapping (provider name to ID)
const CABLE_PROVIDER_IDS: { [key: string]: number } = {
  'GOTV': 1,
  'DSTV': 2,
  'STARTIME': 3
};

const cableFetchApi = {
  // Get cable locks status
  getCableLocks: async (): Promise<CableLockResponse> => {
    try {
      console.log('🔒 [CableFetch] Fetching cable locks...');

      const response = await apiClient.get('/website/app/cable/lock', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [CableFetch] Cable locks response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [CableFetch] Cable locks fetch error:', error);
      handleAuthError(error, 'CableFetch.getCableLocks');
      throw error;
    }
  },

  // Check if a cable provider is locked
  isCableLocked: (cableLocks: any, providerName: string): boolean => {
    if (!cableLocks || !cableLocks.cable) {
      console.log('⚠️ [CableFetch] No cable locks data available');
      return false; // Default to unlocked if no data
    }

    const providerKey = providerName.toLowerCase();
    // In backend: 1 = available/unlocked, 0 = locked
    const isLocked = cableLocks.cable[providerKey] === 0;
    
    console.log(`🔒 [CableFetch] ${providerName} lock status:`, {
      providerKey,
      lockValue: cableLocks.cable[providerKey],
      isLocked
    });

    return isLocked;
  },

  // Get all cable plans (contains providers and their plans)
  getCableProviders: async (): Promise<CableProvidersResponse> => {
    try {
     

      const response = await apiClient.get('/website/app/cableplan', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      
      return response.data;
    } catch (error: any) {
      console.error('❌ [CableFetch] Cable providers fetch error:', error);
      handleAuthError(error, 'CableFetch.getCableProviders');
      throw error;
    }
  },

  // Get all cable plans (not filtered by provider - filtering done on frontend)
  getCablePlans: async (cableId: number): Promise<CablePlansResponse> => {
    try {
     
      const response = await apiClient.get('/website/app/cableplan', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [CableFetch] Cable plans response status:', response.status);
      console.log('📦 [CableFetch] Cable plans response data:', response.data);

      // Debug: Log first plan structure
      if (response.data && response.data.plan && response.data.plan.length > 0) {
        console.log('🔍 [CableFetch] First plan structure:', response.data.plan[0]);
        console.log('🔍 [CableFetch] First plan fields:', Object.keys(response.data.plan[0]));
      }

      return response.data;
    } catch (error: any) {
      console.error('❌ [CableFetch] Cable plans fetch error:', error);
      handleAuthError(error, 'CableFetch.getCablePlans');
      throw error;
    }
  },

  // Validate IUC/Smart Card Number
  validateIUC: async (iuc: string, providerName: string): Promise<CableValidationResponse> => {
    try {
      console.log('🔍 [CableFetch] Validating IUC...');
      console.log('📍 [CableFetch] Request URL: /cable/cable-validation');
      console.log('🔑 [CableFetch] IUC:', iuc);
      console.log('🔑 [CableFetch] Provider Name:', providerName);

      // Get the correct cable provider ID
      const cableId = CABLE_PROVIDER_IDS[providerName];
      if (!cableId) {
        throw new Error(`Unknown cable provider: ${providerName}`);
      }

      console.log('🔑 [CableFetch] Cable Provider ID:', cableId);

      const response = await apiClient.get('/cable/cable-validation', {
        params: {
          iuc: iuc,
          cable: cableId,
          _t: Date.now() // Add timestamp to prevent caching
        },
        headers: {
          'Content-Type': 'application/json'
        }
        // Origin header is automatically set by the browser for web requests
      });

      console.log('✅ [CableFetch] IUC validation response status:', response.status);
      console.log('📦 [CableFetch] IUC validation response data:', response.data);
      console.log('🔍 [CableFetch] Full response object:', response);

      return response.data;
    } catch (error: any) {
      console.error('❌ [CableFetch] IUC validation error:', error);
      console.error('🔍 [CableFetch] Error response:', error.response);
      console.error('🔍 [CableFetch] Error response data:', error.response?.data);
      console.error('🔍 [CableFetch] Error response status:', error.response?.status);
      handleAuthError(error, 'CableFetch.validateIUC');
      throw error;
    }
  },

  // Helper functions
  formatCurrency: (amount: string | number): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(numAmount);
  },

  // Validate IUC format (basic validation)
  validateIUCFormat: (iuc: string): boolean => {
    // Basic validation - should be numeric and between 8-15 digits
    const iucRegex = /^[0-9]{8,15}$/;
    return iucRegex.test(iuc);
  },

  // Get cable provider by ID
  getCableProviderById: (providers: CableProvider[], id: number): CableProvider | undefined => {
    return providers.find(provider => provider.plan_id === id);
  },

  // Get cable plan by ID
  getCablePlanById: (plans: CablePlan[], planId: number): CablePlan | undefined => {
    return plans.find(plan => plan.plan_id === planId);
  },

  // Get cable charges for a plan
  getCableCharges: async (planId: string): Promise<CableChargesResponse> => {
    try {
      console.log('💰 [CableFetch] Getting cable charges for plan:', planId);
      console.log('📍 [CableFetch] Request URL: /cable/charges/' + planId + '/admin');

      const response = await apiClient.get(`/cable/charges/${planId}/admin`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [CableFetch] Charges response status:', response.status);
      console.log('📦 [CableFetch] Charges response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [CableFetch] Charges fetch error:', error);
      handleAuthError(error, 'CableFetch.getCableCharges');
      throw error;
    }
  }
};

export default cableFetchApi;
