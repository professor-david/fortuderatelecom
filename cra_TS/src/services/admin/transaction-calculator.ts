import { apiClient } from '../api-config';

// Helper function to parse numbers that might be formatted with commas
const parseAmount = (value: string | number | undefined): number => {
  if (typeof value === 'undefined') return 0;
  if (typeof value === 'number') return value;
  return parseFloat(value.replace(/,/g, '')) || 0;
};

// Helper function to parse data volume (GB/TB)
const parseDataVolume = (value: string | undefined): string => {
  if (!value) return '0GB';
  return value; // Backend already formats this as "X.XXXGB" or "X.XXXTB"
};

export interface TransactionCalculatorData {
  // Data transactions
  mtn_cg: string;
    mtn_cg_bal: number;
    mtn_sme_bal: number;
  mtn_g_bal: number;
  mtn_sme: string;
  mtn_g: string;
  
  airtel_cg: string;
    airtel_cg_bal: number;
    airtel_sme_bal: number;
  airtel_g_bal: number;
  airtel_sme: string;
  airtel_g: string;
  
  glo_cg: string;
    glo_cg_bal: number;
    glo_sme_bal: number;
  glo_g_bal: number;
  glo_sme: string;
  glo_g: string;
  
  mobile_cg: string;
    mobile_cg_bal: number;
    mobile_sme_bal: number;
  mobile_g_bal: number;
  mobile_sme: string;
  mobile_g: string;
  
  // Airtime transactions
  mtn_vtu: number;
  mtn_vtu_d: number;
  mtn_sns: number;
  mtn_sns_d: number;
  
  airtel_vtu: number;
  airtel_vtu_d: number;
  airtel_sns: number;
  airtel_sns_d: number;
  
  glo_vtu: number;
  glo_vtu_d: number;
  glo_sns: number;
  glo_sns_d: number;
  
  mobile_vtu: number;
  mobile_vtu_d: number;
  mobile_sns: number;
  mobile_sns_d: number;
  
  // Cable transactions
    dstv: number;
  dstv_c: number;
    gotv: number;
  gotv_c: number;
  startime: number;
  startime_c: number;
  
  // Exam transactions
  waec: number;
  waec_q: number;
  neco: number;
  neco_q: number;
  nabteb: number;
  nabteb_q: number;
  
  // Other transactions
  bulksms: number;
  bill: number;
  cash_amount: number;
  cash_pay: number;
  
  // Deposit and totals
  deposit_amount: number;
  deposit_charges: number;
    deposit_trans: number;
    spend_trans: number;
  spend_amount: number;
}

