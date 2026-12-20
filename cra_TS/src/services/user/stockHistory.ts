import { apiClient } from '../api-config';
import {
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';
import { normalizeSearchQuery } from '../../utils/phoneSearch';

export interface StockTransaction {
  id: string | number;
  transid: string;
  network: string;
  network_type: string;
  plan_name: string;
  amount: number | string;
  plan_phone: string;
  plan_date: string;
  plan_status: FlagValue;
  oldbal: number | string;
  newbal: number | string;
  system: string;
  wallet: string;
  api_response?: string | null;
  message?: string | null;
  username: string;
  created_at?: string;
  updated_at?: string;
}

export interface StockHistoryResponse {
  status: string;
  message: string;
  data: StockTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface StockHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
}

const stockHistoryApi = {
  getStockHistory: async (
    userToken: string,
    filters: StockHistoryFilters = {}
  ): Promise<StockHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', normalizeSearchQuery(filters.search));

      const queryString = params.toString();
      const url = `/system/all/stock/trans/adex/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return stockHistoryApi.parseBackendResponse(
        response.data,
        filters.page || 1,
        filters.per_page || 10
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Session expired. Please login again.');
      }
      throw new Error(error.response?.data?.message || error.message || 'Network error occurred');
    }
  },

  parseBackendResponse: (
    response: any,
    currentPage: number,
    perPage: number
  ): StockHistoryResponse => {
    const stockTransactions = response.data_trans;

    if (stockTransactions && stockTransactions.data) {
      return {
        status: 'success',
        message: 'Stock history retrieved successfully',
        data: stockTransactions.data || [],
        total: stockTransactions.total || 0,
        current_page: stockTransactions.current_page || currentPage,
        per_page: stockTransactions.per_page || perPage,
        last_page: stockTransactions.last_page || 1,
      };
    }

    if (Array.isArray(stockTransactions)) {
      return {
        status: 'success',
        message: 'Stock history retrieved successfully',
        data: stockTransactions,
        total: stockTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(stockTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No stock transactions found',
      data: [],
      total: 0,
      current_page: currentPage,
      per_page: perPage,
      last_page: 1,
    };
  },

  getStatusText: (status: FlagValue): string => {
    switch (toFlagString(status)) {
      case '1':
        return 'Successful';
      case '0':
        return 'Processing';
      case '2':
        return 'Failed';
      default:
        return 'Unknown';
    }
  },

  formatCurrency: (amount: number | string): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(numAmount || 0);
  },

  formatDate: (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  },
};

export default stockHistoryApi;
