import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface ApiUrlsData {
  id?: number;
  adex_website1?: string | null;
  adex_website2?: string | null;
  adex_website3?: string | null;
  adex_website4?: string | null;
  adex_website5?: string | null;
  msorg_website1?: string | null;
  msorg_website2?: string | null;
  msorg_website3?: string | null;
  msorg_website4?: string | null;
  msorg_website5?: string | null;
  free_website1?: string | null;
  free_website2?: string | null;
  free_website3?: string | null;
  free_website4?: string | null;
  free_website5?: string | null;
  virus_website1?: string | null;
  virus_website2?: string | null;
  virus_website3?: string | null;
  virus_website4?: string | null;
  virus_website5?: string | null;
}

export interface UpdateApiUrlsRequest {
  adex_website1?: string;
  adex_website2?: string;
  adex_website3?: string;
  adex_website4?: string;
  adex_website5?: string;
  msorg_website1?: string;
  msorg_website2?: string;
  msorg_website3?: string;
  msorg_website4?: string;
  msorg_website5?: string;
  free_website1?: string;
  free_website2?: string;
  free_website3?: string;
  free_website4?: string;
  free_website5?: string;
  virus_website1?: string;
  virus_website2?: string;
  virus_website3?: string;
  virus_website4?: string;
  virus_website5?: string;
}

// ----------------------------------------------------------------------

export const apiUrlsService = {
  // Get API URLs
  getApiUrls: async (): Promise<ApiUrlsData> => {
    try {
      console.log('🔍 [ApiUrls] Fetching API URLs...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/system/all/user/discount/discount/user/safe/url/${userToken}/secure`);
      
      console.log('✅ [ApiUrls] Get URLs response:', response.data);
      
      if (response.data?.web_api) {
        return response.data.web_api;
      }
      
      throw new Error('API URLs data not found in response');
    } catch (error: any) {
      console.error('❌ [ApiUrls] Error fetching URLs:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch API URLs');
    }
  },

  // Update API URLs
  updateApiUrls: async (data: UpdateApiUrlsRequest): Promise<UpdateApiUrlsRequest> => {
    try {
      console.log('🔄 [ApiUrls] Updating API URLs:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/webapi/charges/account/${userToken}/adex/secure`, updateData);
      
      console.log('✅ [ApiUrls] Update URLs response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update API URLs');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [ApiUrls] Error updating URLs:', error);
      throw new Error(error.response?.data?.message || 'Failed to update API URLs');
    }
  }
};
