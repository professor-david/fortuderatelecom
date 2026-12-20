import { apiClient } from '../api-config';

// Types for bonus transfer
export interface BonusTransferRequest {
  amount: number;
  token: string;
  pin: string;
}

export interface BonusTransferResponse {
  status: string;
  message: string;
  data?: any;
}

// Bonus transfer service
const bonusTransferApi = {
  // Transfer referral earnings to main wallet
  transferToWallet: async (amount: number, userToken: string, transactionPin: string): Promise<BonusTransferResponse> => {
    console.log('💰 [BonusTransfer] Starting transfer to wallet...');
    console.log('💵 [BonusTransfer] Amount:', amount);
    console.log('🔑 [BonusTransfer] Using token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');
    console.log('🔐 [BonusTransfer] PIN provided:', transactionPin ? '****' : 'No PIN');

    try {
      const requestData: BonusTransferRequest = {
        amount: Math.round(amount), // Backend expects integer
        token: userToken,
        pin: transactionPin
      };

      console.log('📦 [BonusTransfer] Request data:', {
        amount: requestData.amount,
        token: requestData.token ? `${requestData.token.substring(0, 10)}...` : 'undefined',
        pin: requestData.pin ? '****' : 'No PIN'
      });

      const response = await apiClient.post('/transferwallet', requestData, {
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('✅ [BonusTransfer] Transfer response status:', response.status);
      console.log('📦 [BonusTransfer] Transfer response data:', response.data);

      // Parse the response
      const parsedResponse = bonusTransferApi.parseResponse(response.data);

      console.log('🔢 [BonusTransfer] Transfer completed successfully');

      return parsedResponse;
    } catch (error) {
      console.error('❌ [BonusTransfer] Transfer error:', error);
      throw error;
    }
  },

  // Parse API response
  parseResponse: (response: any): BonusTransferResponse => {
    if (response.status === 'success' || response.message === 'success') {
      return {
        status: 'success',
        message: response.message || 'Transfer completed successfully',
        data: response.data
      };
    } else {
      throw new Error(response.message || 'Transfer failed');
    }
  },

  // Format currency for display
  formatCurrency: (amount: number | string): string => {
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(isNaN(numericAmount) ? 0 : numericAmount);
  },

  // Validate transfer amount
  validateAmount: (amount: number, availableBalance: number, minAmount: number = 1): { isValid: boolean; error?: string } => {
    if (!amount || amount <= 0) {
      return { isValid: false, error: 'Please enter a valid amount' };
    }

    if (amount < minAmount) {
      return { isValid: false, error: `Minimum transfer amount is ${bonusTransferApi.formatCurrency(minAmount)}` };
    }

    if (amount > availableBalance) {
      return { isValid: false, error: 'Insufficient referral balance' };
    }

    return { isValid: true };
  },

  // Calculate transfer fee (if any)
  calculateTransferFee: (amount: number, feePercentage: number = 0): number => {
    return (amount * feePercentage) / 100;
  },

  // Get transfer limits
  getTransferLimits: () => {
    return {
      minAmount: 1,
      maxAmount: 1000000, // 1 million naira
      dailyLimit: 500000, // 500k naira per day
    };
  },

  // Format error message
  formatErrorMessage: (error: any): string => {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    
    if (error.message) {
      return error.message;
    }

    if (error.response?.status === 403) {
      return 'Transfer failed. Please check your balance and try again.';
    }

    if (error.response?.status === 401) {
      return 'Authentication failed. Please login again.';
    }

    if (error.response?.status === 500) {
      return 'Server error. Please try again later.';
    }

    return 'Transfer failed. Please try again.';
  },

  // Get transfer history (if needed in the future)
  getTransferHistory: async (userToken: string): Promise<any[]> => {
    console.log('📊 [BonusTransfer] Getting transfer history...');
    
    try {
      // This would need a specific endpoint for transfer history
      // For now, return empty array
      return [];
    } catch (error) {
      console.error('❌ [BonusTransfer] Failed to get transfer history:', error);
      return [];
    }
  },

  // Check if referral system is enabled
  isReferralSystemEnabled: (settings: any): boolean => {
    return settings?.referral === 1 || settings?.referral === '1' || settings?.referral === true;
  },

  // Get minimum transfer amount from settings
  getMinimumTransferAmount: (settings: any): number => {
    return parseInt(settings?.earning_min || '1') || 1;
  },

  // Calculate percentage of balance
  calculatePercentage: (balance: number, percentage: number): number => {
    return Math.round((balance * percentage) / 100);
  },

  // Format transfer summary
  formatTransferSummary: (amount: number, fee: number = 0) => {
    const netAmount = amount - fee;
    return {
      grossAmount: bonusTransferApi.formatCurrency(amount),
      fee: bonusTransferApi.formatCurrency(fee),
      netAmount: bonusTransferApi.formatCurrency(netAmount),
      feePercentage: fee > 0 ? ((fee / amount) * 100).toFixed(2) + '%' : '0%'
    };
  }
};

export default bonusTransferApi;
