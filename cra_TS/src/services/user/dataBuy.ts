import { apiClient } from '../api-config';

// Types for data purchase
export interface DataPurchaseRequest {
  network: string;        // Network plan_id (e.g., "1" for MTN)
  phone: string;          // 11-digit phone number
  bypass: string;         // Bypass phone validation flag
  data_plan: string;      // Data plan ID
  plan_type?: string;     // Data plan type (sme, cg, g)
  token?: string;         // User token (if required)
  pin?: string;           // Transaction PIN
  user_id?: string;       // User ID (for app requests)
}

export interface DataPurchaseResponse {
  status: string;
  message: string;
  network?: string;
  'request-id'?: string;
  amount?: string;
  phone?: string;
  oldbal?: string;
  newbal?: string;
  data_plan?: string;
  plan_size?: string;
  api_response?: string;
}

// Data purchase service
const dataBuyApi = {
  // Purchase data for WEB (using Origin header authentication)
  purchaseDataWeb: async (request: DataPurchaseRequest): Promise<DataPurchaseResponse> => {
    console.log('📱 [DataBuy] Starting data purchase...');
    console.log('📋 [DataBuy] Original request:', request);
    
    const requestData = {
      network: request.network,
      phone: request.phone,
      bypass: request.bypass.toString(), // Ensure bypass is string
      data_plan: request.data_plan,
      plan_type: request.plan_type, // Add data plan type
      token: request.token, // Add user token for web authentication
      pin: request.pin // Add transaction PIN
    };

    console.log('📍 [DataBuy] Request URL:', '/data');
    console.log('📦 [DataBuy] Request data:', {
      ...requestData,
      token: requestData.token ? `${requestData.token.substring(0, 10)}...` : 'undefined',
      pin: requestData.pin ? '****' : 'undefined'
    });
    console.log('🔍 [DataBuy] Full token for debugging:', requestData.token);
    console.log('🔍 [DataBuy] Full PIN for debugging:', requestData.pin);
    console.log('📋 [DataBuy] Request headers:', {
      'Content-Type': 'application/json',
    });

    try {
      const response = await apiClient.post('/data', requestData, {
        headers: {
          'Content-Type': 'application/json',
        }
        // Origin header is automatically set by the browser for web requests
      });
      
      console.log('✅ [DataBuy] Purchase response status:', response.status);
      console.log('📦 [DataBuy] Purchase response data:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ [DataBuy] Purchase error:', error);
      console.error('🔍 [DataBuy] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Format purchase request for WEB
  formatPurchaseRequest: (
    networkId: string,
    dataPlanId: string,
    phoneNumber: string,
    transactionPin: string,
    userToken: string, // This should be the accessToken from localStorage
    bypassPhoneNumber: boolean = false,
    planType?: string // Optional data plan type
  ): DataPurchaseRequest => {
    return {
      network: networkId,
      phone: phoneNumber,
      bypass: bypassPhoneNumber ? 'false' : 'true',  // Bypass phone validation flag
      data_plan: dataPlanId,
      plan_type: planType, // Data plan type (sme, cg, g)
      token: userToken, // User authentication token (adex_key) for web
      pin: transactionPin // Transaction PIN for authentication
    };
  },

  // Validate phone number
  validatePhoneNumber: (phone: string): boolean => {
    const phoneRegex = /^[0-9]{11}$/;
    return phoneRegex.test(phone);
  },

  // Validate transaction PIN
  validateTransactionPin: (pin: string): boolean => {
    const pinRegex = /^[0-9]{4}$/; // Exactly 4 digits
    return pinRegex.test(pin);
  },

  // Format currency for display
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  },

  // Parse amount string to number
  parseAmount: (amountString: string): number => {
    // Remove any non-numeric characters except decimal point
    const numericAmount = parseFloat(amountString.replace(/[^\d.]/g, ''));
    return isNaN(numericAmount) ? 0 : numericAmount;
  },

  // Parse API response for user-friendly messages
  parseResponse: (response: DataPurchaseResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      return {
        success: true,
        message: response.message || 'Data purchase successful!',
        details: {
          network: response.network,
          requestId: response['request-id'],
          amount: response.amount,
          phone: response.phone,
          oldBalance: response.oldbal,
          newBalance: response.newbal,
          dataPlan: response.data_plan,
          planSize: response.plan_size
        }
      };
    } else if (response.status === 'processing' || response.status === 'pending') {
      return {
        success: false,
        processing: true,
        message: response.message || 'Your data purchase is being processed. Please wait...',
        details: {
          network: response.network,
          requestId: response['request-id'],
          amount: response.amount,
          phone: response.phone,
          dataPlan: response.data_plan,
          planSize: response.plan_size
        }
      };
    } else {
      return {
        success: false,
        message: response.message || 'Data purchase failed. Please try again.',
        details: response
      };
    }
  }
};

export default dataBuyApi; 