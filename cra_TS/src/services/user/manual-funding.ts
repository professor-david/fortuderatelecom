import { apiClient } from '../api-config';

// Manual funding request interface
export interface ManualFundingRequest {
  amount: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  reference: string;
  narration?: string;
  receipt_file?: File;
}

// Manual funding response interface
export interface ManualFundingResponse {
  status: string;
  message: string;
  data?: any;
}

// Admin bank account details interface
export interface AdminBankDetails {
  account_name: string;
  account_number: string;
  bank_name: string;
  min: string;
  max: string;
}

export const manualFundingService = {
  // Get admin bank account details from settings
  getAdminBankDetails: async (): Promise<AdminBankDetails> => {
    try {
      console.log('🏦 [ManualFunding] Getting admin bank details...');

      const response = await apiClient.get('/website/app/setting');

      if (response.data.status === 'success' && response.data.bank) {
        const bankDetails: AdminBankDetails = {
          account_name: response.data.bank.account_name || '',
          account_number: response.data.bank.account_number || '',
          bank_name: response.data.bank.bank_name || '',
          min: response.data.bank.min || '1000',
          max: response.data.bank.max || '500000',
        };

        console.log('✅ [ManualFunding] Admin bank details:', bankDetails);
        return bankDetails;
      } else {
        throw new Error('Failed to get admin bank details');
      }
    } catch (error: any) {
      console.error('❌ [ManualFunding] Error getting admin bank details:', error);
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to get admin bank details'
      );
    }
  },

  // Submit manual funding request
  submitManualFundingRequest: async (
    userToken: string,
    requestData: ManualFundingRequest
  ): Promise<ManualFundingResponse> => {
    try {
      console.log('💰 [ManualFunding] Submitting manual funding request...');
      console.log('📝 [ManualFunding] Request data:', requestData);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const formData = new FormData();
      formData.append('amount_sent', requestData.amount.toString());
      formData.append('bank_name', requestData.bank_name.trim());
      formData.append('account_number', requestData.account_number);
      formData.append('account_name', requestData.account_name);
      formData.append('reference', requestData.reference);

      if (requestData.narration) {
        formData.append('narration', requestData.narration);
      }

      if (requestData.receipt_file) {
        formData.append('receipt', requestData.receipt_file);
      }

      const response = await apiClient.post(
        `/manualpayment/adex/secure/${userToken}/secure`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('✅ [ManualFunding] Response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Manual funding request submitted successfully!',
        };
      } else {
        throw new Error(response.data.message || 'Failed to submit manual funding request');
      }
    } catch (error: any) {
      console.error('❌ [ManualFunding] Error submitting request:', error);
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to submit manual funding request'
      );
    }
  },
};
