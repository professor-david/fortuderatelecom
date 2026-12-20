import { apiClient } from '../api-config';
import dataHistoryApi, { DataTransaction } from './dataHistory';
import airtimeHistoryApi, { AirtimeTransaction } from './airtimeHistory';
import cableHistoryApi, { CableTransaction } from './cableHistory';
import electricityHistoryApi, { ElectricityTransaction } from './electricityHistory';
import bulkSmsHistoryApi, { BulkSmsTransaction } from './bulkSmsHistory';
import {
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  type FlagValue,
} from '../../constants/statusFlags';

// Types for transaction summary
export interface TransactionSummary {
  totalTransactions: number;
  totalAmount: number;
  successfulTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  successRate: number;
  totalSavings: number; // From discounts
}

export interface ServiceSummary extends TransactionSummary {
  serviceName: string;
  serviceIcon: string;
  recentTransactions: any[];
  topSpending: number;
  averageTransaction: number;
}

export interface MonthlyData {
  month: string;
  totalAmount: number;
  totalTransactions: number;
  successRate: number;
}

export interface DailySummary {
  date: string;
  amount: number;
  transactions: number;
}

export interface TransactionSummaryResponse {
  status: string;
  message: string;
  data: {
    overview: TransactionSummary;
    services: {
      data: ServiceSummary;
      airtime: ServiceSummary;
      cable: ServiceSummary;
      electricity: ServiceSummary;
      bulkSms: ServiceSummary;
    };
    monthlyData: MonthlyData[];
    dailySummary: DailySummary[];
    recentActivity: any[];
    topSpendingServices: { service: string; amount: number; percentage: number }[];
  };
}

export interface SummaryFilters {
  period?: '7d' | '30d' | '90d' | '1y' | 'all';
  dateFrom?: string;
  dateTo?: string;
}

