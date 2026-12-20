import { apiClient } from '../api-config';
import {
  getTxStatusColor,
  getTxStatusLabel,
  toTxStatusParam,
  toTxStatusString,
  type FlagValue,
  type TxStatusColor,
} from '../../constants/statusFlags';

export interface RechargeCardTransaction {
  id: number;
  username: string;
  network: string;
  plan_name: string;
  card_name: string;
  plan_type: string;
  load_pin: string;
  amount: number | string;
  oldbal: number | string;
  newbal: number | string;
  transid: string;
  plan_date: string;
  plan_status: FlagValue;
  system: string;
  quantity: number | string;
}

export interface RechargeCardTransactionFilters {
  username?: string;
  plan_status?: string | number;
}

export interface RechargeCardTransactionResponse {
  data: RechargeCardTransaction[];
  total: number;
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

class RechargeCardTransactionsService {
  private getUserToken(): string {
    return localStorage.getItem('accessToken') || '';
  }

  async getRechargeCardTransactions(
    filters: RechargeCardTransactionFilters = {},
    page: number = 1,
    limit: number = 25
  ): Promise<RechargeCardTransactionResponse> {
    try {
      const params = new URLSearchParams();
      params.append('adex', limit.toString());
      params.append('page', page.toString());
      params.append('status', toTxStatusParam(filters.plan_status ?? 'ALL'));
      params.append('database_name', 'recharge_card');

      if (filters.username) {
        params.append('search', filters.username);
      }

      const response = await apiClient.get(
        `/admin/adex/all/trans/${this.getUserToken()}/secure?${params.toString()}`
      );

      return {
        data: response.data.recharge_card?.data || [],
        total: response.data.recharge_card?.total || 0,
      };
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Failed to fetch recharge card transactions'
      );
    }
  }

  async updateRechargeCardTransactionStatus(
    transid: string,
    status: string | number
  ): Promise<void> {
    try {
      await apiClient.post(`/admin/recharge_card_refund/${this.getUserToken()}/secure`, {
        transid,
        plan_status: toTxStatusString(status),
      });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Failed to update recharge card transaction status'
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

export default new RechargeCardTransactionsService();
