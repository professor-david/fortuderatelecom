import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';

export interface RechargeCardTransaction {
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
  check_balance?: string;
  username: string;
  created_at?: string;
  updated_at?: string;
}

export interface RechargeCardHistoryResponse {
  status: string;
  message: string;
  data: RechargeCardTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface RechargeCardHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const rechargeCardHistoryApi = {
  getRechargeCardHistory: async (
    userToken: string,
    filters: RechargeCardHistoryFilters = {}
  ): Promise<RechargeCardHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));
      params.append('database_name', 'recharge_card');

      if (filters.search) params.append('search', filters.search);
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/all/data_recharge_cards/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return rechargeCardHistoryApi.parseBackendResponse(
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

  getRechargeCardTransactionDetails: async (
    userToken: string,
    transactionId: string
  ): Promise<RechargeCardTransaction> => {
    try {
      const response = await apiClient.get(`/recharge_card/trans/${transactionId}/secure`);
      return response.data.trans;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to load transaction');
    }
  },

  parseBackendResponse: (
    response: any,
    currentPage: number,
    perPage: number
  ): RechargeCardHistoryResponse => {
    const rechargeCardTransactions = response.recharge_card;

    if (rechargeCardTransactions && rechargeCardTransactions.data) {
      return {
        status: 'success',
        message: 'Recharge card history retrieved successfully',
        data: rechargeCardTransactions.data || [],
        total: rechargeCardTransactions.total || 0,
        current_page: rechargeCardTransactions.current_page || currentPage,
        per_page: rechargeCardTransactions.per_page || perPage,
        last_page: rechargeCardTransactions.last_page || 1,
      };
    }

    if (Array.isArray(rechargeCardTransactions)) {
      return {
        status: 'success',
        message: 'Recharge card history retrieved successfully',
        data: rechargeCardTransactions,
        total: rechargeCardTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(rechargeCardTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No recharge card transactions found',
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

  calculateTotalAmount: (transactions: RechargeCardTransaction[]): number =>
    transactions.reduce((total, transaction) => {
      const amount =
        typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : Number(transaction.amount);
      return total + (isNaN(amount) ? 0 : amount);
    }, 0),

  getTransactionStats: (transactions: RechargeCardTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter((t) => isTxFail(t.plan_status)).length;
    const totalAmount = rechargeCardHistoryApi.calculateTotalAmount(
      transactions.filter((t) => isTxSuccess(t.plan_status))
    );
    const totalQuantity = transactions
      .filter((t) => isTxSuccess(t.plan_status))
      .reduce((sum, t) => sum + (t.quantity || 0), 0);

    return {
      total,
      successful,
      pending,
      failed,
      totalAmount,
      totalQuantity,
      successRate: total > 0 ? (successful / total) * 100 : 0,
    };
  },
};

export default rechargeCardHistoryApi;
