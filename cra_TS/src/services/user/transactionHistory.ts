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

// Types for transaction history (matches backend message table structure)
export interface TransactionHistoryItem {
  id: string | number;
  transid: string;
  username: string;
  message: string;
  adex_date: string;
  plan_status: FlagValue;
  oldbal: number | string;
  newbal: number | string;
  amount?: number | string;
  role?: string; // bulksms, data, airtime, etc.
  created_at?: string;
  updated_at?: string;
}

export interface TransactionHistoryFilters {
  page?: number;
  per_page?: number;
  status?: FlagValue;
  search?: string;
  date_from?: string;
  date_to?: string;
}

export interface TransactionHistoryResponse {
  status: string;
  message: string;
  data: TransactionHistoryItem[];
  total: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

// Transaction history service
export const transactionHistoryApi = {
  // Get transaction history from message table
  getTransactionHistory: async (
    userToken: string,
    filters: TransactionHistoryFilters = {}
  ): Promise<TransactionHistoryResponse> => {
    console.log('📊 [TransactionHistory] Getting transaction history...');
    console.log('🔑 [TransactionHistory] Using token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');
    console.log('🔍 [TransactionHistory] Filters:', filters);

    try {
      // Build query parameters according to backend expectations
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page.toString());
      
      // Backend requires 'adex' parameter for pagination (defaults to 10)
      params.append('adex', (filters.per_page || 10).toString());
      
      // Backend expects 'ALL' for all statuses, or specific status number (0/1/2)
      const status = toTxStatusParam(filters.status);
      params.append('status', status);
      console.log('🔍 [TransactionHistory] Filtering by status:', status);
      
      if (filters.search) {
        // Normalize phone-like queries so 0806… / 234806… / 806… all match
        params.append('search', normalizeSearchQuery(filters.search));
      }

      const endpoint = `/system/all/history/adex/${userToken}/secure`;
      const url = params.toString() ? `${endpoint}?${params.toString()}` : endpoint;

      console.log('🌐 [TransactionHistory] Making request to:', url);

      const response = await apiClient.get(url);
      console.log('📡 [TransactionHistory] Response received:', response.data);

      // Parse the response - backend returns all_summary with Laravel pagination structure
      const parsedResponse = transactionHistoryApi.parseBackendResponse(
        response.data,
        filters.page || 1,
        filters.per_page || 10
      );

      console.log('🎯 [TransactionHistory] Final parsed response:', parsedResponse);
      return parsedResponse;

    } catch (error: any) {
      console.error('❌ [TransactionHistory] Error:', error);
      
      if (error.response?.status === 401) {
        throw new Error('Session expired. Please login again.');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Network error occurred');
    }
  },

  // Helper function to get status text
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

  // Helper function to get status color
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

  // Helper function to format date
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

  // Helper function to format currency
  formatCurrency: (amount: number | string): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '₦0.00';
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(numAmount);
  },

  // Helper function to extract transaction type from message
  getTransactionType: (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('data') || lowerMessage.includes('mb') || lowerMessage.includes('gb')) {
      return 'Data';
    } else if (lowerMessage.includes('airtime')) {
      return 'Airtime';
    } else if (lowerMessage.includes('cable') || lowerMessage.includes('dstv') || lowerMessage.includes('gotv') || lowerMessage.includes('startimes')) {
      return 'Cable';
    } else if (lowerMessage.includes('electricity') || lowerMessage.includes('bill') || lowerMessage.includes('meter')) {
      return 'Electricity';
    } else if (lowerMessage.includes('sms') || lowerMessage.includes('bulk')) {
      return 'Bulk SMS';
    } else if (lowerMessage.includes('deposit') || lowerMessage.includes('fund')) {
      return 'Deposit';
    } else {
      return 'Other';
    }
  },

  // Helper function to get transaction type icon
  getTransactionTypeIcon: (message: string): string => {
    const type = transactionHistoryApi.getTransactionType(message);
    
    switch (type) {
      case 'Data':
        return '📶';
      case 'Airtime':
        return '📱';
      case 'Cable':
        return '📺';
      case 'Electricity':
        return '⚡';
      case 'Bulk SMS':
        return '💬';
      case 'Deposit':
        return '💰';
      default:
        return '📋';
    }
  },

  // Get transaction statistics
  getTransactionStats: (transactions: TransactionHistoryItem[]) => {
    const total = transactions.length;
    const successful = transactions.filter(t => isTxSuccess(t.plan_status)).length;
    const pending = transactions.filter(t => isTxProcessing(t.plan_status)).length;
    const failed = transactions.filter(t => isTxFail(t.plan_status)).length;
    
    // Calculate total amount from successful transactions
    const totalAmount = transactions
      .filter(t => isTxSuccess(t.plan_status))
      .reduce((sum, t) => {
        // Extract amount from message if possible, or use amount field
        const amount = t.amount ? parseFloat(t.amount.toString()) : 0;
        return sum + amount;
      }, 0);

    return {
      total,
      successful,
      pending,
      failed,
      totalAmount,
      successRate: total > 0 ? (successful / total) * 100 : 0
    };
  },

  // Parse backend response to match our interface
  parseBackendResponse: (response: any, currentPage: number, perPage: number): TransactionHistoryResponse => {
    console.log('🔄 [TransactionHistory] Parsing backend response...');
    console.log('📦 [TransactionHistory] Raw backend data:', response);

    // Backend returns all_summary with Laravel pagination structure
    const allSummary = response.all_summary;

    if (allSummary && allSummary.data) {
      // Laravel pagination response
      console.log('🔍 [TransactionHistory] Found all_summary.data with length:', allSummary.data.length);
      console.log('🔍 [TransactionHistory] Sample data:', allSummary.data.slice(0, 2));
      
      return {
        status: 'success',
        message: 'Transaction history retrieved successfully',
        data: allSummary.data || [],
        total: allSummary.total || 0,
        current_page: allSummary.current_page || currentPage,
        per_page: allSummary.per_page || perPage,
        last_page: allSummary.last_page || 1
      };
    } else if (Array.isArray(allSummary)) {
      // Simple array response
      return {
        status: 'success',
        message: 'Transaction history retrieved successfully',
        data: allSummary,
        total: allSummary.length,
        current_page: currentPage,
        per_page: perPage,
        last_page: Math.ceil(allSummary.length / perPage)
      };
    } else {
      // Handle case where no transactions found
      console.log('⚠️ [TransactionHistory] No transaction history found or invalid format');
      console.log('🔍 [TransactionHistory] Response keys:', Object.keys(response));
      return {
        status: 'success',
        message: 'No transaction history found',
        data: [],
        total: 0,
        current_page: currentPage,
        per_page: perPage,
        last_page: 1
      };
    }
  },

  // Format date for API (YYYY-MM-DD)
  formatDateForAPI: (date: Date): string => {
    return date.toISOString().split('T')[0];
  },
};

export default transactionHistoryApi;
