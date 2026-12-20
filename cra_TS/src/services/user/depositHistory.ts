import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';

// Deposit transaction interface based on backend deposit table
export interface DepositTransaction {
  id: string | number;
  transid: string;
  username: string;
  amount: number | string;
  oldbal: number | string;
  newbal: number | string;
  date: string;
  status: FlagValue;
  wallet_type: string;
  type: string;
  credit_by: string;
  charges: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface DepositHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

export interface DepositHistoryResponse {
  status: string;
  message: string;
  data: DepositTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export const depositHistoryApi = {
  getDepositHistory: async (
    userToken: string,
    filters: DepositHistoryFilters = {}
  ): Promise<DepositHistoryResponse> => {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page.toString());

      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', filters.search);

      const endpoint = `/system/all/deposit/trans/adex/${userToken}/secure`;
      const url = params.toString() ? `${endpoint}?${params.toString()}` : endpoint;

      const response = await apiClient.get(url);

      return depositHistoryApi.parseBackendResponse(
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
  ): DepositHistoryResponse => {
    const depositTrans = response.deposit_trans;

    if (depositTrans && depositTrans.data) {
      return {
        status: 'success',
        message: 'Deposit history retrieved successfully',
        data: depositTrans.data || [],
        total: depositTrans.total || 0,
        current_page: depositTrans.current_page || currentPage,
        per_page: depositTrans.per_page || perPage,
        last_page: depositTrans.last_page || 1,
      };
    }

    if (Array.isArray(depositTrans)) {
      return {
        status: 'success',
        message: 'Deposit history retrieved successfully',
        data: depositTrans,
        total: depositTrans.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(depositTrans.length / perPage),
      };
    }

    return {
      status: 'success',
      message: 'No deposit history found',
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
    } catch (error) {
      return 'Invalid Date';
    }
  },

  formatCurrency: (amount: number | string): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '₦0.00';
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(numAmount);
  },

  getDepositTypeDisplay: (type: string): string => {
    switch ((type || '').toLowerCase()) {
      case 'manual':
        return 'Manual Deposit';
      case 'automatic':
        return 'Automatic Deposit';
      case 'bank_transfer':
        return 'Bank Transfer';
      case 'card':
        return 'Card Payment';
      case 'ussd':
        return 'USSD Payment';
      case 'transfer':
        return 'Transfer';
      default:
        return type || 'N/A';
    }
  },

  getWalletTypeDisplay: (walletType: string): string => {
    switch ((walletType || '').toLowerCase()) {
      case 'main':
        return 'Main Wallet';
      case 'bonus':
        return 'Bonus Wallet';
      case 'cashback':
        return 'Cashback Wallet';
      default:
        return walletType || 'N/A';
    }
  },

  getDepositStats: (deposits: DepositTransaction[]) => {
    const total = deposits.length;
    const successful = deposits.filter((d) => isTxSuccess(d.status)).length;
    const pending = deposits.filter((d) => isTxProcessing(d.status)).length;
    const failed = deposits.filter((d) => isTxFail(d.status)).length;

    const totalAmount = deposits
      .filter((d) => isTxSuccess(d.status))
      .reduce((sum, d) => {
        const amount = typeof d.amount === 'string' ? parseFloat(d.amount) : Number(d.amount);
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0);

    return {
      total,
      successful,
      pending,
      failed,
      totalAmount,
      successRate: total > 0 ? (successful / total) * 100 : 0,
    };
  },

  formatDateForAPI: (date: Date): string => date.toISOString().split('T')[0],
};

export default depositHistoryApi;
