import { apiClient } from '../api-config';
import {
  getTxStatusColor,
  getTxStatusLabel,
  toTxStatusParam,
  type FlagValue,
  type TxStatusColor,
} from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface StockTransaction {
  id: number;
  username: string;
  network: string;
  plan_name: string;
  plan_phone: string;
  amount: string | number;
  oldbal: string | number;
  newbal: string | number;
  transid: string;
  plan_date: string;
  plan_status: FlagValue;
  network_type?: string;
  wallet?: string;
  system?: string;
  api_response?: string;
}

export interface StockTransactionFilters {
  search?: string;
  page?: number;
  perPage?: number;
  status?: string | number;
}

export interface StockTransactionResponse {
  data_trans: {
    data: StockTransaction[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

// ----------------------------------------------------------------------

export const stockTransactionService = {
  getStockTransactions: async (
    filters: StockTransactionFilters = {}
  ): Promise<StockTransactionResponse> => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) throw new Error('No access token found');

    try {
      const response = await apiClient.get(`/admin/all/stock/trans/by/adex/${userToken}/secure`, {
        params: {
          search: filters.search || '',
          adex: filters.perPage || 25,
          page: filters.page || 1,
          status: toTxStatusParam(filters.status ?? 'ALL'),
        },
      });

      if (response.data?.data_trans) {
        return response.data;
      }
      throw new Error('Failed to fetch stock transactions');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch stock transactions');
    }
  },

  formatAmount(amount: number | string | null | undefined): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(parseAmount(amount));
  },

  formatDate(dateString: string): string {
    if (!dateString) return '—';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  },

  getStatusColor(status: FlagValue): TxStatusColor {
    return getTxStatusColor(status);
  },

  getStatusLabel(status: FlagValue): string {
    return getTxStatusLabel(status);
  },
};

export default stockTransactionService;
