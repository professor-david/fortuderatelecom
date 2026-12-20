import { apiClient } from '../api-config';
import { toTxStatusParam, type FlagValue } from '../../constants/statusFlags';

export interface ReferralWithdrawalTransaction {
  id: number;
  transid: string;
  username: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  amount: number | string;
  channel: string;
  status: FlagValue;
  bank: string | null;
  bank_name: string | null;
  bank_code: string | null;
  account_number: string | null;
  approved_by: string | null;
  admin_channel: string | null;
  approved_date: string | null;
  date: string | null;
}

export interface ReferralWithdrawalResponse {
  withdrawals: {
    data: ReferralWithdrawalTransaction[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface AdminReferralCommissionTransaction {
  id: number;
  username: string;
  from_username?: string;
  service?: string;
  transid: string;
  message: string;
  amount: number | string;
  oldbal: number | string;
  newbal: number | string;
  adex_date: string | null;
  plan_status: FlagValue;
  role?: string;
}

export interface AdminReferralCommissionResponse {
  commissions: {
    data: AdminReferralCommissionTransaction[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface ReferralWithdrawalFilters {
  search?: string;
  status?: string | number;
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

class ReferralWithdrawalService {
  private getUserToken(): string {
    return localStorage.getItem('accessToken') || '';
  }

  async getWithdrawals(
    filters: ReferralWithdrawalFilters = {},
    page: number = 1,
    limit: number = 25
  ): Promise<ReferralWithdrawalResponse> {
    const userToken = this.getUserToken();
    if (!userToken) {
      throw new Error('User authentication required');
    }

    try {
      const response = await apiClient.get(`/admin/referral/withdrawal/${userToken}/secure`, {
        params: {
          status: toTxStatusParam(filters.status ?? 'ALL'),
          search: filters.search || '',
          adex: limit,
          page,
        },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to load referral withdrawals');
    }
  }

  async getCommissionTransactions(
    filters: { search?: string } = {},
    page: number = 1,
    limit: number = 25
  ): Promise<AdminReferralCommissionResponse> {
    const userToken = this.getUserToken();
    if (!userToken) {
      throw new Error('User authentication required');
    }

    try {
      const response = await apiClient.get(
        `/admin/referral/commission-transaction/${userToken}/secure`,
        {
          params: {
            search: filters.search || '',
            adex: limit,
            page,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to load referral commissions'
      );
    }
  }

  async updateWithdrawal(
    transid: string,
    status: 1 | 2,
    adminChannel: 'wallet' | 'bank'
  ): Promise<string> {
    const userToken = this.getUserToken();
    if (!userToken) {
      throw new Error('User authentication required');
    }

    try {
      const response = await apiClient.post(`/admin/referral/withdrawal/${userToken}/secure`, {
        transid,
        status,
        admin_channel: adminChannel,
      });
      if (response.data?.status === 'success') {
        return response.data.message || 'Referral withdrawal updated';
      }
      throw new Error(response.data?.message || 'Failed to update referral withdrawal');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to update referral withdrawal');
    }
  }

  isPending(status: FlagValue): boolean {
    return String(status) === '0';
  }

  getStatusLabel(status: FlagValue): string {
    switch (String(status)) {
      case '0':
        return 'Pending';
      case '1':
        return 'Approved';
      case '2':
        return 'Declined';
      default:
        return 'Unknown';
    }
  }

  getStatusColor(status: FlagValue): 'warning' | 'success' | 'error' | 'default' {
    switch (String(status)) {
      case '0':
        return 'warning';
      case '1':
        return 'success';
      case '2':
        return 'error';
      default:
        return 'default';
    }
  }

  formatAmount(amount: number | string | null | undefined): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(parseAmount(amount));
  }

  formatDate(dateString?: string | null): string {
    if (!dateString) return '—';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
}

export default new ReferralWithdrawalService();
