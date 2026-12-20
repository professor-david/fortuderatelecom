import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface KycUpdateRequest {
  token: string;
  data: {
    bvn_number?: string;
    nin_number?: string;
    date_of_birth?: string; // Format: d-M-Y (e.g., "15-Jan-1990")
  };
}

export interface KycUpdateResponse {
  status: string;
  message: string;
  data?: {
    kyc_status: string | number;
    accounts?: {
      payvessel?: {
        '9psb'?: string;
        palmpay?: string;
        status?: string | number;
      };
      virjupay_dotmfb?: string | null;
    };
  };
}

// ----------------------------------------------------------------------

export const kycService = {
  /**
   * Update KYC with BVN and/or NIN validation
   * @param userToken - User authentication token
   * @param requestData - KYC update data (BVN, NIN, date of birth)
   * @returns Promise with KYC update response
   */
  updateKyc: async (
    userToken: string,
    requestData: Omit<KycUpdateRequest, 'token'>
  ): Promise<KycUpdateResponse> => {
    try {
      console.log('🆔 [KYC] Starting KYC update...');
      console.log('📋 [KYC] Request data:', {
        ...requestData,
        token: userToken ? `${userToken.substring(0, 10)}...` : 'undefined',
      });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const payload: KycUpdateRequest = {
        token: userToken,
        ...requestData,
      };

      const response = await apiClient.post<KycUpdateResponse>(
        '/update/kyc/validation',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('✅ [KYC] KYC update response:', response.data);

      if (response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data.message || 'Failed to update KYC');
      }
    } catch (error: any) {
      console.error('❌ [KYC] Error updating KYC:', error);
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          'Failed to update KYC. Please try again.'
      );
    }
  },
};

