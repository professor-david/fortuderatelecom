import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';

export interface ManualFundingTransaction {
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

export interface ManualFundingHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

export interface ManualFundingHistoryResponse {
  status: string;
  message: string;
  data: ManualFundingTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

const MANUAL_FUNDING_TYPES = [
  'manual funding',
  'bank transfer',
  'admin credit',
  'manual credit',
  'admin funding',
  'manual payment',
  'manual',
  'admin',
  'transfer',
];

export const manualFundingHistoryApi = {
  getManualFundingHistory: async (
    userToken: string,
    filters: ManualFundingHistoryFilters = {}
  ): Promise<ManualFundingHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', filters.search);

      const endpoint = `/system/all/deposit/trans/adex/${userToken}/secure`;
      const url = params.toString() ? `${endpoint}?${params.toString()}` : endpoint;

      const response = await apiClient.get(url);

      return manualFundingHistoryApi.parseBackendResponse(
        response.data,
        filters.page || 1,
        filters.per_page || 10
      );
    } catch (error: any) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        throw new Error('Authentication failed. Please login again.');
      }

      throw new Error(
        error.response?.data?.message || error.message || 'Failed to fetch manual funding history'
      );
    }
  },

  parseBackendResponse: (
    backendData: any,
    currentPage: number,
    perPage: number
  ): ManualFundingHistoryResponse => {
    try {
      const depositPagination = backendData.deposit_trans || {};
      const depositTransactions = depositPagination.data || [];

      const manualFundingTransactions = depositTransactions.filter((transaction: any) => {
        const type = (transaction.type || '').toLowerCase();
        const creditBy = (transaction.credit_by || '').toLowerCase();

        return (
          MANUAL_FUNDING_TYPES.some(
            (manualType) => type.includes(manualType) || creditBy.includes(manualType)
          ) ||
          creditBy === 'admin' ||
          type.includes('manual')
        );
      });

      const mappedTransactions: ManualFundingTransaction[] = manualFundingTransactions.map(
        (transaction: any) => ({
          id: transaction.id,
          transid: transaction.transid || '',
          username: transaction.username || '',
          amount: transaction.amount ?? 0,
          oldbal: transaction.oldbal ?? 0,
          newbal: transaction.newbal ?? 0,
          date: transaction.date || transaction.created_at || '',
          status: transaction.status,
          wallet_type: transaction.wallet_type || 'User Wallet',
          type: transaction.type || 'Manual Funding',
          credit_by: transaction.credit_by || 'Admin',
          charges: transaction.charges ?? 0,
          created_at: transaction.created_at || '',
          updated_at: transaction.updated_at || '',
        })
      );

      const total = mappedTransactions.length;
      const lastPage = Math.max(1, Math.ceil(total / perPage));

      return {
        status: 'success',
        message: 'Manual funding history retrieved successfully',
        data: mappedTransactions,
        total,
        current_page: currentPage,
        per_page: perPage,
        last_page: lastPage,
      };
    } catch (error: any) {
      return {
        status: 'error',
        message: 'Failed to parse manual funding history',
        data: [],
        total: 0,
        current_page: 1,
        per_page: 10,
        last_page: 1,
      };
    }
  },

  formatCurrency: (amount: number | string): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '₦0.00';
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numAmount);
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
    } catch (error) {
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

  getManualFundingTypeDisplay: (type: string): string => {
    if (!type) return 'Manual Funding';

    switch (type.toLowerCase()) {
      case 'manual':
      case 'manual_funding':
        return 'Manual Funding';
      case 'bank_transfer':
        return 'Bank Transfer';
      case 'deposit':
        return 'Deposit';
      default:
        return type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ');
    }
  },

  getStats: (transactions: ManualFundingTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.status)).length;
    const failed = transactions.filter((t) => isTxFail(t.status)).length;

    return { total, successful, pending, failed };
  },
};

export default manualFundingHistoryApi;
