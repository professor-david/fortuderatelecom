import { apiClient } from '../api-config';
import { handleAuthError } from '../../auth/utils';

// Types for electricity services
export interface DiscoProvider {
  plan_id: string;
  disco_name: string;
  id?: string;
  disco_id?: string;
  name?: string;
  status?: number;
}

export interface MeterValidationResponse {
  status: string;
  name?: string;
  message?: string;
  customer_name?: string;
  customer_address?: string;
  meter_number?: string;
  disco?: string;
}

export interface DiscoProvidersResponse {
  status: string;
  bill: DiscoProvider[];
}

export interface ElectricityChargesResponse {
  status: string;
  charges: number;
  is_discount?: boolean | number | string;
  bill_amount?: number;
  total_amount?: number;
  discount_message?: string | null;
}

const electricityFetchApi = {
  // Get all disco providers
  getDiscoProviders: async (): Promise<DiscoProvidersResponse> => {
    try {
      console.log('🏢 [ElectricityFetch] Getting disco providers...');
      console.log('📍 [ElectricityFetch] Request URL: /website/app/bill/list');

      const response = await apiClient.get('/website/app/bill/list', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [ElectricityFetch] Disco providers response status:', response.status);
      console.log('📦 [ElectricityFetch] Disco providers response data:', response.data);

      // Debug: Log first disco structure
      if (response.data && response.data.bill && response.data.bill.length > 0) {
        console.log('🔍 [ElectricityFetch] First disco structure:', response.data.bill[0]);
        console.log('🔍 [ElectricityFetch] First disco fields:', Object.keys(response.data.bill[0]));
      }

      return response.data;
    } catch (error: any) {
      console.error('❌ [ElectricityFetch] Disco providers fetch error:', error);
      handleAuthError(error, 'ElectricityFetch.getDiscoProviders');
      throw error;
    }
  },

  // Validate meter number
  validateMeterNumber: async (meterNumber: string, discoId: string, meterType: string): Promise<MeterValidationResponse> => {
    try {
      console.log('🔍 [ElectricityFetch] Validating meter number...');
      console.log('📍 [ElectricityFetch] Request URL: /bill/bill-validation');
      console.log('🔑 [ElectricityFetch] Meter Number:', meterNumber);
      console.log('🔑 [ElectricityFetch] Disco ID:', discoId);
      console.log('🔑 [ElectricityFetch] Meter Type:', meterType);

      const response = await apiClient.get('/bill/bill-validation', {
        params: {
          meter_number: meterNumber,
          disco: discoId,
          meter_type: meterType,
          _t: Date.now() // Add timestamp to prevent caching
        },
        headers: {
          'Content-Type': 'application/json'
        }
        // Origin header is automatically set by the browser for web requests
      });

      console.log('✅ [ElectricityFetch] Meter validation response status:', response.status);
      console.log('📦 [ElectricityFetch] Meter validation response data:', response.data);
      console.log('🔍 [ElectricityFetch] Full response object:', response);

      return response.data;
    } catch (error: any) {
      console.error('❌ [ElectricityFetch] Meter validation error:', error);
      console.error('🔍 [ElectricityFetch] Error response:', error.response);
      console.error('🔍 [ElectricityFetch] Error response data:', error.response?.data);
      console.error('🔍 [ElectricityFetch] Error response status:', error.response?.status);
      handleAuthError(error, 'ElectricityFetch.validateMeterNumber');
      throw error;
    }
  },

  // Get electricity charges for amount
  getElectricityCharges: async (amount: number): Promise<ElectricityChargesResponse> => {
    try {
      console.log('💰 [ElectricityFetch] Getting electricity charges...');
      console.log('📍 [ElectricityFetch] Request URL: /bill/charges/' + amount + '/admin');
      console.log('💵 [ElectricityFetch] Amount:', amount);

      const response = await apiClient.get(`/bill/charges/${amount}/admin`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [ElectricityFetch] Charges response status:', response.status);
      console.log('📦 [ElectricityFetch] Charges response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [ElectricityFetch] Charges fetch error:', error);
      handleAuthError(error, 'ElectricityFetch.getElectricityCharges');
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

  // Validate meter number format (basic validation)
  validateMeterNumberFormat: (meterNumber: string): boolean => {
    // Basic validation - should be numeric and between 8-20 digits
    const meterRegex = /^[0-9]{8,20}$/;
    return meterRegex.test(meterNumber);
  },

  // Get disco provider by ID
  getDiscoProviderById: (providers: DiscoProvider[], id: string): DiscoProvider | undefined => {
    return providers.find(provider =>
      provider.plan_id === id ||
      provider.id === id ||
      provider.disco_id === id
    );
  },

  // Get disco provider by name
  getDiscoProviderByName: (providers: DiscoProvider[], name: string): DiscoProvider | undefined => {
    return providers.find(provider => 
      provider.disco_name?.toLowerCase() === name.toLowerCase() ||
      provider.name?.toLowerCase() === name.toLowerCase()
    );
  },

  // Format disco name for display
  formatDiscoName: (disco: DiscoProvider): string => {
    return disco.disco_name || disco.name || 'Unknown Provider';
  },

  // Check if disco is active
  isDiscoActive: (disco: DiscoProvider): boolean => {
    return disco.status === undefined || disco.status === 1;
  },

  // Get active disco providers only
  getActiveDiscoProviders: (providers: DiscoProvider[]): DiscoProvider[] => {
    return providers.filter(provider => electricityFetchApi.isDiscoActive(provider));
  },

  // Sort disco providers alphabetically
  sortDiscoProviders: (providers: DiscoProvider[]): DiscoProvider[] => {
    return [...providers].sort((a, b) => {
      const nameA = electricityFetchApi.formatDiscoName(a);
      const nameB = electricityFetchApi.formatDiscoName(b);
      return nameA.localeCompare(nameB);
    });
  },

  // Validate meter type
  validateMeterType: (meterType: string): boolean => {
    const validTypes = ['prepaid', 'postpaid'];
    return validTypes.includes(meterType.toLowerCase());
  },

  // Format meter type for display
  formatMeterType: (meterType: string): string => {
    return meterType.charAt(0).toUpperCase() + meterType.slice(1).toLowerCase();
  },

  // Parse validation response for user-friendly messages
  parseValidationResponse: (response: MeterValidationResponse): {
    success: boolean;
    customerName?: string;
    message: string;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      const customerName = response.name || response.customer_name;
      return {
        success: true,
        customerName,
        message: customerName ? 'Meter number validated successfully' : 'Validation successful'
      };
    } else {
      return {
        success: false,
        message: response.message || 'Failed to validate meter number. Please check and try again.'
      };
    }
  }
};

export default electricityFetchApi;
