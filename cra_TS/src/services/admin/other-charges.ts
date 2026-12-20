import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface OtherCharges {
  bulk_sms: string;
  bulk_length: string;
  affliate_price: string;
  awuf_price: string;
  agent_price: string;
  referral_price: string;
  earning_min: string;
  customer_amount: string;
}

// Interface for the converted data sent to backend
export interface OtherChargesBackend {
  bulk_sms: number;
  bulk_length: number;
  affliate_price: number;
  awuf_price: number;
  agent_price: number;
  referral_price: number;
  earning_min: number;
  customer_amount: number;
}

export interface OtherChargesResponse {
  status: string;
  message?: string;
  charges?: OtherCharges;
}

// ----------------------------------------------------------------------

export const otherChargesService = {
  // Get other charges
  getOtherCharges: async (): Promise<OtherChargesResponse> => {
    try {
      console.log('📋 [OtherCharges] Fetching other charges...');

      const response = await apiClient.get(`/website/app/setting`);

      console.log('✅ [OtherCharges] Get charges response:', response.data);

      // The settings data is in the setting field
      if (response.data && response.data.setting) {
        return {
          status: 'success',
          charges: {
            bulk_sms: response.data.setting.bulk_sms,
            bulk_length: response.data.setting.bulk_length,
            affliate_price: response.data.setting.affliate_price,
            awuf_price: response.data.setting.awuf_price,
            agent_price: response.data.setting.agent_price,
            referral_price: response.data.setting.referral_price,
            earning_min: response.data.setting.earning_min,
            customer_amount: response.data.setting.customer_amount,
          }
        };
      } else {
        throw new Error('Failed to fetch other charges');
      }
    } catch (error: any) {
      console.error('❌ [OtherCharges] Error fetching charges:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch other charges');
    }
  },

  // Update other charges
  updateOtherCharges: async (userToken: string, charges: OtherCharges): Promise<OtherChargesResponse> => {
    try {
      console.log('✏️ [OtherCharges] Updating other charges...');
      console.log('💾 [OtherCharges] New charges:', charges);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      // Convert string values to appropriate data types for backend validation
      const convertedCharges: OtherChargesBackend = {
        bulk_sms: parseInt(charges.bulk_sms),
        bulk_length: parseInt(charges.bulk_length, 10),
        affliate_price: parseInt(charges.affliate_price, 10),
        awuf_price: parseInt(charges.awuf_price, 10),
        agent_price: parseInt(charges.agent_price, 10),
        referral_price: parseFloat(charges.referral_price),
        earning_min: parseInt(charges.earning_min, 10),
        customer_amount: parseInt(charges.customer_amount, 10),
      };

      console.log('🔄 [OtherCharges] Converted charges:', convertedCharges);

      const response = await apiClient.post(`edit/other/charges/account/${userToken}/adex/secure`, convertedCharges);

      console.log('✅ [OtherCharges] Update charges response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Other charges updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update other charges');
      }
    } catch (error: any) {
      console.error('❌ [OtherCharges] Error updating charges:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update other charges');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update other charges');
    }
  },
};
