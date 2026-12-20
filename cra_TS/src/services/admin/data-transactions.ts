import { apiClient } from '../api-config';
import {
  getTxStatusColor,
  getTxStatusLabel,
  toTxStatusParam,
  toTxStatusString,
  type FlagValue,
  type TxStatusColor,
} from '../../constants/statusFlags';

export interface DataTransaction {
  id: number;
  username: string;
  amount: number | string;
  network: string;
  network_type: string;
  plan_name: string;
  plan_day?: string | null;
  plan_phone: string;
  plan_date: string;
  plan_status: FlagValue;
  transid: string;
  oldbal: number | string;
  newbal: number | string;
  wallet: string;
  system: string;
  api_response?: string;
}

export interface DataTransactionFilters {
  username?: string;
  network?: string;
  plan_status?: string | number;
  plan_date?: string;
}

export interface DataTransactionStats {
  total: number;
  successful: number;
  failed: number;
  processing: number;
  totalAmount: number;
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

class DataTransactionsService {
  async getDataTransactions(
    filters: DataTransactionFilters = {},
    page: number = 1,
    limit: number = 25
  ): Promise<{ data: DataTransaction[]; total: number }> {
    try {
      const params = new URLSearchParams();

      if (filters.username) params.append('search', filters.username);
      if (filters.network) params.append('search', filters.network);
      params.append('status', toTxStatusParam(filters.plan_status ?? 'ALL'));
      params.append('adex', limit.toString());
      params.append('page', page.toString());

      const response = await apiClient.get(
        `/admin/all/data/trans/by/adex/${this.getUserToken()}/secure?${params}`
      );

      const dataTrans = response.data.data_trans;
      return {
        data: dataTrans?.data || [],
        total: dataTrans?.total || 0,
      };
    } catch (error: any) {
      console.error('❌ [DataTransactions] Error fetching data transactions:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch data transactions');
    }
  }

  async updateDataTransactionStatus(transid: string, plan_status: string): Promise<void> {
    try {
      await apiClient.post(`/admin/data/${this.getUserToken()}/secure`, {
        transid,
        plan_status: toTxStatusString(plan_status),
      });
    } catch (error: any) {
      console.error('❌ [DataTransactions] Error updating data transaction status:', error);
      throw new Error(error.response?.data?.message || 'Failed to update data transaction status');
    }
  }

  async getDataTransactionStats(): Promise<DataTransactionStats> {
    try {
      const response = await this.getDataTransactions({}, 1, 1000);
      const transactions = response.data;

      return transactions.reduce(
        (acc: DataTransactionStats, transaction: DataTransaction) => {
          acc.total += 1;
          acc.totalAmount += parseAmount(transaction.amount);
          const status = toTxStatusString(transaction.plan_status);
          if (status === '0') acc.processing += 1;
          else if (status === '1') acc.successful += 1;
          else if (status === '2') acc.failed += 1;
          return acc;
        },
        {
          total: 0,
          successful: 0,
          failed: 0,
          processing: 0,
          totalAmount: 0,
        }
      );
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch statistics');
    }
  }

  formatAmount(amount: number | string | null | undefined): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(parseAmount(amount));
  }

  /** e.g. "5GB - 30days" — plan_day may be "30", "30days", or "30 days". */
  formatPlanLabel(
    planName: string | null | undefined,
    planDay?: string | number | null
  ): string {
    if (!planName) return '—';
    if (planDay === null || planDay === undefined || planDay === '') return planName;

    const raw = String(planDay).trim();
    if (!raw) return planName;

    let dayPart = raw;
    if (/day|days|month|months|week|weeks|hour|hours|yr|year/i.test(raw)) {
      dayPart = raw.replace(/\s+/g, '');
    } else {
      const n = Number(raw);
      if (!Number.isNaN(n) && String(n) === raw) {
        dayPart = `${n}${n === 1 ? 'day' : 'days'}`;
      }
    }

    return `${planName} - ${dayPart}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';

    let fixedDateString = dateString;
    const timeFixRegex = /(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2}):(\d{2})/;
    const timeMatch = dateString.match(timeFixRegex);
    if (timeMatch) {
      let [, date] = timeMatch;
      const hours = timeMatch[2];
      const minutes = timeMatch[3];
      const seconds = timeMatch[4];
      let fixedHours = parseInt(hours, 10);

      if (fixedHours > 23) {
        const dateObj = new Date(date);
        dateObj.setDate(dateObj.getDate() + Math.floor(fixedHours / 24));
        fixedHours %= 24;
        date = dateObj.toISOString().split('T')[0];
      }

      fixedDateString = `${date} ${fixedHours.toString().padStart(2, '0')}:${minutes}:${seconds}`;
    }

    const date = new Date(fixedDateString);
    if (Number.isNaN(date.getTime())) {
      const altDate = new Date(dateString.replace(/-/g, '/'));
      if (!Number.isNaN(altDate.getTime())) {
        return altDate.toLocaleDateString('en-NG', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
      }
      return 'Invalid Date';
    }

    return date.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  getStatusLabel(status: FlagValue): string {
    return getTxStatusLabel(status);
  }

  getStatusColor(status: FlagValue): TxStatusColor {
    return getTxStatusColor(status);
  }

  getNetworkOptions() {
    return [
      { value: 'MTN', label: 'MTN' },
      { value: 'GLO', label: 'GLO' },
      { value: 'AIRTEL', label: 'AIRTEL' },
      { value: '9MOBILE', label: '9MOBILE' },
    ];
  }

  getStatusOptions() {
    return [
      { value: '0', label: 'Processing' },
      { value: '1', label: 'Successful' },
      { value: '2', label: 'Failed' },
    ];
  }

  private getUserToken(): string {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('accessToken') || '';
    }
    return '';
  }
}

export default new DataTransactionsService();
