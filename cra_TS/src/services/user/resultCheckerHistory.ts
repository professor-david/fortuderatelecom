import { apiClient } from '../api-config';
import {
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';

export interface ResultCheckerTransaction {
  id: string | number;
  transid: string;
  username: string;
  amount: number | string;
  oldbal: number | string;
  newbal: number | string;
  plan_date: string;
  plan_status: FlagValue;
  exam_name: string;
  quantity: number | string;
  purchase_code: string;
  charges: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface ResultCheckerHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

export interface ResultCheckerHistoryResponse {
  status: string;
  message: string;
  data: ResultCheckerTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export const resultCheckerHistoryApi = {
  getResultCheckerHistory: async (
    userToken: string,
    filters: ResultCheckerHistoryFilters = {}
  ): Promise<ResultCheckerHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      params.append('database_name', 'result_trans');
      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', filters.search);
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/system/all/trans/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return resultCheckerHistoryApi.parseBackendResponse(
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
    backendData: any,
    currentPage: number,
    perPage: number
  ): ResultCheckerHistoryResponse => {
    const resultPagination = backendData.result_trans || {};

    if (resultPagination && resultPagination.data) {
      const mappedTransactions: ResultCheckerTransaction[] = (resultPagination.data || []).map(
        (transaction: any) => ({
          id: transaction.id,
          transid: transaction.transid || '',
          username: transaction.username || '',
          amount: parseFloat(transaction.amount) || 0,
          oldbal: parseFloat(transaction.oldbal) || 0,
          newbal: parseFloat(transaction.newbal) || 0,
          plan_date: transaction.plan_date || transaction.created_at || '',
          plan_status: transaction.plan_status ?? '0',
          exam_name: transaction.exam_name || '',
          quantity: parseInt(transaction.quantity, 10) || 0,
          purchase_code: transaction.purchase_code || '',
          charges: parseFloat(transaction.charges) || 0,
          created_at: transaction.created_at || '',
          updated_at: transaction.updated_at || '',
        })
      );

      return {
        status: 'success',
        message: 'Result checker history retrieved successfully',
        data: mappedTransactions,
        total: resultPagination.total || 0,
        current_page: resultPagination.current_page || currentPage,
        per_page: resultPagination.per_page || perPage,
        last_page: resultPagination.last_page || 1,
      };
    }

    if (Array.isArray(resultPagination)) {
      return {
        status: 'success',
        message: 'Result checker history retrieved successfully',
        data: resultPagination,
        total: resultPagination.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(resultPagination.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No result checker transactions found',
      data: [],
      total: 0,
      current_page: currentPage,
      per_page: perPage,
      last_page: 1,
    };
  },

  formatCurrency: (amount: number | string): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numAmount || 0);
  },

  formatDate: (dateString: string): string => {
    if (!dateString) return 'N/A';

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
};

export default resultCheckerHistoryApi;
