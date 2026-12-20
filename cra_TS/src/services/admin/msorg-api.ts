import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface MsorgApiData {
  id: number;
  msorg1: string | null;
  msorg2: string | null;
  msorg3: string | null;
  msorg4: string | null;
  msorg5: string | null;
}

export interface UpdateMsorgApiRequest {
  msorg1?: string;
  msorg2?: string;
  msorg3?: string;
  msorg4?: string;
  msorg5?: string;
}

// ----------------------------------------------------------------------

export const msorgApiService = {
  // Get MSORG API data
  getMsorgApiData: async (): Promise<MsorgApiData> => {
    try {
      console.log('🔍 [MsorgApi] Fetching MSORG API data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/system/all/user/discount/discount/user/safe/url/${userToken}/secure`);
      
      console.log('✅ [MsorgApi] Get API data response:', response.data);
      
      if (response.data?.msorg_api) {
        return response.data.msorg_api;
      }
      
      throw new Error('MSORG API data not found in response');
    } catch (error: any) {
      console.error('❌ [MsorgApi] Error fetching API data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch MSORG API data');
    }
  },

  // Update MSORG API data
  updateMsorgApiData: async (data: UpdateMsorgApiRequest): Promise<void> => {
    try {
      console.log('🔄 [MsorgApi] Updating MSORG API data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.post(`/edit/msorgapi/charges/account/${userToken}/adex/secure`, data);
      
      console.log('✅ [MsorgApi] Update API data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update MSORG API data');
      }
    } catch (error: any) {
      console.error('❌ [MsorgApi] Error updating API data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update MSORG API data');
    }
  }
};
