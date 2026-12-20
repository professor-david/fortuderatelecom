import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface BulksmsSelData {
  id?: number;
  bulksms?: string | null;
}

export interface UpdateBulksmsSelRequest {
  bulksms?: string | null;
}

// ----------------------------------------------------------------------

export const bulksmsSelService = {
  // Get bulk SMS selection data
  getBulksmsSel: async (): Promise<BulksmsSelData> => {
    try {
      console.log('🔍 [BulksmsSel] Fetching bulk SMS selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/bulksms/sel/by/adex/${userToken}/secure`);
      
      console.log('✅ [BulksmsSel] Get selection data response:', response.data);
      
      // The response contains a bulksms object with the fields
      if (response.data?.bulksms) {
        return {
          bulksms: response.data.bulksms.bulksms,
        };
      }
      
      throw new Error('Bulk SMS selection data not found in response');
    } catch (error: any) {
      console.error('❌ [BulksmsSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch bulk SMS selection data');
    }
  },

  // Update bulk SMS selection data
  updateBulksmsSel: async (data: UpdateBulksmsSelRequest): Promise<UpdateBulksmsSelRequest> => {
    try {
      console.log('🔄 [BulksmsSel] Updating bulk SMS selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/bulksmssel/account/${userToken}/adex/secure`, updateData);
      
      console.log('✅ [BulksmsSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update bulk SMS selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [BulksmsSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update bulk SMS selection data');
    }
  }
};
