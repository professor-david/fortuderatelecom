import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface CableSelData {
  id?: number;
  dstv?: string | null;
  startime?: string | null;
  gotv?: string | null;
}

export interface UpdateCableSelRequest {
  dstv?: string | null;
  startime?: string | null;
  gotv?: string | null;
}

// ----------------------------------------------------------------------

export const cableSelService = {
  // Get cable selection data
  getCableSel: async (): Promise<CableSelData> => {
    try {
      console.log('🔍 [CableSel] Fetching cable selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/cable/sel/by/adex/${userToken}/secure`);
      
      console.log('✅ [CableSel] Get selection data response:', response.data);
      
      // The response contains a cable object with the fields
      if (response.data?.cable) {
        return {
          dstv: response.data.cable.dstv,
          startime: response.data.cable.startime,
          gotv: response.data.cable.gotv,
        };
      }
      
      throw new Error('Cable selection data not found in response');
    } catch (error: any) {
      console.error('❌ [CableSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch cable selection data');
    }
  },

  // Update cable selection data
  updateCableSel: async (data: UpdateCableSelRequest): Promise<UpdateCableSelRequest> => {
    try {
      console.log('🔄 [CableSel] Updating cable selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/cablesel/account/${userToken}/adex/secure`, updateData);
      
      console.log('✅ [CableSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update cable selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [CableSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update cable selection data');
    }
  }
};
