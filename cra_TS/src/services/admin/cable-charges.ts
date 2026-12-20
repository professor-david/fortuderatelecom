import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface CableCharges {
  dstv: string;
  gotv: string;
  startime: string;
  direct: number | string;
  is_discount?: number | string;
}

export interface CableChargesResponse {
  status: string;
  message?: string;
  charges?: CableCharges;
}

// ----------------------------------------------------------------------

export const cableChargesService = {
  // Get cable charges
  getCableCharges: async (userToken: string): Promise<CableChargesResponse> => {
    try {
      console.log('📋 [CableCharges] Fetching cable charges...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [CableCharges] Get charges response:', response.data);

      // The cable_charges data is nested in the response
      if (response.data && response.data.cable_charges) {
        return {
          status: 'success',
          charges: {
            dstv: response.data.cable_charges.dstv,
            gotv: response.data.cable_charges.gotv,
            startime: response.data.cable_charges.startime,
            direct: response.data.cable_charges.direct,
            is_discount: response.data.cable_charges.is_discount ?? 0,
          }
        };
      } else {
        throw new Error('Failed to fetch cable charges');
      }
    } catch (error: any) {
      console.error('❌ [CableCharges] Error fetching charges:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch cable charges');
    }
  },

  // Update cable charges
  updateCableCharges: async (userToken: string, charges: CableCharges): Promise<CableChargesResponse> => {
    try {
      console.log('✏️ [CableCharges] Updating cable charges...');
      console.log('💾 [CableCharges] New charges:', charges);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`edit/cable/charges/account/${userToken}/adex/secure`, charges);

      console.log('✅ [CableCharges] Update charges response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Cable charges updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update cable charges');
      }
    } catch (error: any) {
      console.error('❌ [CableCharges] Error updating charges:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update cable charges');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update cable charges');
    }
  },
};
