import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface BillCharges {
  bill: string;
  bill_max: string;
  bill_min: string;
  direct: number | string;
  is_discount?: number | string;
}

export interface BillChargesResponse {
  status: string;
  message?: string;
  charges?: BillCharges;
}

// ----------------------------------------------------------------------

export const billChargesService = {
  // Get bill charges
  getBillCharges: async (userToken: string): Promise<BillChargesResponse> => {
    try {
      console.log('📋 [BillCharges] Fetching bill charges...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [BillCharges] Get charges response:', response.data);

      // The bill_charges data is nested in the response
      if (response.data && response.data.bill_charges) {
        return {
          status: 'success',
          charges: {
            bill: response.data.bill_charges.bill,
            bill_max: response.data.bill_charges.bill_max,
            bill_min: response.data.bill_charges.bill_min,
            direct: response.data.bill_charges.direct,
            is_discount: response.data.bill_charges.is_discount ?? 0,
          }
        };
      } else {
        throw new Error('Failed to fetch bill charges');
      }
    } catch (error: any) {
      console.error('❌ [BillCharges] Error fetching charges:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch bill charges');
    }
  },

  // Update bill charges
  updateBillCharges: async (userToken: string, charges: BillCharges): Promise<BillChargesResponse> => {
    try {
      console.log('✏️ [BillCharges] Updating bill charges...');
      console.log('💾 [BillCharges] New charges:', charges);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`edit/bill/charges/account/${userToken}/adex/secure`, charges);

      console.log('✅ [BillCharges] Update charges response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Bill charges updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update bill charges');
      }
    } catch (error: any) {
      console.error('❌ [BillCharges] Error updating charges:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update bill charges');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update bill charges');
    }
  },
};
