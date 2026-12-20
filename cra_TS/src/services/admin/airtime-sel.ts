import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface AirtimeSelData {
  id?: number;
  mtn_vtu?: string | null;
  airtel_vtu?: string | null;
  glo_vtu?: string | null;
  mobile_vtu?: string | null;
  mtn_share?: string | null;
  airtel_share?: string | null;
  glo_share?: string | null;
  mobile_share?: string | null;
}

export interface UpdateAirtimeSelRequest {
  mtn_vtu?: string;
  airtel_vtu?: string;
  glo_vtu?: string;
  mobile_vtu?: string;
  mtn_share?: string;
  airtel_share?: string;
  glo_share?: string;
  mobile_share?: string;
}

// ----------------------------------------------------------------------

export const airtimeSelService = {
  // Get airtime selection data
  getAirtimeSel: async (): Promise<AirtimeSelData> => {
    try {
      console.log('🔍 [AirtimeSel] Fetching airtime selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/system/all/user/discount/discount/user/safe/url/${userToken}/secure`);
      
      console.log('✅ [AirtimeSel] Get selection data response:', response.data);
      
      if (response.data?.airtime_sel) {
        return response.data.airtime_sel;
      }
      
      throw new Error('Airtime selection data not found in response');
    } catch (error: any) {
      console.error('❌ [AirtimeSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch airtime selection data');
    }
  },

  // Update airtime selection data
  updateAirtimeSel: async (data: UpdateAirtimeSelRequest): Promise<UpdateAirtimeSelRequest> => {
    try {
      console.log('🔄 [AirtimeSel] Updating airtime selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/airtimesel/account/${userToken}/adex/secure`, updateData);
      
      console.log('✅ [AirtimeSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update airtime selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [AirtimeSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update airtime selection data');
    }
  }
};
