import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface CreditDebitData {
  user_username: string;
  wallet: string; // 'wallet' for main balance, 'refbal' for referral balance
  amount: number;
  credit: string; // 'credit' or 'debit'
  reason: string;
  isnotif?: boolean; // Email notification
}

export interface WalletResponse {
  status: string;
  message: string;
}

export interface UserSearchResult {
  id: number;
  username: string;
  name: string;
  email: string;
  phone: string;
  bal: number;
  refbal: number;
  status: number;
  type: string;
}

export interface UserSearchResponse {
  status: string;
  user: UserSearchResult[];
}

// ----------------------------------------------------------------------

export const walletManagementService = {
  // Credit or Debit user wallet
  creditDebitUser: async (userToken: string, data: CreditDebitData): Promise<WalletResponse> => {
    try {
      console.log('💰 [WalletManagement] Processing wallet transaction...');
      console.log('💳 [WalletManagement] Transaction data:', {
        username: data.user_username,
        wallet: data.wallet,
        amount: data.amount,
        type: data.credit,
        reason: data.reason
      });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`/credit/user/only/admin/secure/${userToken}/verified/by/adex`, data);

      console.log('✅ [WalletManagement] Transaction response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Transaction completed successfully',
        };
      } else {
        throw new Error(response.data.message || 'Transaction failed');
      }
    } catch (error: any) {
      console.error('❌ [WalletManagement] Transaction error:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to perform wallet transactions');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Transaction failed');
    }
  },

  // Search users for autocomplete
  searchUsers: async (userToken: string, searchTerm: string): Promise<UserSearchResult[]> => {
    try {
      console.log('🔍 [WalletManagement] Searching users...');
      console.log('🔍 [WalletManagement] Search term:', searchTerm);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!searchTerm || searchTerm.length < 3) {
        return [];
      }

      const response = await apiClient.post(`/filter/user/details/admin/by/adex/${userToken}/secure/react`, {
        username: searchTerm,
      });

      console.log('✅ [WalletManagement] Search response:', response.data);

      if (response.data.status === 'success' && response.data.user) {
        return response.data.user;
      } else {
        return [];
      }
    } catch (error: any) {
      console.error('❌ [WalletManagement] Search error:', error);
      return [];
    }
  },
};
