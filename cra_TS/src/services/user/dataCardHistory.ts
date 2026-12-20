import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';

export interface DataCardTransaction {
  id: string | number;
  transid: string;
  network: string;
  plan_name: string;
  plan_type: string;
  amount: number | string;
  quantity: number;
  card_name: string;
  plan_date: string;
  plan_status: FlagValue;
  oldbal: number | string;
  newbal: number | string;
  system: string;
  load_pin: string;
  check_balance: string;
  username: string;
  created_at?: string;
  updated_at?: string;
}

export interface DataCardHistoryResponse {
  status: string;
  message: string;
  data: DataCardTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface DataCardHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const dataCardHistoryApi = {
  getDataCardHistory: async (
    userToken: string,
    filters: DataCardHistoryFilters = {}
  ): Promise<DataCardHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));
      params.append('database_name', 'data_card');

      if (filters.search) params.append('search', filters.search);
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/all/data_recharge_cards/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return dataCardHistoryApi.parseBackendResponse(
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

  getDataCardTransactionDetails: async (
    userToken: string,
    transactionId: string
  ): Promise<DataCardTransaction> => {
    try {
      const response = await apiClient.get(`/data_card/trans/${transactionId}/secure`);

      if (response.data?.trans) {
        return response.data.trans;
      }

      throw new Error(response.data?.message || 'Data card transaction not found');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to load transaction');
    }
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

  getStatusColor: (status: FlagValue): 'success' | 'warning' | 'error' | 'default' => {
    switch (toFlagString(status)) {
      case '1':
        return 'success';
      case '0':
        return 'warning';
      case '2':
        return 'error';
      default:
        return 'default';
    }
  },

  formatCurrency: (amount: number | string): string => {
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(isNaN(numericAmount) ? 0 : numericAmount);
  },

  formatDate: (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Invalid Date';
    }
  },

  formatDateForAPI: (date: Date): string => date.toISOString().split('T')[0],

  parseBackendResponse: (
    response: any,
    currentPage: number,
    perPage: number
  ): DataCardHistoryResponse => {
    const dataCardTransactions = response.data_card;

    if (dataCardTransactions && dataCardTransactions.data) {
      return {
        status: 'success',
        message: 'Data card history retrieved successfully',
        data: dataCardTransactions.data || [],
        total: dataCardTransactions.total || 0,
        current_page: dataCardTransactions.current_page || currentPage,
        per_page: dataCardTransactions.per_page || perPage,
        last_page: dataCardTransactions.last_page || 1,
      };
    }

    if (Array.isArray(dataCardTransactions)) {
      return {
        status: 'success',
        message: 'Data card history retrieved successfully',
        data: dataCardTransactions,
        total: dataCardTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(dataCardTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No data card history found',
      data: [],
      total: 0,
      current_page: currentPage,
      per_page: perPage,
      last_page: 1,
    };
  },

  getStats: (transactions: DataCardTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter((t) => isTxFail(t.plan_status)).length;
    return { total, successful, pending, failed };
  },
};

export default dataCardHistoryApi;
