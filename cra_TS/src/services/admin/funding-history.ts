import { apiClient } from '../api-config';
import {
  getTxStatusColor,
  getTxStatusLabel,
  toTxStatusParam,
  type FlagValue,
  type TxStatusColor,
} from '../../constants/statusFlags';

export interface FundingTransaction {
  id: string | number;
  transid: string;
  username: string;
  amount: number | string;
  oldbal: number | string;
  newbal: number | string;
  date: string;
  status: FlagValue;
  wallet_type: string;
  type: string;
  credit_by: string;
  charges: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface FundingHistoryResponse {
  deposit_trans: {
    data: FundingTransaction[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface FundingHistoryFilters {
  search?: string;
  status?: string | number;
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

class FundingHistoryService {
  private getUserToken(): string {
    return localStorage.getItem('accessToken') || '';
  }

  async getFundingHistory(
    filters: FundingHistoryFilters = {},
    page: number = 1,
    limit: number = 25
  ): Promise<FundingHistoryResponse> {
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
            adex: limit,
            page,
          },
        }
      );

      if (response.data?.deposit_trans) {
        return response.data;
      }
      throw new Error('Failed to fetch funding history');
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to view funding history');
      }
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch funding history');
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

  getPaymentReference(transaction: FundingTransaction): { ref: string; provider: string | null } {
    const transid = (transaction.transid || '').trim();
    const creditBy = (transaction.credit_by || '').trim().toLowerCase();

    let provider: string | null = null;
    if (creditBy === 'payvessel') {
      provider = 'Payvessel';
    } else if (creditBy === 'virjupay') {
      provider = 'VirjuPay';
    }

    return { ref: transid && transid !== '0' ? transid : '—', provider };
  }
}

export default new FundingHistoryService();
