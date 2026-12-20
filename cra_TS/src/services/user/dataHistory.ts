import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';
import { normalizeSearchQuery } from '../../utils/phoneSearch';

// Types for data history (matching backend database structure)
export interface DataTransaction {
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

export interface DataHistoryResponse {
  status: string;
  message: string;
  data: DataTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface DataHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const dataHistoryApi = {
  getDataHistory: async (
    userToken: string,
    filters: DataHistoryFilters = {}
  ): Promise<DataHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', normalizeSearchQuery(filters.search));
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/system/all/datatrans/adex/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return dataHistoryApi.parseBackendResponse(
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

  formatPhoneNumber: (phone: string): string => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11 && cleaned.startsWith('0')) {
      return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
    }
    if (cleaned.length === 13 && cleaned.startsWith('234')) {
      return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`;
    }
    return phone;
  },

  parseBackendResponse: (
    response: any,
    currentPage: number,
    perPage: number
  ): DataHistoryResponse => {
    const dataTransactions = response.data_trans;

    if (dataTransactions && dataTransactions.data) {
      return {
        status: 'success',
        message: 'Data history retrieved successfully',
        data: dataTransactions.data || [],
        total: dataTransactions.total || 0,
        current_page: dataTransactions.current_page || currentPage,
        per_page: dataTransactions.per_page || perPage,
        last_page: dataTransactions.last_page || 1,
      };
    }

    if (Array.isArray(dataTransactions)) {
      return {
        status: 'success',
        message: 'Data history retrieved successfully',
        data: dataTransactions,
        total: dataTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(dataTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No data history found',
      data: [],
      total: 0,
      current_page: currentPage,
      per_page: perPage,
      last_page: 1,
    };
  },

  getStats: (transactions: DataTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter((t) => isTxFail(t.plan_status)).length;
    return { total, successful, pending, failed };
  },
};

export default dataHistoryApi;