export const transactionCalculatorService = {
  // Calculate transactions for admin
  async calculateTransactions(params: {
    status: string;
    from?: string;
    to?: string;
    username?: string;
  }): Promise<TransactionCalculatorData> {
    try {
      console.log('🔍 [TransactionCalculator] Calculating transactions...', params);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('User token not found');
      }

      // Prepare request data based on status
      const requestData: any = {
        id: userToken, // Backend expects 'id' parameter
        status: params.status,
      };

      // Add username for CUSTOM USER status
      if (params.status === 'CUSTOM USER' && params.username) {
        requestData.username = params.username;
      }

      // Add date range for custom date ranges
      if (params.from && params.to) {
        requestData.from = params.from;
        requestData.to = params.to;
      }

      console.log('📤 [TransactionCalculator] API params:', requestData);

      const response = await apiClient.post(`/transaction/calculator/${userToken}/adex/secure`, requestData);
      
      console.log('✅ [TransactionCalculator] Calculation response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to calculate transactions');
      }
      
      // Transform the flat response to our interface
      const apiData = response.data;
      
      return {
        // Data transactions
        mtn_cg: parseDataVolume(apiData.mtn_cg),
        mtn_cg_bal: parseAmount(apiData.mtn_cg_bal),
        mtn_sme_bal: parseAmount(apiData.mtn_sme_bal),
        mtn_g_bal: parseAmount(apiData.mtn_g_bal),
        mtn_sme: parseDataVolume(apiData.mtn_sme),
        mtn_g: parseDataVolume(apiData.mtn_g),
        
        airtel_cg: parseDataVolume(apiData.airtel_cg),
        airtel_cg_bal: parseAmount(apiData.airtel_cg_bal),
        airtel_sme_bal: parseAmount(apiData.airtel_sme_bal),
        airtel_g_bal: parseAmount(apiData.airtel_g_bal),
        airtel_sme: parseDataVolume(apiData.airtel_sme),
        airtel_g: parseDataVolume(apiData.airtel_g),
        
        glo_cg: parseDataVolume(apiData.glo_cg),
        glo_cg_bal: parseAmount(apiData.glo_cg_bal),
        glo_sme_bal: parseAmount(apiData.glo_sme_bal),
        glo_g_bal: parseAmount(apiData.glo_g_bal),
        glo_sme: parseDataVolume(apiData.glo_sme),
        glo_g: parseDataVolume(apiData.glo_g),
        
        mobile_cg: parseDataVolume(apiData.mobile_cg),
        mobile_cg_bal: parseAmount(apiData.mobile_cg_bal),
        mobile_sme_bal: parseAmount(apiData.mobile_sme_bal),
        mobile_g_bal: parseAmount(apiData.mobile_g_bal),
        mobile_sme: parseDataVolume(apiData.mobile_sme),
        mobile_g: parseDataVolume(apiData.mobile_g),
        
        // Airtime transactions
        mtn_vtu: parseAmount(apiData.mtn_vtu),
        mtn_vtu_d: parseAmount(apiData.mtn_vtu_d),
        mtn_sns: parseAmount(apiData.mtn_sns),
        mtn_sns_d: parseAmount(apiData.mtn_sns_d),
        
        airtel_vtu: parseAmount(apiData.airtel_vtu),
        airtel_vtu_d: parseAmount(apiData.airtel_vtu_d),
        airtel_sns: parseAmount(apiData.airtel_sns),
        airtel_sns_d: parseAmount(apiData.airtel_sns_d),
        
        glo_vtu: parseAmount(apiData.glo_vtu),
        glo_vtu_d: parseAmount(apiData.glo_vtu_d),
        glo_sns: parseAmount(apiData.glo_sns),
        glo_sns_d: parseAmount(apiData.glo_sns_d),
        
        mobile_vtu: parseAmount(apiData.mobile_vtu),
        mobile_vtu_d: parseAmount(apiData.mobile_vtu_d),
        mobile_sns: parseAmount(apiData.mobile_sns),
        mobile_sns_d: parseAmount(apiData.mobile_sns_d),
        
        // Cable transactions
        dstv: parseAmount(apiData.dstv),
        dstv_c: parseAmount(apiData.dstv_c),
        gotv: parseAmount(apiData.gotv),
        gotv_c: parseAmount(apiData.gotv_c),
        startime: parseAmount(apiData.startime),
        startime_c: parseAmount(apiData.startime_c),
        
        // Exam transactions
        waec: parseAmount(apiData.waec),
        waec_q: parseAmount(apiData.waec_q),
        neco: parseAmount(apiData.neco),
        neco_q: parseAmount(apiData.neco_q),
        nabteb: parseAmount(apiData.nabteb),
        nabteb_q: parseAmount(apiData.nabteb_q),
        
        // Other transactions
        bulksms: parseAmount(apiData.bulksms),
        bill: parseAmount(apiData.bill),
        cash_amount: parseAmount(apiData.cash_amount),
        cash_pay: parseAmount(apiData.cash_pay),
        
        // Deposit and totals
        deposit_amount: parseAmount(apiData.deposit_amount),
        deposit_charges: parseAmount(apiData.deposit_charges),
        deposit_trans: parseAmount(apiData.deposit_trans),
        spend_trans: parseAmount(apiData.spend_trans),
        spend_amount: parseAmount(apiData.spend_amount),
      };
    } catch (error: any) {
      console.error('❌ [TransactionCalculator] Error calculating transactions:', error);
      throw new Error(error.response?.data?.message || 'Failed to calculate transactions');
    }
  },

  // Calculate transactions for specific user
  async calculateUserTransactions(params: {
    status: string;
    from?: string;
    to?: string;
    username: string;
  }): Promise<TransactionCalculatorData> {
    try {
      console.log('🔍 [TransactionCalculator] Calculating user transactions...', params);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('User token not found');
      }

      // Prepare request data
      const requestData: any = {
        id: userToken, // Backend expects 'id' parameter
        status: params.status,
        username: params.username,
      };

      // Add date range for custom date ranges
      if (params.from && params.to) {
        requestData.from = params.from;
        requestData.to = params.to;
      }

      console.log('📤 [TransactionCalculator] User API params:', requestData);

      const response = await apiClient.post(`/user/calculator/${userToken}/adex/secure`, requestData);
      
      console.log('✅ [TransactionCalculator] User calculation response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to calculate user transactions');
      }
      
      // Transform the flat response to our interface (same as admin)
      const apiData = response.data;
      
      return {
        // Data transactions
        mtn_cg: parseDataVolume(apiData.mtn_cg),
        mtn_cg_bal: parseAmount(apiData.mtn_cg_bal),
        mtn_sme_bal: parseAmount(apiData.mtn_sme_bal),
        mtn_g_bal: parseAmount(apiData.mtn_g_bal),
        mtn_sme: parseDataVolume(apiData.mtn_sme),
        mtn_g: parseDataVolume(apiData.mtn_g),
        
        airtel_cg: parseDataVolume(apiData.airtel_cg),
        airtel_cg_bal: parseAmount(apiData.airtel_cg_bal),
        airtel_sme_bal: parseAmount(apiData.airtel_sme_bal),
        airtel_g_bal: parseAmount(apiData.airtel_g_bal),
        airtel_sme: parseDataVolume(apiData.airtel_sme),
        airtel_g: parseDataVolume(apiData.airtel_g),
        
        glo_cg: parseDataVolume(apiData.glo_cg),
        glo_cg_bal: parseAmount(apiData.glo_cg_bal),
        glo_sme_bal: parseAmount(apiData.glo_sme_bal),
        glo_g_bal: parseAmount(apiData.glo_g_bal),
        glo_sme: parseDataVolume(apiData.glo_sme),
        glo_g: parseDataVolume(apiData.glo_g),
        
        mobile_cg: parseDataVolume(apiData.mobile_cg),
        mobile_cg_bal: parseAmount(apiData.mobile_cg_bal),
        mobile_sme_bal: parseAmount(apiData.mobile_sme_bal),
        mobile_g_bal: parseAmount(apiData.mobile_g_bal),
        mobile_sme: parseDataVolume(apiData.mobile_sme),
        mobile_g: parseDataVolume(apiData.mobile_g),
        
        // Airtime transactions
        mtn_vtu: parseAmount(apiData.mtn_vtu),
        mtn_vtu_d: parseAmount(apiData.mtn_vtu_d),
        mtn_sns: parseAmount(apiData.mtn_sns),
        mtn_sns_d: parseAmount(apiData.mtn_sns_d),
        
        airtel_vtu: parseAmount(apiData.airtel_vtu),
        airtel_vtu_d: parseAmount(apiData.airtel_vtu_d),
        airtel_sns: parseAmount(apiData.airtel_sns),
        airtel_sns_d: parseAmount(apiData.airtel_sns_d),
        
        glo_vtu: parseAmount(apiData.glo_vtu),
        glo_vtu_d: parseAmount(apiData.glo_vtu_d),
        glo_sns: parseAmount(apiData.glo_sns),
        glo_sns_d: parseAmount(apiData.glo_sns_d),
        
        mobile_vtu: parseAmount(apiData.mobile_vtu),
        mobile_vtu_d: parseAmount(apiData.mobile_vtu_d),
        mobile_sns: parseAmount(apiData.mobile_sns),
        mobile_sns_d: parseAmount(apiData.mobile_sns_d),
        
        // Cable transactions
        dstv: parseAmount(apiData.dstv),
        dstv_c: parseAmount(apiData.dstv_c),
        gotv: parseAmount(apiData.gotv),
        gotv_c: parseAmount(apiData.gotv_c),
        startime: parseAmount(apiData.startime),
        startime_c: parseAmount(apiData.startime_c),
        
        // Exam transactions
        waec: parseAmount(apiData.waec),
        waec_q: parseAmount(apiData.waec_q),
        neco: parseAmount(apiData.neco),
        neco_q: parseAmount(apiData.neco_q),
        nabteb: parseAmount(apiData.nabteb),
        nabteb_q: parseAmount(apiData.nabteb_q),
        
        // Other transactions
        bulksms: parseAmount(apiData.bulksms),
        bill: parseAmount(apiData.bill),
        cash_amount: parseAmount(apiData.cash_amount),
        cash_pay: parseAmount(apiData.cash_pay),
        
        // Deposit and totals
        deposit_amount: parseAmount(apiData.deposit_amount),
        deposit_charges: parseAmount(apiData.deposit_charges),
        deposit_trans: parseAmount(apiData.deposit_trans),
        spend_trans: parseAmount(apiData.spend_trans),
        spend_amount: parseAmount(apiData.spend_amount),
      };
    } catch (error: any) {
      console.error('❌ [TransactionCalculator] Error calculating user transactions:', error);
      throw new Error(error.response?.data?.message || 'Failed to calculate user transactions');
    }
  },

  // Calculate transactions for logged-in user (dashboard)
  async calculateUserOwnTransactions(params: {
    status: string;
    from?: string;
    to?: string;
  }): Promise<TransactionCalculatorData> {
    try {
      console.log('🔍 [TransactionCalculator] Calculating user own transactions...', params);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('User token not found');
      }

      // Prepare request data
      const requestData: any = {
        id: userToken,
        status: params.status,
      };

      // Add date range for custom date ranges
      if (params.from && params.to) {
        requestData.from = params.from;
        requestData.to = params.to;
      }

      console.log('📤 [TransactionCalculator] User own API params:', requestData);

      const response = await apiClient.post(`/user/calculator/${userToken}/adex/secure`, requestData);
      
      console.log('✅ [TransactionCalculator] User own calculation response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to calculate transactions');
      }
      
      // Transform the flat response to our interface
      const apiData = response.data;
      
      return {
        // Data transactions
        mtn_cg: parseDataVolume(apiData.mtn_cg),
        mtn_cg_bal: parseAmount(apiData.mtn_cg_bal),
        mtn_sme_bal: parseAmount(apiData.mtn_sme_bal),
        mtn_g_bal: parseAmount(apiData.mtn_g_bal),
        mtn_sme: parseDataVolume(apiData.mtn_sme),
        mtn_g: parseDataVolume(apiData.mtn_g),
        
        airtel_cg: parseDataVolume(apiData.airtel_cg),
        airtel_cg_bal: parseAmount(apiData.airtel_cg_bal),
        airtel_sme_bal: parseAmount(apiData.airtel_sme_bal),
        airtel_g_bal: parseAmount(apiData.airtel_g_bal),
        airtel_sme: parseDataVolume(apiData.airtel_sme),
        airtel_g: parseDataVolume(apiData.airtel_g),
        
        glo_cg: parseDataVolume(apiData.glo_cg),
        glo_cg_bal: parseAmount(apiData.glo_cg_bal),
        glo_sme_bal: parseAmount(apiData.glo_sme_bal),
        glo_g_bal: parseAmount(apiData.glo_g_bal),
        glo_sme: parseDataVolume(apiData.glo_sme),
        glo_g: parseDataVolume(apiData.glo_g),
        
        mobile_cg: parseDataVolume(apiData.mobile_cg),
        mobile_cg_bal: parseAmount(apiData.mobile_cg_bal),
        mobile_sme_bal: parseAmount(apiData.mobile_sme_bal),
        mobile_g_bal: parseAmount(apiData.mobile_g_bal),
        mobile_sme: parseDataVolume(apiData.mobile_sme),
        mobile_g: parseDataVolume(apiData.mobile_g),
        
        // Airtime transactions
        mtn_vtu: parseAmount(apiData.mtn_vtu),
        mtn_vtu_d: parseAmount(apiData.mtn_vtu_d),
        mtn_sns: parseAmount(apiData.mtn_sns),
        mtn_sns_d: parseAmount(apiData.mtn_sns_d),
        
        airtel_vtu: parseAmount(apiData.airtel_vtu),
        airtel_vtu_d: parseAmount(apiData.airtel_vtu_d),
        airtel_sns: parseAmount(apiData.airtel_sns),
        airtel_sns_d: parseAmount(apiData.airtel_sns_d),
        
        glo_vtu: parseAmount(apiData.glo_vtu),
        glo_vtu_d: parseAmount(apiData.glo_vtu_d),
        glo_sns: parseAmount(apiData.glo_sns),
        glo_sns_d: parseAmount(apiData.glo_sns_d),
        
        mobile_vtu: parseAmount(apiData.mobile_vtu),
        mobile_vtu_d: parseAmount(apiData.mobile_vtu_d),
        mobile_sns: parseAmount(apiData.mobile_sns),
        mobile_sns_d: parseAmount(apiData.mobile_sns_d),
        
        // Cable transactions
        dstv: parseAmount(apiData.dstv),
        dstv_c: parseAmount(apiData.dstv_c),
        gotv: parseAmount(apiData.gotv),
        gotv_c: parseAmount(apiData.gotv_c),
        startime: parseAmount(apiData.startime),
        startime_c: parseAmount(apiData.startime_c),
        
        // Exam transactions
        waec: parseAmount(apiData.waec),
        waec_q: parseAmount(apiData.waec_q),
        neco: parseAmount(apiData.neco),
        neco_q: parseAmount(apiData.neco_q),
        nabteb: parseAmount(apiData.nabteb),
        nabteb_q: parseAmount(apiData.nabteb_q),
        
        // Other transactions
        bulksms: parseAmount(apiData.bulksms),
        bill: parseAmount(apiData.bill),
        cash_amount: parseAmount(apiData.cash_amount),
        cash_pay: parseAmount(apiData.cash_pay),
        
        // Deposit and totals
        deposit_amount: parseAmount(apiData.deposit_amount),
        deposit_charges: parseAmount(apiData.deposit_charges),
        deposit_trans: parseAmount(apiData.deposit_trans),
        spend_trans: parseAmount(apiData.spend_trans),
        spend_amount: parseAmount(apiData.spend_amount),
      };
    } catch (error: any) {
      console.error('❌ [TransactionCalculator] Error calculating user own transactions:', error);
      throw new Error(error.response?.data?.message || 'Failed to calculate transactions');
    }
  }
};