// Transaction summary service
const transactionSummaryApi = {
  // Get comprehensive transaction summary
  getTransactionSummary: async (userToken: string, filters: SummaryFilters = {}): Promise<TransactionSummaryResponse> => {
    console.log('📊 [TransactionSummary] Getting transaction summary...');
    console.log('🔑 [TransactionSummary] Using token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');
    console.log('🔍 [TransactionSummary] Filters:', filters);

    try {
      // Fetch data from all services in parallel
      const [dataResponse, airtimeResponse, cableResponse, electricityResponse, bulkSmsResponse] = await Promise.allSettled([
        dataHistoryApi.getDataHistory(userToken, { per_page: 100, ...transactionSummaryApi.getDateFilters(filters) }),
        airtimeHistoryApi.getAirtimeHistory(userToken, { per_page: 100, ...transactionSummaryApi.getDateFilters(filters) }),
        cableHistoryApi.getCableHistory(userToken, { per_page: 100, ...transactionSummaryApi.getDateFilters(filters) }),
        electricityHistoryApi.getElectricityHistory(userToken, { per_page: 100, ...transactionSummaryApi.getDateFilters(filters) }),
        bulkSmsHistoryApi.getBulkSmsHistory(userToken, { per_page: 100, ...transactionSummaryApi.getDateFilters(filters) }),
      ]);

      // Extract successful responses
      const dataTransactions = dataResponse.status === 'fulfilled' ? dataResponse.value.data : [];
      const airtimeTransactions = airtimeResponse.status === 'fulfilled' ? airtimeResponse.value.data : [];
      const cableTransactions = cableResponse.status === 'fulfilled' ? cableResponse.value.data : [];
      const electricityTransactions = electricityResponse.status === 'fulfilled' ? electricityResponse.value.data : [];
      const bulkSmsTransactions = bulkSmsResponse.status === 'fulfilled' ? bulkSmsResponse.value.data : [];

      console.log('✅ [TransactionSummary] Data fetched successfully:', {
        data: dataTransactions.length,
        airtime: airtimeTransactions.length,
        cable: cableTransactions.length,
        electricity: electricityTransactions.length,
        bulkSms: bulkSmsTransactions.length
      });

      // Generate summary data
      const summaryData = transactionSummaryApi.generateSummaryData({
        data: dataTransactions,
        airtime: airtimeTransactions,
        cable: cableTransactions,
        electricity: electricityTransactions,
        bulkSms: bulkSmsTransactions
      });

      return {
        status: 'success',
        message: 'Transaction summary retrieved successfully',
        data: summaryData
      };
    } catch (error) {
      console.error('❌ [TransactionSummary] Failed to get transaction summary:', error);
      throw error;
    }
  },

  // Generate summary data from all transactions
  generateSummaryData: (transactions: {
    data: DataTransaction[];
    airtime: AirtimeTransaction[];
    cable: CableTransaction[];
    electricity: ElectricityTransaction[];
    bulkSms: BulkSmsTransaction[];
  }) => {
    console.log('📊 [TransactionSummary] Generating summary data...');

    // Calculate service summaries
    const dataSummary = transactionSummaryApi.calculateServiceSummary(
      'Data',
      '📱',
      transactions.data,
      (t) => t.plan_status,
      (t) => t.amount,
      () => 0, // DataTransaction doesn't have discount property
      (t) => t.plan_date
    );

    const airtimeSummary = transactionSummaryApi.calculateServiceSummary(
      'Airtime',
      '📞',
      transactions.airtime,
      (t) => t.plan_status,
      (t) => t.amount,
      () => 0, // AirtimeTransaction doesn't have discount property
      (t) => t.plan_date
    );

    const cableSummary = transactionSummaryApi.calculateServiceSummary(
      'Cable',
      '📺',
      transactions.cable,
      (t) => t.plan_status,
      (t) => t.amount,
      () => 0, // CableTransaction doesn't have discount property
      (t) => t.plan_date
    );

    const electricitySummary = transactionSummaryApi.calculateServiceSummary(
      'Electricity',
      '⚡',
      transactions.electricity,
      (t) => t.plan_status,
      (t) => t.amount,
      () => 0, // ElectricityTransaction doesn't have discount property
      (t) => t.plan_date
    );

    const bulkSmsSummary = transactionSummaryApi.calculateServiceSummary(
      'Bulk SMS',
      '💬',
      transactions.bulkSms,
      (t) => t.plan_status,
      (t) => t.amount,
      () => 0, // BulkSmsTransaction doesn't have discount property
      (t) => t.plan_date
    );

    // Calculate overall summary
    const allServices = [dataSummary, airtimeSummary, cableSummary, electricitySummary, bulkSmsSummary];
    const overview: TransactionSummary = {
      totalTransactions: allServices.reduce((sum, s) => sum + s.totalTransactions, 0),
      totalAmount: allServices.reduce((sum, s) => sum + s.totalAmount, 0),
      successfulTransactions: allServices.reduce((sum, s) => sum + s.successfulTransactions, 0),
      pendingTransactions: allServices.reduce((sum, s) => sum + s.pendingTransactions, 0),
      failedTransactions: allServices.reduce((sum, s) => sum + s.failedTransactions, 0),
      successRate: 0,
      totalSavings: allServices.reduce((sum, s) => sum + s.totalSavings, 0)
    };
    overview.successRate = overview.totalTransactions > 0 ? (overview.successfulTransactions / overview.totalTransactions) * 100 : 0;

    // Generate monthly data
    const monthlyData = transactionSummaryApi.generateMonthlyData(transactions);

    // Generate daily summary for last 30 days
    const dailySummary = transactionSummaryApi.generateDailySummary(transactions);

    // Get recent activity (last 10 transactions across all services)
    const recentActivity = transactionSummaryApi.getRecentActivity(transactions);

    // Calculate top spending services
    const topSpendingServices = transactionSummaryApi.calculateTopSpendingServices(allServices);

    return {
      overview,
      services: {
        data: dataSummary,
        airtime: airtimeSummary,
        cable: cableSummary,
        electricity: electricitySummary,
        bulkSms: bulkSmsSummary
      },
      monthlyData,
      dailySummary,
      recentActivity,
      topSpendingServices
    };
  },

  // Calculate summary for a specific service
  calculateServiceSummary: <T>(
    serviceName: string,
    serviceIcon: string,
    transactions: T[],
    getStatus: (t: T) => FlagValue,
    getAmount: (t: T) => number | string,
    getDiscount: (t: T) => number | string | undefined,
    getDate: (t: T) => string
  ): ServiceSummary => {
    const totalTransactions = transactions.length;
    const successfulTransactions = transactions.filter((t) => isTxSuccess(getStatus(t))).length;
    const pendingTransactions = transactions.filter((t) => isTxProcessing(getStatus(t))).length;
    const failedTransactions = transactions.filter((t) => isTxFail(getStatus(t))).length;

    const totalAmount = transactions.reduce((sum, t) => {
      const amount = typeof getAmount(t) === 'string' ? parseFloat(getAmount(t) as string) : getAmount(t) as number;
      return sum + (amount || 0);
    }, 0);

    const totalSavings = transactions.reduce((sum, t) => {
      const discount = getDiscount(t);
      const discountAmount = typeof discount === 'string' ? parseFloat(discount) : discount as number;
      return sum + (discountAmount || 0);
    }, 0);

    const successRate = totalTransactions > 0 ? (successfulTransactions / totalTransactions) * 100 : 0;
    const averageTransaction = totalTransactions > 0 ? totalAmount / totalTransactions : 0;

    // Get recent transactions (last 5)
    const recentTransactions = transactions
      .sort((a, b) => new Date(getDate(b)).getTime() - new Date(getDate(a)).getTime())
      .slice(0, 5);

    return {
      serviceName,
      serviceIcon,
      totalTransactions,
      totalAmount,
      successfulTransactions,
      pendingTransactions,
      failedTransactions,
      successRate,
      totalSavings,
      recentTransactions,
      topSpending: totalAmount,
      averageTransaction
    };
  },

  // Generate monthly data for charts
  generateMonthlyData: (transactions: any): MonthlyData[] => {
    const monthlyMap = new Map<string, { amount: number; count: number; successful: number }>();

    // Process all transaction types
    const allTransactions = [
      ...transactions.data.map((t: any) => ({ ...t, date: t.plan_date, status: t.plan_status })),
      ...transactions.airtime.map((t: any) => ({ ...t, date: t.plan_date, status: t.plan_status })),
      ...transactions.cable.map((t: any) => ({ ...t, date: t.cable_date, status: t.cable_status })),
      ...transactions.electricity.map((t: any) => ({ ...t, date: t.bill_date, status: t.bill_status })),
      ...transactions.bulkSms.map((t: any) => ({ ...t, date: t.sms_date, status: t.sms_status }))
    ];

    allTransactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { amount: 0, count: 0, successful: 0 });
      }

      const monthData = monthlyMap.get(monthKey)!;
      const amount = typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : transaction.amount;
      
      monthData.amount += amount || 0;
      monthData.count += 1;
      if (isTxSuccess(transaction.status)) monthData.successful += 1;
    });

    return Array.from(monthlyMap.entries())
      .map(([month, data]) => ({
        month,
        totalAmount: data.amount,
        totalTransactions: data.count,
        successRate: data.count > 0 ? (data.successful / data.count) * 100 : 0
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12); // Last 12 months
  },

  // Generate daily summary for last 30 days
  generateDailySummary: (transactions: any): DailySummary[] => {
    const dailyMap = new Map<string, { amount: number; count: number }>();
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    });

    // Initialize all days with 0
    last30Days.forEach(date => {
      dailyMap.set(date, { amount: 0, count: 0 });
    });

    // Process all transactions
    const allTransactions = [
      ...transactions.data.map((t: any) => ({ ...t, date: t.plan_date })),
      ...transactions.airtime.map((t: any) => ({ ...t, date: t.plan_date })),
      ...transactions.cable.map((t: any) => ({ ...t, date: t.cable_date })),
      ...transactions.electricity.map((t: any) => ({ ...t, date: t.bill_date })),
      ...transactions.bulkSms.map((t: any) => ({ ...t, date: t.sms_date }))
    ];

    allTransactions.forEach(transaction => {
      const dateKey = transaction.date.split('T')[0];
      if (dailyMap.has(dateKey)) {
        const dayData = dailyMap.get(dateKey)!;
        const amount = typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : transaction.amount;
        dayData.amount += amount || 0;
        dayData.count += 1;
      }
    });

    return Array.from(dailyMap.entries())
      .map(([date, data]) => ({
        date,
        amount: data.amount,
        transactions: data.count
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  // Get recent activity across all services
  getRecentActivity: (transactions: any) => {
    const allTransactions = [
      ...transactions.data.map((t: any) => ({ ...t, service: 'Data', date: t.plan_date, status: t.plan_status })),
      ...transactions.airtime.map((t: any) => ({ ...t, service: 'Airtime', date: t.plan_date, status: t.plan_status })),
      ...transactions.cable.map((t: any) => ({ ...t, service: 'Cable', date: t.cable_date, status: t.cable_status })),
      ...transactions.electricity.map((t: any) => ({ ...t, service: 'Electricity', date: t.bill_date, status: t.bill_status })),
      ...transactions.bulkSms.map((t: any) => ({ ...t, service: 'Bulk SMS', date: t.sms_date, status: t.sms_status }))
    ];

    return allTransactions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  },

  // Calculate top spending services
  calculateTopSpendingServices: (services: ServiceSummary[]) => {
    const totalSpending = services.reduce((sum, s) => sum + s.totalAmount, 0);
    
    return services
      .map(service => ({
        service: service.serviceName,
        amount: service.totalAmount,
        percentage: totalSpending > 0 ? (service.totalAmount / totalSpending) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  },

  // Convert period filter to date filters
  getDateFilters: (filters: SummaryFilters) => {
    if (filters.dateFrom && filters.dateTo) {
      return { date_from: filters.dateFrom, date_to: filters.dateTo };
    }

    const now = new Date();
    let dateFrom: Date;

    switch (filters.period) {
      case '7d':
        dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        dateFrom = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        dateFrom = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        return {};
    }

    return {
      date_from: dateFrom.toISOString().split('T')[0],
      date_to: now.toISOString().split('T')[0]
    };
  },

  // Helper function to format currency
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  },

  // Helper function to format percentage
  formatPercentage: (percentage: number): string => {
    return `${percentage.toFixed(1)}%`;
  },

  // Helper function to format number with commas
  formatNumber: (number: number): string => {
    return new Intl.NumberFormat('en-NG').format(number);
  }
};

export default transactionSummaryApi;
