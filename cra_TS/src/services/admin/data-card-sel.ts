import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface DataCardSelData {
  id?: number;
  mtn?: string | null;
  airtel?: string | null;
  glo?: string | null;
  mobile?: string | null;
}

export interface UpdateDataCardSelRequest {
  mtn?: string | null;
  airtel?: string | null;
  glo?: string | null;
  mobile?: string | null;
}

// ----------------------------------------------------------------------

export const dataCardSelService = {
  // Get data card selection data
  getDataCardSel: async (): Promise<DataCardSelData> => {
    try {
      console.log('🔍 [DataCardSel] Fetching data card selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/data_card_sel/adex/${userToken}/data_card`);
      
      console.log('✅ [DataCardSel] Get selection data response:', response.data);
      
      // The response contains data_card object with the selection data
      const dataCardSelData = {
        mtn: response.data?.data_card?.mtn,
        airtel: response.data?.data_card?.airtel,
        glo: response.data?.data_card?.glo,
        mobile: response.data?.data_card?.mobile,
      };
      
      return dataCardSelData;
    } catch (error: any) {
      console.error('❌ [DataCardSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch data card selection data');
    }
  },

  // Update data card selection data
  updateDataCardSel: async (data: UpdateDataCardSelRequest): Promise<UpdateDataCardSelRequest> => {
    try {
      console.log('🔄 [DataCardSel] Updating data card selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/data_card_sel/account/${userToken}/secure`, updateData);
      
      console.log('✅ [DataCardSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update data card selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [DataCardSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update data card selection data');
    }
  }
};
