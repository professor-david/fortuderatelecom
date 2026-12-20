import { apiClient } from '../api-config';
import {
  getTxStatusColor,
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  toFlagString,
  toTxStatusParam,
  toTxStatusString,
  type FlagValue,
  type TxStatusColor,
} from '../../constants/statusFlags';

export interface ManualFundingTransaction {
  id: number;
  username: string;
  account_name: string;
  account_number: string;
  bank_name: string;
  bank_code: string;
  amount: number | string;
  plan_status: FlagValue;
  transid: string;
  date: string;
  receipt_url?: string;
  reference?: string;
}

export interface ManualFundingHistoryResponse {
  bank_trans: {
    data: ManualFundingTransaction[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface ManualFundingHistoryFilters {
  search?: string;
  status?: string | number;
}

const parseAmount = (amount: number | string | null | undefined): number => {
  if (typeof amount === 'number') return amount;
  const n = parseFloat(String(amount || '0').replace(/,/g, ''));
  return Number.isNaN(n) ? 0 : n;
};

class ManualFundingHistoryService {
  private getUserToken(): string {
    return localStorage.getItem('accessToken') || '';
  }

  async getManualFundingHistory(
    filters: ManualFundingHistoryFilters = {},
    page: number = 1,
    limit: number = 25
  ): Promise<ManualFundingHistoryResponse> {
    const userToken = this.getUserToken();
    if (!userToken) {
      throw new Error('User authentication required');
    }

    try {
      const response = await apiClient.get(`/admin/adex/all/trans/${userToken}/secure`, {
        params: {
          database_name: 'bank_trans',
          status: toTxStatusParam(filters.status ?? 'ALL'),
          search: filters.search || '',
          adex: limit,
          page,
        },
      });

      if (response.data?.bank_trans) {
        return response.data;
      }

      if (response.data && Array.isArray(response.data)) {
        return {
          bank_trans: {
            data: response.data,
            current_page: page,
            per_page: limit,
            total: response.data.length,
            last_page: 1,
          },
        };
      }

      throw new Error('Unexpected response structure from server');
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to view manual funding requests');
      }
      if (error.response?.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to fetch manual funding requests'
      );
    }
  }

  async approveManualFunding(transid: string): Promise<string> {
    const userToken = this.getUserToken();
    if (!userToken) {
      throw new Error('User authentication required');
    }

    const response = await apiClient.post(`/manual/data/${userToken}/secure`, {
      transid,
      plan_status: toTxStatusString('1'),
    });

    if (response.data?.status === 'success') {
      return 'Manual funding approved successfully';
    }
    throw new Error(response.data?.message || 'Failed to approve manual funding');
  }

  async declineManualFunding(transid: string): Promise<string> {
    const userToken = this.getUserToken();
    if (!userToken) {
      throw new Error('User authentication required');
    }

    const response = await apiClient.post(`/manual/data/${userToken}/secure`, {
      transid,
      plan_status: toTxStatusString('2'),
    });

    if (response.data?.status === 'success') {
      return 'Manual funding declined successfully';
    }
    throw new Error(response.data?.message || 'Failed to decline manual funding');
  }

  isPending(status: FlagValue): boolean {
    return isTxProcessing(status);
  }

  getStatusLabel(status: FlagValue): string {
    const code = toFlagString(status);
    switch (code) {
      case '0':
        return 'Pending';
      case '1':
        return 'Approved';
      case '2':
        return 'Declined';
      default:
        return 'Unknown';
    }
  }

  getStatusColor(status: FlagValue): TxStatusColor {
    if (isTxSuccess(status)) return 'success';
    if (isTxFail(status)) return 'error';
    if (isTxProcessing(status)) return 'warning';
    return getTxStatusColor(status);
  }

  formatAmount(amount: number | string | null | undefined): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(parseAmount(amount));
  }

  formatDate(dateString: string): string {
    if (!dateString) return '—';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
}

export default new ManualFundingHistoryService();
