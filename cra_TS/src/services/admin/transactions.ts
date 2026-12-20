import { apiClient } from '../api-config';
import {
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  toFlagString,
  type FlagValue,
  toTxStatusParam,
} from '../../constants/statusFlags';

// Types
export interface Transaction {
  id: number;
  username: string;
  amount: number;
  message: string;
  oldbal: number;
  newbal: number;
  adex_date: string;
  plan_status: string | number;
  transid: string;
  role: string;
  created_at?: string;
  updated_at?: string;
}

export interface TransactionFilters {
  username?: string;
  role?: string;
  plan_status?: FlagValue;
  date_from?: string;
  date_to?: string;
  amount_min?: number;
  amount_max?: number;
}

export interface TransactionStats {
  total_transactions: number;
  total_amount: number;
  successful_transactions: number;
  failed_transactions: number;
  pending_transactions: number;
}

// Service
const transactionsService = {
  // Get all transactions with optional filters
  getTransactions: async (filters?: TransactionFilters, page: number = 1, limit: number = 50) => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const params = new URLSearchParams();
      
      if (filters?.username) params.append('search', filters.username);
      if (filters?.plan_status !== undefined) {
        params.append('status', toTxStatusParam(filters.plan_status));
      } else {
        params.append('status', 'ALL');
      }
      
      params.append('adex', limit.toString());
      params.append('page', page.toString());

      const response = await apiClient.get(`/admin/all/transaction/history/${userToken}/secure?${params.toString()}`);
      
      // Transform the response to match our expected format
      const data = response.data.all_summary?.data || [];
      const total = response.data.all_summary?.total || 0;
      
      return {
        data,
        total,
        current_page: response.data.all_summary?.current_page || 1,
        per_page: response.data.all_summary?.per_page || limit,
        last_page: response.data.all_summary?.last_page || 1
      };
    } catch (error: any) {
      console.error('❌ [Transactions] Error fetching transactions:', error);
      throw new Error(error.response?.data?.message || 'Error fetching transactions');
    }
  },

  // Get transaction by ID
  getTransaction: async (id: string) => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const response = await apiClient.get(`/admin/transactions/${id}/${userToken}/secure`);
      return response.data;
    } catch (error: any) {
      console.error('❌ [Transactions] Error fetching transaction:', error);
      throw new Error(error.response?.data?.message || 'Error fetching transaction');
    }
  },

  // Get transaction statistics
  getTransactionStats: async (filters?: TransactionFilters) => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      // For now, we'll calculate stats from the transactions data
      // In the future, we can create a dedicated stats endpoint
      const allTransactions = await transactionsService.getTransactions(filters, 1, 1000);
      
      const total_transactions = allTransactions.total;
      const total_amount = allTransactions.data.reduce((sum: number, transaction: Transaction) => sum + Number(transaction.amount), 0);
      const successful_transactions = allTransactions.data.filter((t: Transaction) =>
        isTxSuccess(t.plan_status)
      ).length;
      const failed_transactions = allTransactions.data.filter((t: Transaction) =>
        isTxFail(t.plan_status)
      ).length;
      const pending_transactions = allTransactions.data.filter((t: Transaction) =>
        isTxProcessing(t.plan_status)
      ).length;

      return {
        total_transactions,
        total_amount,
        successful_transactions,
        failed_transactions,
        pending_transactions
      };
    } catch (error: any) {
      console.error('❌ [Transactions] Error fetching transaction stats:', error);
      throw new Error(error.response?.data?.message || 'Error fetching transaction statistics');
    }
  },

  // Update transaction status
  updateTransactionStatus: async (id: string, plan_status: number) => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const response = await apiClient.post(`/admin/transactions/status/${id}/${userToken}/secure`, {
        plan_status
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ [Transactions] Error updating transaction status:', error);
      throw new Error(error.response?.data?.message || 'Error updating transaction status');
    }
  },

  // Delete transaction
  deleteTransaction: async (id: string) => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const response = await apiClient.delete(`/admin/transactions/${id}/${userToken}/secure`);
      return response.data;
    } catch (error: any) {
      console.error('❌ [Transactions] Error deleting transaction:', error);
      throw new Error(error.response?.data?.message || 'Error deleting transaction');
    }
  },

  // Bulk delete transactions
  deleteTransactions: async (ids: string[]) => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const response = await apiClient.post(`/admin/transactions/bulk-delete/${userToken}/secure`, {
        ids
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ [Transactions] Error bulk deleting transactions:', error);
      throw new Error(error.response?.data?.message || 'Error deleting transactions');
    }
  },

  // Export transactions
  exportTransactions: async (filters?: TransactionFilters, format: 'csv' | 'excel' = 'csv') => {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const params = new URLSearchParams({ format });
      if (filters?.username) params.append('search', filters.username);
      if (filters?.plan_status !== undefined) {
        params.append('status', toTxStatusParam(filters.plan_status));
      } else {
        params.append('status', 'ALL');
      }
      if (filters?.role) params.append('role', filters.role);
      if (filters?.date_from) params.append('date_from', filters.date_from);
      if (filters?.date_to) params.append('date_to', filters.date_to);
      if (filters?.amount_min !== undefined) params.append('amount_min', String(filters.amount_min));
      if (filters?.amount_max !== undefined) params.append('amount_max', String(filters.amount_max));

      const response = await apiClient.get(`/admin/transactions/export/${userToken}/secure?${params}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ [Transactions] Error exporting transactions:', error);
      throw new Error(error.response?.data?.message || 'Error exporting transactions');
    }
  },

  // Get role options
  getRoleOptions: () => [
    { value: 'ADMIN', label: 'Admin' },
    { value: 'SMART', label: 'Smart' },
    { value: 'AGENT', label: 'Agent' },
    { value: 'AWUF', label: 'Awuf' },
    { value: 'API', label: 'API' },
    { value: 'SPECIAL', label: 'Special' }
  ],

  // Get status options
  getStatusOptions: () => [
    { value: 0, label: 'Processing', color: 'warning' },
    { value: 1, label: 'Successful', color: 'success' },
    { value: 2, label: 'Failed', color: 'error' }
  ],

  // Format amount
  formatAmount: (amount: number | string | null | undefined) => {
    const num = parseFloat(String(amount ?? 0));
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(Number.isNaN(num) ? 0 : num);
  },

  // Format date
  formatDate: (dateString: string) => {
    if (!dateString) return 'N/A';
    
    // Fix common date format issues
    let fixedDateString = dateString;
    
    // Fix invalid time format (e.g., "2025-09-18 30:47:06" -> "2025-09-18 06:47:06")
    const timeFixRegex = /(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2}):(\d{2})/;
    const timeMatch = dateString.match(timeFixRegex);
    if (timeMatch) {
      let [, date, , ,] = timeMatch;
      const hours = timeMatch[2];
      const minutes = timeMatch[3];
      const seconds = timeMatch[4];
      let fixedHours = parseInt(hours);
      
      // If hours > 23, adjust the date and time
      if (fixedHours > 23) {
        const dateObj = new Date(date);
        dateObj.setDate(dateObj.getDate() + Math.floor(fixedHours / 24));
        fixedHours %= 24;
        date = dateObj.toISOString().split('T')[0];
      }
      
      fixedDateString = `${date} ${fixedHours.toString().padStart(2, '0')}:${minutes}:${seconds}`;
    }
    
    const date = new Date(fixedDateString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      // Try alternative parsing methods
      const altDate = new Date(dateString.replace(/-/g, '/'));
      if (!isNaN(altDate.getTime())) {
        return altDate.toLocaleString('en-NG', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
      return 'Invalid Date';
    }
    
    return date.toLocaleString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  // Get status color (handles string or number from API)
  getStatusColor: (status: FlagValue) => {
    const code = toFlagString(status);
    switch (code) {
      case '0':
        return 'warning';
      case '1':
        return 'success';
      case '2':
        return 'error';
      default:
        return 'default';
    }
  },

  // Get status label (handles string or number from API)
  getStatusLabel: (status: FlagValue) => {
    const code = toFlagString(status);
    switch (code) {
      case '0':
        return 'Processing';
      case '1':
        return 'Successful';
      case '2':
        return 'Failed';
      default:
        return 'Unknown';
    }
  }
};

export default transactionsService;
