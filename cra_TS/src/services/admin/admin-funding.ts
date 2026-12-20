import { apiClient } from '../api-config';
import {
  getTxStatusColor,
  getTxStatusLabel,
  toTxStatusParam,
  type FlagValue,
  type TxStatusColor,
} from '../../constants/statusFlags';

export const ADMIN_FUNDING_TYPE = 'Admin Funding';

export interface AdminFundingTransaction {
  id: number;
  username: string;
  amount: number | string;
  oldbal: number | string;
  newbal: number | string;
  wallet_type: string;
  type: string;
  credit_by: string;
  date: string;
  status: FlagValue;
  transid: string;
  charges: number | string;
}

export interface AdminFundingFilters {
  search?: string;
  status?: string | number;
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

const AUTO_FUND_CREDIT_BY = new Set([
  'payvessel',
  'virjupay',
  'user',
  'system',
]);

function isAdminFundingType(type?: string): boolean {
  return (type || '').trim().toLowerCase() === 'admin funding';
}

function isAdminFundingTransaction(transaction: { type?: string; credit_by?: string }): boolean {
  if (!isAdminFundingType(transaction.type)) {
    return false;
  }
  const creditBy = (transaction.credit_by || '').trim().toLowerCase();
  if (creditBy && AUTO_FUND_CREDIT_BY.has(creditBy)) {
    return false;
  }
  return true;
}

class AdminFundingService {
  private getUserToken(): string {
    return localStorage.getItem('accessToken') || '';
  }

  async getAdminFunding(
    filters: AdminFundingFilters = {},
    page: number = 1,
    limit: number = 25
  ): Promise<{ data: AdminFundingTransaction[]; total: number }> {
    const userToken = this.getUserToken();
    if (!userToken) {
      throw new Error('User authentication required');
    }

    try {
      const response = await apiClient.get(
        `/admin/all/deposit/trans/by/adex/${userToken}/secure`,
        {
          params: {
            status: toTxStatusParam(filters.status ?? 'ALL'),
            search: filters.search || '',
            fund_type: ADMIN_FUNDING_TYPE,
            adex: limit,
            page,
          },
        }
      );

      const depositTrans = response.data?.deposit_trans;
      if (!depositTrans) {
        throw new Error('Failed to fetch admin funding transactions');
      }

      const rows = (depositTrans.data || []).filter(isAdminFundingTransaction);

      return {
        data: rows,
        total: depositTrans.total ?? rows.length,
      };
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to view admin funding transactions');
      }
      if (error.response?.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to fetch admin funding transactions'
      );
    }
  }

  formatAmount(amount: number | string | null | undefined): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(parseAmount(amount));
  }

  formatDate(dateString: string): string {
    if (!dateString) return '—';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  getStatusLabel(status: FlagValue): string {
    return getTxStatusLabel(status);
  }

  getStatusColor(status: FlagValue): TxStatusColor {
    return getTxStatusColor(status);
  }

  getTransactionTypeLabel(type: string, creditBy: string): string {
    if (isAdminFundingType(type)) {
      return creditBy ? `Admin Funding (${creditBy})` : 'Admin Funding';
    }
    return type || 'Admin Funding';
  }
}

export default new AdminFundingService();
