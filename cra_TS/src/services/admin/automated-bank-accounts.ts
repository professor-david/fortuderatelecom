import { apiClient } from '../api-config';

export interface AutomatedBankAccount {
  id: number;
  username: string;
  name: string;
  email: string;
  phone: string;
  // Payvessel
  payvessel_9psb?: string | number | null;
  payvessel_palmpay?: string | number | null;
  payvessel_active?: string | number | null;
  // User balances
  bal: string;
  refbal: string;
  // Status
  status: number;
  autofund?: string;
  // Profile
  profile_image?: string;
  type: string;
  kyc: number;
  user_limit: string;
  date: string;
}

export interface AutomatedBankAccountFilters {
  search?: string;
  status?: string;
  page?: number;
  perPage?: number;
}

export interface AutomatedBankAccountResponse {
  all_users: {
    data: AutomatedBankAccount[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export type AutomatedBankAccountUpdateData = {
  payvessel_9psb?: string;
  payvessel_palmpay?: string;
  payvessel_active?: string;
  autofund?: string;
};

export const automatedBankAccountService = {
  async getAutomatedBankAccounts(
    userToken: string,
    filters: AutomatedBankAccountFilters = {}
  ): Promise<AutomatedBankAccountResponse> {
    try {
      const response = await apiClient.get(`/all/user/infomation/admin/setting/${userToken}/secure`, {
        params: {
          role: 'ALL',
          status: filters.status || 'ALL',
          search: filters.search || '',
          adex: filters.perPage || 25,
          page: filters.page || 1,
        },
      });

      if (response.data?.all_users) {
        return response.data;
      }
      throw new Error('Invalid response format');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch users with bank accounts');
    }
  },

  async updateUserBankAccount(
    userToken: string,
    userId: number,
    data: AutomatedBankAccountUpdateData
  ): Promise<void> {
    try {
      const usersResponse = await apiClient.get(`/all/user/infomation/admin/setting/${userToken}/secure`, {
        params: {
          role: 'ALL',
          status: 'ALL',
          search: '',
          adex: 1000,
          page: 1,
        },
      });

      if (!usersResponse.data?.all_users?.data) {
        throw new Error('Failed to fetch users');
      }

      const user = usersResponse.data.all_users.data.find((u: AutomatedBankAccount) => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }

      const updateData = {
        user_id: userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        type: user.type,
        status: user.status,
        kyc: user.kyc,
        user_limit: user.user_limit || '1000',
        ...data,
      };

      const response = await apiClient.post(
        `/system/admin/edit/edituser/adex/adex/secure/boss/asd/asd/changes/of/key/url/${userToken}/secure`,
        updateData
      );

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update user bank account');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update user bank account');
    }
  },

  async deleteUserBankAccount(userToken: string, username: string): Promise<void> {
    try {
      const response = await apiClient.post(`/delete/user/adex/bank/hacker/${userToken}/system`, {
        username: [username],
      });

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to delete user bank account');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete user bank account');
    }
  },

  async toggleAutomatedFunding(
    userToken: string,
    userId: number,
    autofund: 'ACTIVE' | 'INACTIVE'
  ): Promise<void> {
    try {
      const usersResponse = await apiClient.get(`/all/user/infomation/admin/setting/${userToken}/secure`, {
        params: {
          role: 'ALL',
          status: 'ALL',
          search: '',
          adex: 1000,
          page: 1,
        },
      });

      if (!usersResponse.data?.all_users?.data) {
        throw new Error('Failed to fetch users');
      }

      const user = usersResponse.data.all_users.data.find((u: AutomatedBankAccount) => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }

      const updateData = {
        user_id: userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        type: user.type,
        status: user.status,
        kyc: user.kyc,
        user_limit: user.user_limit || '1000',
        autofund,
      };

      const response = await apiClient.post(
        `/system/admin/edit/edituser/adex/adex/secure/boss/asd/asd/changes/of/key/url/${userToken}/secure`,
        updateData
      );

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to toggle automated funding');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to toggle automated funding');
    }
  },
};
