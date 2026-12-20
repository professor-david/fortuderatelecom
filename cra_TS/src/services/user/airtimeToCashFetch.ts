import { apiClient } from '../api-config';

// Types for network data
export interface Network {
  network: string;
  network_vtu: string;
  network_share: string;
  network_sme: string;
  network_cg: string;
  network_g: string;
  plan_id: string;
  cash: string | number;
  data_card: string;
  recharge_card: string;
}

export interface NetworkResponse {
  status: string;
  network: Network[];
}

export interface CashDiscountResponse {
  status: string;
  amount: number;
}

export interface CashNumbersResponse {
  numbers: {
    mtn_number?: string;
    glo_number?: string;
    airtel_number?: string;
    mobile_number?: string;
  };
}

// Airtime to cash fetch service
const airtimeToCashFetchApi = {
  // Get available networks for airtime to cash (WEB authentication)
  getNetworks: async (): Promise<NetworkResponse> => {
    console.log('🌐 [AirtimeToCashFetch] Getting networks...');
    console.log('📍 [AirtimeToCashFetch] Request URL:', '/website/app/network');
    
    try {
      const response = await apiClient.get('/website/app/network', {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      console.log('✅ [AirtimeToCashFetch] Networks response status:', response.status);
      console.log('📦 [AirtimeToCashFetch] Networks response data:', response.data);
      console.log('🔢 [AirtimeToCashFetch] Number of networks found:', response.data?.network?.length || 0);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AirtimeToCashFetch] Networks fetch error:', error);
      console.error('🔍 [AirtimeToCashFetch] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Get cash discount/credit amount for a network and amount
  getCashDiscount: async (network: string, amount: number): Promise<CashDiscountResponse> => {
    console.log('💰 [AirtimeToCashFetch] Getting cash discount...');
    console.log('📍 [AirtimeToCashFetch] Request URL:', '/airtimecash/discount/admin');
    console.log('🌐 [AirtimeToCashFetch] Network:', network);
    console.log('💵 [AirtimeToCashFetch] Amount:', amount);
    
    try {
      const response = await apiClient.post('/airtimecash/discount/admin', {
        network: network,
        amount: amount
      }, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      console.log('✅ [AirtimeToCashFetch] Cash discount response status:', response.status);
      console.log('📦 [AirtimeToCashFetch] Cash discount response data:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AirtimeToCashFetch] Cash discount fetch error:', error);
      console.error('🔍 [AirtimeToCashFetch] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Get cash numbers for each network
  getCashNumbers: async (): Promise<CashNumbersResponse> => {
    console.log('📞 [AirtimeToCashFetch] Getting cash numbers...');
    console.log('📍 [AirtimeToCashFetch] Request URL:', '/airtimecash/number');
    
    try {
      const response = await apiClient.get('/airtimecash/number', {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      console.log('✅ [AirtimeToCashFetch] Cash numbers response status:', response.status);
      console.log('📦 [AirtimeToCashFetch] Cash numbers response data:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AirtimeToCashFetch] Cash numbers fetch error:', error);
      console.error('🔍 [AirtimeToCashFetch] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Format currency for display
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  },
};

export default airtimeToCashFetchApi;

