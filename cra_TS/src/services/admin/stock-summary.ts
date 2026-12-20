import { apiClient } from '../api-config';
import { isOn, toFlagString, type FlagValue } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export type StockStatusField =
  | 'mtn_sme'
  | 'mtn_cg'
  | 'mtn_g'
  | 'airtel_sme'
  | 'airtel_cg'
  | 'airtel_g'
  | 'glo_sme'
  | 'glo_cg'
  | 'glo_g'
  | 'mobile_sme'
  | 'mobile_cg'
  | 'mobile_g';

export interface StockBalance {
  id: number;
  username: string;
  mtn_cg_bal: string | number | null;
  mtn_sme_bal: string | number | null;
  mtn_g_bal: string | number | null;
  airtel_cg_bal: string | number | null;
  airtel_g_bal: string | number | null;
  airtel_sme_bal: string | number | null;
  glo_cg_bal: string | number | null;
  glo_g_bal: string | number | null;
  glo_sme_bal: string | number | null;
  mobile_cg_bal: string | number | null;
  mobile_g_bal: string | number | null;
  mobile_sme_bal: string | number | null;
  mtn_cg: FlagValue;
  mtn_sme: FlagValue;
  mtn_g: FlagValue;
  airtel_cg: FlagValue;
  airtel_sme: FlagValue;
  airtel_g: FlagValue;
  glo_cg: FlagValue;
  glo_g: FlagValue;
  glo_sme: FlagValue;
  mobile_cg: FlagValue;
  mobile_g: FlagValue;
  mobile_sme: FlagValue;
}

export interface StockSummaryFilters {
  search?: string;
  page?: number;
  perPage?: number;
}

export interface StockSummaryResponse {
  all_stock: {
    data: StockBalance[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface UserStockResponse {
  status: string;
  stock: StockBalance;
}

export interface UpdateStockResponse {
  status: string;
  message: string;
}

export const STOCK_COLUMNS: {
  field: StockStatusField;
  balField: keyof StockBalance;
  network: string;
  plan: string;
}[] = [
  { field: 'mtn_sme', balField: 'mtn_sme_bal', network: 'MTN', plan: 'SME' },
  { field: 'mtn_cg', balField: 'mtn_cg_bal', network: 'MTN', plan: 'CG' },
  { field: 'mtn_g', balField: 'mtn_g_bal', network: 'MTN', plan: 'Gifting' },
  { field: 'airtel_sme', balField: 'airtel_sme_bal', network: 'Airtel', plan: 'SME' },
  { field: 'airtel_cg', balField: 'airtel_cg_bal', network: 'Airtel', plan: 'CG' },
  { field: 'airtel_g', balField: 'airtel_g_bal', network: 'Airtel', plan: 'Gifting' },
  { field: 'glo_sme', balField: 'glo_sme_bal', network: 'Glo', plan: 'SME' },
  { field: 'glo_cg', balField: 'glo_cg_bal', network: 'Glo', plan: 'CG' },
  { field: 'glo_g', balField: 'glo_g_bal', network: 'Glo', plan: 'Gifting' },
  { field: 'mobile_sme', balField: 'mobile_sme_bal', network: '9mobile', plan: 'SME' },
  { field: 'mobile_cg', balField: 'mobile_cg_bal', network: '9mobile', plan: 'CG' },
  { field: 'mobile_g', balField: 'mobile_g_bal', network: '9mobile', plan: 'Gifting' },
];

// ----------------------------------------------------------------------

export const stockSummaryService = {
  getAllStockBalances: async (
    userToken: string,
    filters: StockSummaryFilters = {}
  ): Promise<StockSummaryResponse> => {
    try {
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(
        `/system/all/user/discount/discount/user/safe/url/${userToken}/secure`,
        {
          params: {
            database_name: 'wallet_funding',
            search: filters.search || '',
            adex: filters.perPage || 25,
            page: filters.page || 1,
          },
        }
      );

      if (response.data?.all_stock) {
        return response.data;
      }
      throw new Error('Failed to fetch stock balances');
    } catch (error: any) {
      console.error('❌ [StockSummary] Error fetching stock balances:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch stock balances');
    }
  },

  getUserStock: async (userToken: string, username?: string): Promise<UserStockResponse> => {
    try {
      if (!userToken) {
        throw new Error('No access token found');
      }

      const endpoint = username
        ? `/user/stock/wallet/${userToken}/secure/adex?username=${username}`
        : `/user/stock/wallet/${userToken}/secure/adex`;

      const response = await apiClient.get(endpoint);

      if (response.data?.status === 'success') {
        return response.data;
      }
      throw new Error('Failed to fetch user stock');
    } catch (error: any) {
      console.error('❌ [StockSummary] Error fetching user stock:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch user stock');
    }
  },

  updateStockStatus: async (
    userToken: string,
    userId: number,
    stockType: StockStatusField,
    enabled: boolean
  ): Promise<UpdateStockResponse> => {
    try {
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.post(`/admin/update/stock/status/${userToken}/secure`, {
        user_id: userId,
        stock_type: stockType,
        status: enabled ? 1 : 0,
      });

      if (response.data?.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Stock status updated successfully',
        };
      }
      throw new Error(response.data?.message || 'Failed to update stock status');
    } catch (error: any) {
      console.error('❌ [StockSummary] Error updating stock status:', error);
      throw new Error(error.response?.data?.message || 'Failed to update stock status');
    }
  },
};

export const formatBalance = (balance: string | number | null | undefined): string => {
  const num = parseFloat(toFlagString(balance) || '0');
  if (Number.isNaN(num)) return '₦0.00';
  return `₦${num.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const countEnabledServices = (stockData: StockBalance): number =>
  STOCK_COLUMNS.reduce((total, col) => total + (isOn(stockData[col.field]) ? 1 : 0), 0);

export const calculateTotalBalance = (stockData: StockBalance): number =>
  STOCK_COLUMNS.reduce((total, col) => {
    const raw = toFlagString(stockData[col.balField] as FlagValue) || '0';
    return total + (parseFloat(raw) || 0);
  }, 0);
