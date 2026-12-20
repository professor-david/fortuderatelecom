import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';

export interface BulkSmsTransaction {
  id: string | number;
  transid: string;
  sender_name: string;
  message: string;
  amount: number | string;
  charges: number | string;
  numbers: string;
  plan_date: string;
  plan_status: FlagValue;
  oldbal: number | string;
  newbal: number | string;
  system: string;
  username: string;
  total_number?: number;
  total_correct_number?: number;
  total_wrong_number?: number;
  correct_number?: string;
  wrong_number?: string;
  per_sms_cost?: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface BulkSmsHistoryResponse {
  status: string;
  message: string;
  data: BulkSmsTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface BulkSmsHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const bulkSmsHistoryApi = {
  getBulkSmsHistory: async (
    userToken: string,
    filters: BulkSmsHistoryFilters = {}
  ): Promise<BulkSmsHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', filters.search);
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/system/all/bulksms/trans/adex/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return bulkSmsHistoryApi.parseBackendResponse(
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
  ): BulkSmsHistoryResponse => {
    const bulkSmsTransactions = response.bulksms_trans;

    if (bulkSmsTransactions && bulkSmsTransactions.data) {
      return {
        status: 'success',
        message: 'Bulk SMS history retrieved successfully',
        data: bulkSmsTransactions.data || [],
        total: bulkSmsTransactions.total || 0,
        current_page: bulkSmsTransactions.current_page || currentPage,
        per_page: bulkSmsTransactions.per_page || perPage,
        last_page: bulkSmsTransactions.last_page || 1,
      };
    }

    if (Array.isArray(bulkSmsTransactions)) {
      return {
        status: 'success',
        message: 'Bulk SMS history retrieved successfully',
        data: bulkSmsTransactions,
        total: bulkSmsTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(bulkSmsTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No bulk SMS transactions found',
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

  formatPhoneNumber: (phone: string): string => {
    if (!phone) return '';
    return phone;
  },

  formatPhoneNumbers: (phoneNumbers: string, maxDisplay: number = 3): string => {
    if (!phoneNumbers) return '';

    const numbers = phoneNumbers
      .split(',')
      .map((num) => num.trim())
      .filter((num) => num);

    if (numbers.length === 0) return '';
    if (numbers.length <= maxDisplay) {
      return numbers.join(', ');
    }

    const displayNumbers = numbers.slice(0, maxDisplay);
    const remaining = numbers.length - maxDisplay;
    return `${displayNumbers.join(', ')} (+${remaining} more)`;
  },

  countPhoneNumbers: (phoneNumbers: string): number => {
    if (!phoneNumbers) return 0;
    return phoneNumbers
      .split(',')
      .map((num) => num.trim())
      .filter((num) => num).length;
  },

  formatMessagePreview: (message: string, maxLength: number = 50): string => {
    if (!message) return '';
    if (message.length <= maxLength) return message;
    return `${message.substring(0, maxLength)}...`;
  },

  calculateSuccessRate: (transaction: BulkSmsTransaction): number => {
    const total = transaction.total_number || 0;
    const successful = transaction.total_correct_number || 0;

    if (total === 0) return 0;
    return Math.round((successful / total) * 100);
  },

  getDeliverySummary: (
    transaction: BulkSmsTransaction
  ): {
    total: number;
    successful: number;
    failed: number;
    successRate: number;
  } => {
    const total = transaction.total_number || bulkSmsHistoryApi.countPhoneNumbers(transaction.numbers);
    const successful = transaction.total_correct_number || 0;
    const failed = transaction.total_wrong_number || 0;
    const successRate = bulkSmsHistoryApi.calculateSuccessRate(transaction);

    return { total, successful, failed, successRate };
  },

  calculateTotalAmount: (transactions: BulkSmsTransaction[]): number =>
    transactions.reduce((total, transaction) => {
      const amount =
        typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : Number(transaction.amount);
      return total + (amount || 0);
    }, 0),

  calculateTotalSms: (transactions: BulkSmsTransaction[]): number =>
    transactions.reduce(
      (total, transaction) =>
        total + (transaction.total_number || bulkSmsHistoryApi.countPhoneNumbers(transaction.numbers)),
      0
    ),

  getTransactionStats: (transactions: BulkSmsTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter((t) => isTxFail(t.plan_status)).length;
    const totalAmount = bulkSmsHistoryApi.calculateTotalAmount(
      transactions.filter((t) => isTxSuccess(t.plan_status))
    );
    const totalSms = bulkSmsHistoryApi.calculateTotalSms(
      transactions.filter((t) => isTxSuccess(t.plan_status))
    );

    return {
      total,
      successful,
      pending,
      failed,
      totalAmount,
      totalSms,
      successRate: total > 0 ? (successful / total) * 100 : 0,
    };
  },
};

export default bulkSmsHistoryApi;
