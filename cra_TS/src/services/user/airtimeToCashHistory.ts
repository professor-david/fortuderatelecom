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

export interface AirtimeToCashTransaction {
  id: string | number;
  transid: string;
  network: string;
  sender_number: string;
  amount: number | string;
  amount_credit: number | string;
  payment_type: string;
  plan_date: string;
  plan_status: FlagValue;
  oldbal: number | string;
  newbal: number | string;
  system: string;
  username: string;
  created_at?: string;
  updated_at?: string;
}

export interface AirtimeToCashHistoryResponse {
  status: string;
  message: string;
  data: AirtimeToCashTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface AirtimeToCashHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const airtimeToCashHistoryApi = {
  getAirtimeToCashHistory: async (
    userToken: string,
    filters: AirtimeToCashHistoryFilters = {}
  ): Promise<AirtimeToCashHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      params.append('database_name', 'cash_trans');
      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', normalizeSearchQuery(filters.search));
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/system/all/trans/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return airtimeToCashHistoryApi.parseBackendResponse(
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

  getAirtimeToCashTransactionDetails: async (
    userToken: string,
    transactionId: string
  ): Promise<AirtimeToCashTransaction> => {
    try {
      const response = await apiClient.get(`/airtimecash/trans/${transactionId}/secure`);
      return response.data.trans;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to load transaction');
    }
  },

  parseBackendResponse: (
    response: any,
    currentPage: number,
    perPage: number
  ): AirtimeToCashHistoryResponse => {
    const cashTransactions = response.cash_trans;

    if (cashTransactions && cashTransactions.data) {
      return {
        status: 'success',
        message: 'Airtime to cash history retrieved successfully',
        data: cashTransactions.data || [],
        total: cashTransactions.total || 0,
        current_page: cashTransactions.current_page || currentPage,
        per_page: cashTransactions.per_page || perPage,
        last_page: cashTransactions.last_page || 1,
      };
    }

    if (Array.isArray(cashTransactions)) {
      return {
        status: 'success',
        message: 'Airtime to cash history retrieved successfully',
        data: cashTransactions,
        total: cashTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(cashTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No airtime to cash transactions found',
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

  formatPhoneNumber: (phone: string): string => {
    if (!phone) return '';
    return phone;
  },

  calculateTotalAmount: (transactions: AirtimeToCashTransaction[]): number =>
    transactions.reduce((total, transaction) => {
      const amount =
        typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : Number(transaction.amount);
      return total + (amount || 0);
    }, 0),

  getTransactionStats: (transactions: AirtimeToCashTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter((t) => isTxFail(t.plan_status)).length;
    const totalAmount = airtimeToCashHistoryApi.calculateTotalAmount(
      transactions.filter((t) => isTxSuccess(t.plan_status))
    );

    return {
      total,
      successful,
      pending,
      failed,
      totalAmount,
      successRate: total > 0 ? (successful / total) * 100 : 0,
    };
  },
};

export default airtimeToCashHistoryApi;
