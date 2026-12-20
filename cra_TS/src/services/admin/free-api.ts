import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface FreeApiData {
  id: number;
  free1: string | null;
  free2: string | null;
  free3: string | null;
  free4: string | null;
  free5: string | null;
}

export interface UpdateFreeApiRequest {
  free1?: string;
  free2?: string;
  free3?: string;
  free4?: string;
  free5?: string;
}

// ----------------------------------------------------------------------

export const freeApiService = {
  // Get Free API data
  getFreeApiData: async (): Promise<FreeApiData> => {
    try {
      console.log('🔍 [FreeApi] Fetching Free API data...');

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [FreeApi] Get API data response:', response.data);

      if (response.data?.free_api) {
        return response.data.free_api;
      }

      throw new Error('Free API data not found in response');
    } catch (error: any) {
      console.error('❌ [FreeApi] Error fetching API data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch Free API data');
    }
  },

  // Update Free API data
  updateFreeApiData: async (data: UpdateFreeApiRequest): Promise<void> => {
    try {
      console.log('🔄 [FreeApi] Updating Free API data:', data);

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.post(`/edit/freeapi/charges/account/${userToken}/adex/secure`, data);

      console.log('✅ [FreeApi] Update API data response:', response.data);

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update Free API data');
      }
    } catch (error: any) {
      console.error('❌ [FreeApi] Error updating API data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update Free API data');
    }
  }
};

