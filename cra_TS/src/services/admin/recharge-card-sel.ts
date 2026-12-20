import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface RechargeCardSelData {
  id?: number;
  mtn?: string | null;
  airtel?: string | null;
  glo?: string | null;
  mobile?: string | null;
}

export interface UpdateRechargeCardSelRequest {
  mtn?: string | null;
  airtel?: string | null;
  glo?: string | null;
  mobile?: string | null;
}

// ----------------------------------------------------------------------

export const rechargeCardSelService = {
  // Get recharge card selection data
  getRechargeCardSel: async (): Promise<RechargeCardSelData> => {
    try {
      console.log('🔍 [RechargeCardSel] Fetching recharge card selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/recharge_card_sel/adex/${userToken}/recharge_card`);
      
      console.log('✅ [RechargeCardSel] Get selection data response:', response.data);
      
      // The response contains recharge_card object with the selection data
      const rechargeCardSelData = {
        mtn: response.data?.recharge_card?.mtn,
        airtel: response.data?.recharge_card?.airtel,
        glo: response.data?.recharge_card?.glo,
        mobile: response.data?.recharge_card?.mobile,
      };
      
      return rechargeCardSelData;
    } catch (error: any) {
      console.error('❌ [RechargeCardSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch recharge card selection data');
    }
  },

  // Update recharge card selection data
  updateRechargeCardSel: async (data: UpdateRechargeCardSelRequest): Promise<UpdateRechargeCardSelRequest> => {
    try {
      console.log('🔄 [RechargeCardSel] Updating recharge card selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/recharge_card_sel/account/${userToken}/secure`, updateData);
      
      console.log('✅ [RechargeCardSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update recharge card selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [RechargeCardSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update recharge card selection data');
    }
  }
};

