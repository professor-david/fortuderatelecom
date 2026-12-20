import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface CashDiscount {
  mtn: string;
  airtel: string;
  glo: string;
  mobile: string;
  mtn_number: string;
  airtel_number: string;
  glo_number: string;
  mobile_number: string;
}

export interface CashDiscountResponse {
  status: string;
  message?: string;
  discount?: CashDiscount;
}

// ----------------------------------------------------------------------

export const cashDiscountService = {
  // Get cash discount
  getCashDiscount: async (userToken: string): Promise<CashDiscountResponse> => {
    try {
      console.log('📋 [CashDiscount] Fetching cash discount...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [CashDiscount] Get discount response:', response.data);

      // The cash_discount data is nested in the response
      if (response.data && response.data.cash_discount) {
        return {
          status: 'success',
          discount: {
            mtn: response.data.cash_discount.mtn,
            airtel: response.data.cash_discount.airtel,
            glo: response.data.cash_discount.glo,
            mobile: response.data.cash_discount.mobile,
            mtn_number: response.data.cash_discount.mtn_number,
            airtel_number: response.data.cash_discount.airtel_number,
            glo_number: response.data.cash_discount.glo_number,
            mobile_number: response.data.cash_discount.mobile_number,
          }
        };
      } else {
        throw new Error('Failed to fetch cash discount');
      }
    } catch (error: any) {
      console.error('❌ [CashDiscount] Error fetching discount:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch cash discount');
    }
  },

  // Update cash discount
  updateCashDiscount: async (userToken: string, discount: CashDiscount): Promise<CashDiscountResponse> => {
    try {
      console.log('✏️ [CashDiscount] Updating cash discount...');
      console.log('💾 [CashDiscount] New discount:', discount);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`edit/cash/discount/charges/account/${userToken}/adex/secure`, discount);

      console.log('✅ [CashDiscount] Update discount response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Cash discount updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update cash discount');
      }
    } catch (error: any) {
      console.error('❌ [CashDiscount] Error updating discount:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update cash discount');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update cash discount');
    }
  },
};
