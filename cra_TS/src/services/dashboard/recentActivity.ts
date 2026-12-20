import dataHistoryApi, { DataTransaction } from '../user/dataHistory';
import airtimeHistoryApi, { AirtimeTransaction } from '../user/airtimeHistory';
import {
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  type FlagValue,
} from '../../constants/statusFlags';

// Types for recent activity
export interface RecentActivityItem {
  id: string;
  service: string;
  serviceIcon: string;
  description: string;
  amount: number;
  status: 'success' | 'pending' | 'failed';
  date: string;
  recipient?: string;
  reference?: string;
}

export interface RecentActivityResponse {
  status: string;
  data: RecentActivityItem[];
}

// Recent activity service
const recentActivityApi = {
  // Get recent activity (last 10 transactions across all services)
  getRecentActivity: async (userToken: string): Promise<RecentActivityResponse> => {
    try {
      const [dataResponse, airtimeResponse] = await Promise.allSettled([
        dataHistoryApi.getDataHistory(userToken, { per_page: 5, page: 1 }),
        airtimeHistoryApi.getAirtimeHistory(userToken, { per_page: 5, page: 1 }),
      ]);

      const dataTransactions = dataResponse.status === 'fulfilled' ? dataResponse.value.data : [];
      const airtimeTransactions = airtimeResponse.status === 'fulfilled' ? airtimeResponse.value.data : [];

      const recentActivity = recentActivityApi.formatRecentActivity({
        data: dataTransactions,
        airtime: airtimeTransactions,
      });

      return {
        status: 'success',
        data: recentActivity,
      };
    } catch (error) {
      console.error('❌ [RecentActivity] Failed to get recent activity:', error);
      return {
        status: 'error',
        data: [],
      };
    }
  },

  formatRecentActivity: (transactions: {
    data: DataTransaction[];
    airtime: AirtimeTransaction[];
  }): RecentActivityItem[] => {
    const allTransactions: RecentActivityItem[] = [];

    transactions.data.forEach((transaction) => {
      allTransactions.push({
        id: `data-${transaction.id}`,
        service: 'Data',
        serviceIcon: '📱',
        description: `${transaction.plan_name} - ${transaction.network}`,
        amount: typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : transaction.amount,
        status: recentActivityApi.getStatusFromCode(transaction.plan_status),
        date: transaction.plan_date,
        recipient: transaction.plan_phone,
        reference: transaction.transid,
      });
    });

    transactions.airtime.forEach((transaction) => {
      allTransactions.push({
        id: `airtime-${transaction.id}`,
        service: 'Airtime',
        serviceIcon: '📞',
        description: `₦${transaction.amount} ${transaction.network} Airtime`,
        amount: typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : transaction.amount,
        status: recentActivityApi.getStatusFromCode(transaction.plan_status),
        date: transaction.plan_date,
        recipient: transaction.plan_phone,
        reference: transaction.transid,
      });
    });

    return allTransactions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  },

  getStatusFromCode: (statusCode: FlagValue): 'success' | 'pending' | 'failed' => {
    if (isTxSuccess(statusCode)) return 'success';
    if (isTxFail(statusCode)) return 'failed';
    if (isTxProcessing(statusCode)) return 'pending';
    return 'pending';
  },

  getStatusColor: (status: 'success' | 'pending' | 'failed'): string => {
    switch (status) {
      case 'success':
        return 'success.main';
      case 'pending':
        return 'warning.main';
      case 'failed':
        return 'error.main';
      default:
        return 'text.secondary';
    }
  },

  getStatusIcon: (status: 'success' | 'pending' | 'failed'): string => {
    switch (status) {
      case 'success':
        return '✅';
      case 'pending':
        return '⏳';
      case 'failed':
        return '❌';
      default:
        return '⏳';
    }
  },

  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  },

  formatDate: (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return diffInMinutes <= 1 ? 'Just now' : `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-NG', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    }
  },
};

export default recentActivityApi;
