import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface AirtimeDiscount {
  mtn_vtu_smart: string;
  mtn_vtu_awuf: string;
  mtn_vtu_agent: string;
  mtn_vtu_api: string;
  mtn_vtu_special: string;
  mtn_share_smart: string;
  mtn_share_awuf: string;
  mtn_share_agent: string;
  mtn_share_api: string;
  mtn_share_special: string;
  airtel_vtu_smart: string;
  airtel_vtu_awuf: string;
  airtel_vtu_agent: string;
  airtel_vtu_api: string;
  airtel_vtu_special: string;
  airtel_share_smart: string;
  airtel_share_awuf: string;
  airtel_share_agent: string;
  airtel_share_api: string;
  airtel_share_special: string;
  glo_vtu_smart: string;
  glo_vtu_awuf: string;
  glo_vtu_agent: string;
  glo_vtu_api: string;
  glo_vtu_special: string;
  glo_share_smart: string;
  glo_share_awuf: string;
  glo_share_agent: string;
  glo_share_api: string;
  glo_share_special: string;
  mobile_vtu_smart: string;
  mobile_vtu_awuf: string;
  mobile_vtu_agent: string;
  mobile_vtu_api: string;
  mobile_vtu_special: string;
  mobile_share_smart: string;
  mobile_share_awuf: string;
  mobile_share_agent: string;
  mobile_share_api: string;
  mobile_share_special: string;
  min_airtime: string;
  max_airtime: string;
}

export interface AirtimeDiscountResponse {
  status: string;
  message?: string;
  discounts?: AirtimeDiscount;
}

// ----------------------------------------------------------------------

export const airtimeDiscountService = {
  // Get airtime discounts
  getAirtimeDiscounts: async (userToken: string): Promise<AirtimeDiscountResponse> => {
    try {
      console.log('📋 [AirtimeDiscount] Fetching airtime discounts...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [AirtimeDiscount] Get discounts response:', response.data);

      // The airtime_discount data is nested in the response
      if (response.data && response.data.airtime_discount) {
        return {
          status: 'success',
          discounts: {
            // VTU Sections
            mtn_vtu_smart: response.data.airtime_discount.mtn_vtu_smart,
            mtn_vtu_awuf: response.data.airtime_discount.mtn_vtu_awuf,
            mtn_vtu_agent: response.data.airtime_discount.mtn_vtu_agent,
            mtn_vtu_api: response.data.airtime_discount.mtn_vtu_api,
            mtn_vtu_special: response.data.airtime_discount.mtn_vtu_special,
            mtn_share_smart: response.data.airtime_discount.mtn_share_smart,
            mtn_share_awuf: response.data.airtime_discount.mtn_share_awuf,
            mtn_share_agent: response.data.airtime_discount.mtn_share_agent,
            mtn_share_api: response.data.airtime_discount.mtn_share_api,
            mtn_share_special: response.data.airtime_discount.mtn_share_special,
            airtel_vtu_smart: response.data.airtime_discount.airtel_vtu_smart,
            airtel_vtu_awuf: response.data.airtime_discount.airtel_vtu_awuf,
            airtel_vtu_agent: response.data.airtime_discount.airtel_vtu_agent,
            airtel_vtu_api: response.data.airtime_discount.airtel_vtu_api,
            airtel_vtu_special: response.data.airtime_discount.airtel_vtu_special,
            glo_vtu_smart: response.data.airtime_discount.glo_vtu_smart,
            glo_vtu_awuf: response.data.airtime_discount.glo_vtu_awuf,
            glo_vtu_agent: response.data.airtime_discount.glo_vtu_agent,
            glo_vtu_api: response.data.airtime_discount.glo_vtu_api,
            glo_vtu_special: response.data.airtime_discount.glo_vtu_special,
            mobile_vtu_smart: response.data.airtime_discount.mobile_vtu_smart,
            mobile_vtu_awuf: response.data.airtime_discount.mobile_vtu_awuf,
            mobile_vtu_agent: response.data.airtime_discount.mobile_vtu_agent,
            mobile_vtu_api: response.data.airtime_discount.mobile_vtu_api,
            mobile_vtu_special: response.data.airtime_discount.mobile_vtu_special,
            // Share & Sell Sections
            airtel_share_smart: response.data.airtime_discount.airtel_share_smart,
            airtel_share_awuf: response.data.airtime_discount.airtel_share_awuf,
            airtel_share_agent: response.data.airtime_discount.airtel_share_agent,
            airtel_share_api: response.data.airtime_discount.airtel_share_api,
            airtel_share_special: response.data.airtime_discount.airtel_share_special,
            glo_share_smart: response.data.airtime_discount.glo_share_smart,
            glo_share_awuf: response.data.airtime_discount.glo_share_awuf,
            glo_share_agent: response.data.airtime_discount.glo_share_agent,
            glo_share_api: response.data.airtime_discount.glo_share_api,
            glo_share_special: response.data.airtime_discount.glo_share_special,
            mobile_share_smart: response.data.airtime_discount.mobile_share_smart,
            mobile_share_awuf: response.data.airtime_discount.mobile_share_awuf,
            mobile_share_agent: response.data.airtime_discount.mobile_share_agent,
            mobile_share_api: response.data.airtime_discount.mobile_share_api,
            mobile_share_special: response.data.airtime_discount.mobile_share_special,
            // Limits
            min_airtime: response.data.airtime_discount.min_airtime,
            max_airtime: response.data.airtime_discount.max_airtime,
          }
        };
      } else {
        throw new Error('Failed to fetch airtime discounts');
      }
    } catch (error: any) {
      console.error('❌ [AirtimeDiscount] Error fetching discounts:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch airtime discounts');
    }
  },

  // Update airtime discounts
  updateAirtimeDiscounts: async (userToken: string, discounts: AirtimeDiscount): Promise<AirtimeDiscountResponse> => {
    try {
      console.log('✏️ [AirtimeDiscount] Updating airtime discounts...');
      console.log('💾 [AirtimeDiscount] New discounts:', discounts);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`edit/airtime/discount/account/${userToken}/adex/secure`, discounts);

      console.log('✅ [AirtimeDiscount] Update discounts response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Discounts updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update discounts');
      }
    } catch (error: any) {
      console.error('❌ [AirtimeDiscount] Error updating discounts:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update discounts');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update discounts');
    }
  },
};
