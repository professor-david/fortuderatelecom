import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  toTxStatusParam,
  type FlagValue,
} from '../../constants/statusFlags';

export interface ElectricityTransaction {
  id: string | number;
  transid: string;
  disco_name: string;
  meter_type: string;
  amount: number | string;
  charges: number | string;
  meter_number: string;
  plan_date: string;
  plan_status: FlagValue;
  oldbal: number | string;
  newbal: number | string;
  system: string;
  username: string;
  customer_name?: string;
  customer_address?: string;
  token?: string;
  units?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ElectricityHistoryResponse {
  status: string;
  message: string;
  data: ElectricityTransaction[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface ElectricityHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const electricityHistoryApi = {
  getElectricityHistory: async (
    userToken: string,
    filters: ElectricityHistoryFilters = {}
  ): Promise<ElectricityHistoryResponse> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append('page', filters.page.toString());
      params.append('adex', (filters.per_page || 10).toString());
      params.append('status', toTxStatusParam(filters.status));

      if (filters.search) params.append('search', filters.search);
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);

      const queryString = params.toString();
      const url = `/system/all/electricitytrans/adex/${userToken}/secure${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);

      return electricityHistoryApi.parseBackendResponse(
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
  ): ElectricityHistoryResponse => {
    const billTransactions = response.bill_trans || response.electricity_trans;

    if (billTransactions && billTransactions.data) {
      return {
        status: 'success',
        message: 'Electricity history retrieved successfully',
        data: billTransactions.data || [],
        total: billTransactions.total || 0,
        current_page: billTransactions.current_page || currentPage,
        per_page: billTransactions.per_page || perPage,
        last_page: billTransactions.last_page || 1,
      };
    }

    if (Array.isArray(billTransactions)) {
      return {
        status: 'success',
        message: 'Electricity history retrieved successfully',
        data: billTransactions,
        total: billTransactions.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(billTransactions.length / perPage) || 1,
      };
    }

    return {
      status: 'success',
      message: 'No electricity transactions found',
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

  formatMeterNumber: (meterNumber: string): string => {
    if (!meterNumber) return '';
    return meterNumber;
  },

  formatMeterType: (meterType: string): string => {
    if (!meterType) return '';
    return meterType.charAt(0).toUpperCase() + meterType.slice(1).toLowerCase();
  },

  calculateTotalAmount: (transactions: ElectricityTransaction[]): number =>
    transactions.reduce((total, transaction) => {
      const amount =
        typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : Number(transaction.amount);
      return total + (amount || 0);
    }, 0),

  getTransactionStats: (transactions: ElectricityTransaction[]) => {
    const total = transactions.length;
    const successful = transactions.filter((t) => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter((t) => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter((t) => isTxFail(t.plan_status)).length;
    const totalAmount = electricityHistoryApi.calculateTotalAmount(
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

export default electricityHistoryApi;
