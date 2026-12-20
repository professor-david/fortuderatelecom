import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface AdexApiData {
  id: number;
  adex1_username: string | null;
  adex1_password: string | null;
  adex2_username: string | null;
  adex2_password: string | null;
  adex3_username: string | null;
  adex3_password: string | null;
  adex4_username: string | null;
  adex4_password: string | null;
  adex5_username: string | null;
  adex5_password: string | null;
}

export interface UpdateAdexApiRequest {
  adex1_username?: string;
  adex1_password?: string;
  adex2_username?: string;
  adex2_password?: string;
  adex3_username?: string;
  adex3_password?: string;
  adex4_username?: string;
  adex4_password?: string;
  adex5_username?: string;
  adex5_password?: string;
}

// ----------------------------------------------------------------------

export const adexApiService = {
  // Get ADEX API data
  getAdexApiData: async (): Promise<AdexApiData> => {
    try {
      console.log('🔍 [AdexApi] Fetching ADEX API data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/system/all/user/discount/discount/user/safe/url/${userToken}/secure`);
      
      console.log('✅ [AdexApi] Get API data response:', response.data);
      
      if (response.data?.adex_api) {
        return response.data.adex_api;
      }
      
      throw new Error('ADEX API data not found in response');
    } catch (error: any) {
      console.error('❌ [AdexApi] Error fetching API data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch ADEX API data');
    }
  },

  // Update ADEX API data
  updateAdexApiData: async (data: UpdateAdexApiRequest): Promise<void> => {
    try {
      console.log('🔄 [AdexApi] Updating ADEX API data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.post(`/edit/adexpi/charges/account/${userToken}/adex/secure`, data);
      
      console.log('✅ [AdexApi] Update API data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update ADEX API data');
      }
    } catch (error: any) {
      console.error('❌ [AdexApi] Error updating API data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update ADEX API data');
    }
  }
};
