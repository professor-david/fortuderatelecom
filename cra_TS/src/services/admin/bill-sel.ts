import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface BillSelData {
  id?: number;
  bill?: string | null;
}

export interface UpdateBillSelRequest {
  bill?: string | null;
}

// ----------------------------------------------------------------------

export const billSelService = {
  // Get bill selection data
  getBillSel: async (): Promise<BillSelData> => {
    try {
      console.log('🔍 [BillSel] Fetching bill selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/bill/sel/by/adex/${userToken}/secure`);
      
      console.log('✅ [BillSel] Get selection data response:', response.data);
      
      // The response contains a bill object with the fields
      if (response.data?.bill) {
        return {
          bill: response.data.bill.bill,
        };
      }
      
      throw new Error('Bill selection data not found in response');
    } catch (error: any) {
      console.error('❌ [BillSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch bill selection data');
    }
  },

  // Update bill selection data
  updateBillSel: async (data: UpdateBillSelRequest): Promise<UpdateBillSelRequest> => {
    try {
      console.log('🔄 [BillSel] Updating bill selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/billsel/account/${userToken}/adex/secure`, updateData);
      
      console.log('✅ [BillSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update bill selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [BillSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update bill selection data');
    }
  }
};
