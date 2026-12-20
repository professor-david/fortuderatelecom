import { apiClient } from '../api-config';
import {
  getTxStatusColor,
  getTxStatusLabel,
  toTxStatusParam,
  toTxStatusString,
  type FlagValue,
  type TxStatusColor,
} from '../../constants/statusFlags';

export interface AirtimeCashTransaction {
  id: number;
  username: string;
  network: string;
  sender_number: string;
  amount: number | string;
  amount_credit: number | string;
  oldbal: number | string;
  newbal: number | string;
  transid: string;
  plan_date: string;
  plan_status: FlagValue;
  payment_type: string;
  system: string;
}

export interface AirtimeCashTransactionFilters {
  username?: string;
  plan_status?: string | number;
}

export interface AirtimeCashTransactionResponse {
  data: AirtimeCashTransaction[];
  total: number;
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

class AirtimeCashTransactionsService {
  private getUserToken(): string {
    return localStorage.getItem('accessToken') || '';
  }

  async getAirtimeCashTransactions(
    filters: AirtimeCashTransactionFilters = {},
    page: number = 1,
    limit: number = 25
  ): Promise<AirtimeCashTransactionResponse> {
    try {
      const params = new URLSearchParams();
      params.append('adex', limit.toString());
      params.append('page', page.toString());
      params.append('status', toTxStatusParam(filters.plan_status ?? 'ALL'));
      params.append('database_name', 'cash_trans');

      if (filters.username) {
        params.append('search', filters.username);
      }

      const response = await apiClient.get(
        `/admin/adex/all/trans/${this.getUserToken()}/secure?${params.toString()}`
      );

      return {
        data: response.data.cash_trans?.data || [],
        total: response.data.cash_trans?.total || 0,
      };
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Failed to fetch airtime to cash transactions'
      );
    }
  }

  async updateAirtimeCashTransactionStatus(
    transid: string,
    status: string | number
  ): Promise<void> {
    try {
      await apiClient.post(`/cash/data/${this.getUserToken()}/secure`, {
        transid,
        plan_status: toTxStatusString(status),
      });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Failed to update airtime to cash transaction status'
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
}

export default new AirtimeCashTransactionsService();
