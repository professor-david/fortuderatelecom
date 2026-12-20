import { apiClient } from '../api-config';

export interface UserBankAccount {
  id: number;
  username: string;
  bank: string;
  bank_name: string;
  bank_code: string;
  account_number: string;
  date: string;
}

export interface UserBankAccountFilters {
  search?: string;
  page?: number;
  perPage?: number;
}

export interface UserBankAccountResponse {
  userbank: {
    data: UserBankAccount[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export const userBankAccountService = {
  // Get all user bank accounts (real bank accounts, not virtual)
  async getUserBankAccounts(
    userToken: string,
    filters: UserBankAccountFilters = {}
  ): Promise<UserBankAccountResponse> {
    try {
      console.log('🔍 [UserBankAccount] Fetching user bank accounts...', filters);

      const response = await apiClient.get(`/user/bank/account/details/${userToken}/secure`, {
        params: {
          search: filters.search || '',
          adex: filters.perPage || 25,
          page: filters.page || 1,
        }
      });
      
      console.log('✅ [UserBankAccount] Get user bank accounts response:', response.data);
      
      if (response.data?.userbank) {
        return response.data;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error: any) {
      console.error('❌ [UserBankAccount] Error fetching user bank accounts:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch user bank accounts');
    }
  },

  // Get specific user's bank account details
  async getUserBankAccount(
    userToken: string,
    username: string
  ): Promise<UserBankAccount | null> {
    try {
      console.log('🔍 [UserBankAccount] Fetching specific user bank account...', username);

      const response = await apiClient.get(`/user/bank/account/details/${userToken}/secure`, {
        params: {
          search: username,
          adex: 1,
          page: 1,
        }
      });
      
      console.log('✅ [UserBankAccount] Get specific user bank account response:', response.data);
      
      if (response.data?.userbank?.data && response.data.userbank.data.length > 0) {
        return response.data.userbank.data[0];
      } else {
        return null;
      }
    } catch (error: any) {
      console.error('❌ [UserBankAccount] Error fetching specific user bank account:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch user bank account');
    }
  }
};
