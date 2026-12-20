import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface ApiBalanceData {
  adex1_balance?: string;
  adex2_balance?: string;
  adex3_balance?: string;
  adex4_balance?: string;
  adex5_balance?: string;
  msorg1_balance?: string;
  msorg2_balance?: string;
  msorg3_balance?: string;
  msorg4_balance?: string;
  msorg5_balance?: string;
}

export interface ApiBalanceResponse {
  status: string;
  message: string;
  balance?: string;
  data?: any;
}

// ----------------------------------------------------------------------

export const apiBalanceService = {
  // Get ADEX API balance (unified method for ADEX1-5)
  getAdexBalance: async (adexNumber: number = 1): Promise<ApiBalanceResponse> => {
    try {
      console.log(`🔍 [ApiBalance] Fetching ADEX${adexNumber} balance...`);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      let endpoint: string;
      if (adexNumber === 1) {
        endpoint = `/api/balance/${userToken}/adex/secure`;
      } else {
        endpoint = `/api/balance/adex${adexNumber}/${userToken}/adex/secure`;
      }

      const response = await apiClient.get(endpoint);
      
      console.log(`✅ [ApiBalance] ADEX${adexNumber} balance response:`, response.data);
      
      return response.data;
    } catch (error: any) {
      console.error(`❌ [ApiBalance] Error fetching ADEX${adexNumber} balance:`, error);
      throw new Error(error.response?.data?.message || `Failed to fetch ADEX${adexNumber} balance`);
    }
  },

  // Get ADEX1 API balance (for backward compatibility)
  getAdex1Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getAdexBalance(1);
  },

  // Get ADEX2 API balance (for backward compatibility)
  getAdex2Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getAdexBalance(2);
  },

  // Get ADEX3 API balance (for backward compatibility)
  getAdex3Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getAdexBalance(3);
  },

  // Get ADEX4 API balance (for backward compatibility)
  getAdex4Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getAdexBalance(4);
  },

  // Get ADEX5 API balance (for backward compatibility)
  getAdex5Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getAdexBalance(5);
  },

  // Get MSORG API balance (unified method for MSORG1-5)
  getMsorgBalance: async (msorgNumber: number): Promise<ApiBalanceResponse> => {
    try {
      console.log(`🔍 [ApiBalance] Fetching MSORG${msorgNumber} balance...`);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const endpoint = `/api/balance/msorg${msorgNumber}/${userToken}/adex/secure`;
      const response = await apiClient.get(endpoint);
      
      console.log(`✅ [ApiBalance] MSORG${msorgNumber} balance response:`, response.data);
      
      return response.data;
    } catch (error: any) {
      console.error(`❌ [ApiBalance] Error fetching MSORG${msorgNumber} balance:`, error);
      throw new Error(error.response?.data?.message || `Failed to fetch MSORG${msorgNumber} balance`);
    }
  },

  // Get MSORG1 API balance (for backward compatibility)
  getMsorg1Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getMsorgBalance(1);
  },

  // Get MSORG2 API balance (for backward compatibility)
  getMsorg2Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getMsorgBalance(2);
  },

  // Get MSORG3 API balance (for backward compatibility)
  getMsorg3Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getMsorgBalance(3);
  },

  // Get MSORG4 API balance (for backward compatibility)
  getMsorg4Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getMsorgBalance(4);
  },

  // Get MSORG5 API balance (for backward compatibility)
  getMsorg5Balance: async (): Promise<ApiBalanceResponse> => {
    return apiBalanceService.getMsorgBalance(5);
  },

  // Get all API balances
  getAllApiBalances: async (): Promise<ApiBalanceData> => {
    try {
      console.log('🔍 [ApiBalance] Fetching all API balances...');
      
      const balances: ApiBalanceData = {};
      
      // Fetch ADEX balances
      try {
        balances.adex1_balance = (await apiBalanceService.getAdex1Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch ADEX1 balance:', error);
        balances.adex1_balance = 'Error';
      }

      try {
        balances.adex2_balance = (await apiBalanceService.getAdex2Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch ADEX2 balance:', error);
        balances.adex2_balance = 'Error';
      }

      try {
        balances.adex3_balance = (await apiBalanceService.getAdex3Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch ADEX3 balance:', error);
        balances.adex3_balance = 'Error';
      }

      try {
        balances.adex4_balance = (await apiBalanceService.getAdex4Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch ADEX4 balance:', error);
        balances.adex4_balance = 'Error';
      }

      try {
        balances.adex5_balance = (await apiBalanceService.getAdex5Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch ADEX5 balance:', error);
        balances.adex5_balance = 'Error';
      }

      // Fetch MSORG balances
      try {
        balances.msorg1_balance = (await apiBalanceService.getMsorg1Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch MSORG1 balance:', error);
        balances.msorg1_balance = 'Error';
      }

      try {
        balances.msorg2_balance = (await apiBalanceService.getMsorg2Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch MSORG2 balance:', error);
        balances.msorg2_balance = 'Error';
      }

      try {
        balances.msorg3_balance = (await apiBalanceService.getMsorg3Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch MSORG3 balance:', error);
        balances.msorg3_balance = 'Error';
      }

      try {
        balances.msorg4_balance = (await apiBalanceService.getMsorg4Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch MSORG4 balance:', error);
        balances.msorg4_balance = 'Error';
      }

      try {
        balances.msorg5_balance = (await apiBalanceService.getMsorg5Balance()).balance || '0';
      } catch (error) {
        console.warn('⚠️ [ApiBalance] Failed to fetch MSORG5 balance:', error);
        balances.msorg5_balance = 'Error';
      }

      console.log('✅ [ApiBalance] All balances fetched:', balances);
      return balances;
    } catch (error: any) {
      console.error('❌ [ApiBalance] Error fetching all balances:', error);
      throw new Error('Failed to fetch API balances');
    }
  }
};
