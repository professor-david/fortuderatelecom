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

export interface AirtimeTransaction {
  id: string | number;
  transid: string;
  network: string;
  network_type: string;
  amount: number | string;
  plan_phone: string;
  plan_date: string;
  plan_status: FlagValue;
  oldbal: number | string;
  newbal: number | string;
  system: string;
  wallet?: string;
  api_response?: string | null;
  username: string;
  discount?: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface AirtimeHistoryResponse {
  status: string;
  message: string;
  data: AirtimeTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface AirtimeHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const airtimeHistoryApi = {
  getAirtimeHistory: async (
    userToken: string,
    filters: AirtimeHistoryFilters = {}
  ): Promise<AirtimeHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', normalizeSearchQuery(filters.search));
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/system/all/airtime/trans/adex/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return airtimeHistoryApi.parseBackendResponse(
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
  ): AirtimeHistoryResponse => {
    const airtimeTransactions = response.airtime_trans;

    if (airtimeTransactions && airtimeTransactions.data) {
      return {
        status: 'success',
        message: 'Airtime history retrieved successfully',
        data: airtimeTransactions.data || [],
        total: airtimeTransactions.total || 0,
        current_page: airtimeTransactions.current_page || currentPage,
        per_page: airtimeTransactions.per_page || perPage,
        last_page: airtimeTransactions.last_page || 1,
      };
    }

    if (Array.isArray(airtimeTransactions)) {
      return {
        status: 'success',
        message: 'Airtime history retrieved successfully',
        data: airtimeTransactions,
        total: airtimeTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(airtimeTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No airtime transactions found',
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
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11 && cleaned.startsWith('0')) {
      return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
    }
    if (cleaned.length === 13 && cleaned.startsWith('234')) {
      return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`;
    }
    return phone;
  },

  /**
   * Admin airtime_discount rate (e.g. 99) is the % of face value the user is debited.
   * Example: rate 99 on ₦100 → charged ₦99, savings ₦1.
   * Backend stores that charged amount in the `discount` column.
   */
  getChargedAmountFromRate: (faceAmount: number | string, ratePercent: number | string): number => {
    const amount = typeof faceAmount === 'string' ? parseFloat(faceAmount) : Number(faceAmount);
    const rate = typeof ratePercent === 'string' ? parseFloat(ratePercent) : Number(ratePercent);
    if (isNaN(amount) || isNaN(rate) || amount <= 0 || rate <= 0) return 0;
    return (amount / 100) * rate;
  },

  getSavingsFromRate: (faceAmount: number | string, ratePercent: number | string): number => {
    const amount = typeof faceAmount === 'string' ? parseFloat(faceAmount) : Number(faceAmount);
    const charged = airtimeHistoryApi.getChargedAmountFromRate(faceAmount, ratePercent);
    if (isNaN(amount) || amount <= 0) return 0;
    return Math.max(0, amount - charged);
  },

  /** `discount` column = amount debited; savings = face amount − debited */
  getSavingsFromTransaction: (
    faceAmount: number | string | undefined,
    chargedAmount: number | string | undefined
  ): number => {
    const amount = typeof faceAmount === 'string' ? parseFloat(faceAmount) : Number(faceAmount);
    const charged =
      typeof chargedAmount === 'string' ? parseFloat(chargedAmount) : Number(chargedAmount);
    if (isNaN(amount) || isNaN(charged)) return 0;
    return Math.max(0, amount - charged);
  },

  calculateTotalAmount: (transactions: AirtimeTransaction[]): number =>
    transactions.reduce((total, transaction) => {
      const amount =
        typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : Number(transaction.amount);
      return total + (amount || 0);
    }, 0),

  getTransactionStats: (transactions: AirtimeTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter((t) => isTxFail(t.plan_status)).length;
    const totalAmount = airtimeHistoryApi.calculateTotalAmount(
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

export default airtimeHistoryApi;
