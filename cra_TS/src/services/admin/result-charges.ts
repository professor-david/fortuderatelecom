import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface ResultCharges {
  waec: string;
  neco: string;
  nabteb: string;
}

export interface ResultChargesResponse {
  status: string;
  message?: string;
  charges?: ResultCharges;
}

// ----------------------------------------------------------------------

export const resultChargesService = {
  // Get result charges
  getResultCharges: async (userToken: string): Promise<ResultChargesResponse> => {
    try {
      console.log('📋 [ResultCharges] Fetching result charges...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [ResultCharges] Get charges response:', response.data);

      // The result_charges data is nested in the response
      if (response.data && response.data.result_charges) {
        return {
          status: 'success',
          charges: {
            waec: response.data.result_charges.waec,
            neco: response.data.result_charges.neco,
            nabteb: response.data.result_charges.nabteb,
          }
        };
      } else {
        throw new Error('Failed to fetch result charges');
      }
    } catch (error: any) {
      console.error('❌ [ResultCharges] Error fetching charges:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch result charges');
    }
  },

  // Update result charges
  updateResultCharges: async (userToken: string, charges: ResultCharges): Promise<ResultChargesResponse> => {
    try {
      console.log('✏️ [ResultCharges] Updating result charges...');
      console.log('💾 [ResultCharges] New charges:', charges);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`edit/result/charges/account/${userToken}/adex/secure`, charges);

      console.log('✅ [ResultCharges] Update charges response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Result charges updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update result charges');
      }
    } catch (error: any) {
      console.error('❌ [ResultCharges] Error updating charges:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update result charges');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update result charges');
    }
  },
};
