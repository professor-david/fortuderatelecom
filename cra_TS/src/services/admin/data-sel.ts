import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface DataSelData {
  id?: number;
  mtn_sme?: string | null;
  airtel_sme?: string | null;
  glo_sme?: string | null;
  mobile_sme?: string | null;
  mtn_cg?: string | null;
  airtel_cg?: string | null;
  glo_cg?: string | null;
  mobile_cg?: string | null;
  mtn_g?: string | null;
  airtel_g?: string | null;
  glo_g?: string | null;
  mobile_g?: string | null;
}

export interface UpdateDataSelRequest {
  mtn_sme?: string | null;
  airtel_sme?: string | null;
  glo_sme?: string | null;
  mobile_sme?: string | null;
  mtn_cg?: string | null;
  airtel_cg?: string | null;
  glo_cg?: string | null;
  mobile_cg?: string | null;
  mtn_g?: string | null;
  airtel_g?: string | null;
  glo_g?: string | null;
  mobile_g?: string | null;
}

// ----------------------------------------------------------------------

export const dataSelService = {
  // Get data selection data
  getDataSel: async (): Promise<DataSelData> => {
    try {
      console.log('🔍 [DataSel] Fetching data selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/data/sel/by/adex/${userToken}/secure`);
      
      console.log('✅ [DataSel] Get selection data response:', response.data);
      
      // The response contains individual fields, so we need to construct the data object
      const dataSelData = {
        mtn_sme: response.data?.mtn_sme,
        airtel_sme: response.data?.airtel_sme,
        glo_sme: response.data?.glo_sme,
        mobile_sme: response.data?.mobile_sme,
        mtn_cg: response.data?.mtn_cg,
        airtel_cg: response.data?.airtel_cg,
        glo_cg: response.data?.glo_cg,
        mobile_cg: response.data?.mobile_cg,
        mtn_g: response.data?.mtn_g,
        airtel_g: response.data?.airtel_g,
        glo_g: response.data?.glo_g,
        mobile_g: response.data?.mobile_g,
      };
      
      return dataSelData;
    } catch (error: any) {
      console.error('❌ [DataSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch data selection data');
    }
  },

  // Update data selection data
  updateDataSel: async (data: UpdateDataSelRequest): Promise<UpdateDataSelRequest> => {
    try {
      console.log('🔄 [DataSel] Updating data selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/datasel/account/${userToken}/adex/secure`, updateData);
      
      console.log('✅ [DataSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update data selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [DataSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update data selection data');
    }
  }
};
