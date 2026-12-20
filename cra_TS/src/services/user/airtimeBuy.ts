import { apiClient } from '../api-config';

// Types for airtime purchase
export interface AirtimePurchaseRequest {
  network: string;        // Network plan_id (e.g., "1" for MTN)
  phone: string;          // 11-digit phone number
  bypass: string;         // Transaction PIN
  plan_type: string;      // Network type (e.g., "vtu", "sns")
  amount: number;         // Amount to purchase
  token?: string;         // User token (if required)
  pin?: string;           // Transaction PIN (alternative field)
  user_id?: string;       // User ID (for app requests)
}

export interface AirtimePurchaseResponse {
  status: string;
  message: string;
  network?: string;
  'request-id'?: string;
  amount?: string;
  phone?: string;
  oldbal?: string;
  newbal?: string;
  discount?: string;
  api_response?: string;
}

export interface TransactionPinVerifyRequest {
  user_id: string;
  pin: string;
}

export interface TransactionPinVerifyResponse {
  status: string;
  message: string;
}

// Airtime purchase service
const airtimeBuyApi = {
  // Purchase airtime for WEB (using Origin header authentication)
  purchaseAirtimeWeb: async (request: AirtimePurchaseRequest): Promise<AirtimePurchaseResponse> => {
    console.log('💳 [AirtimeBuy] Starting airtime purchase...');
    console.log('📋 [AirtimeBuy] Original request:', request);
    
    const requestData = {
      network: request.network,
      phone: request.phone,
      bypass: request.bypass.toString(), // Ensure bypass is string
      plan_type: request.plan_type,
      amount: request.amount,
      token: request.token, // Add user token for web authentication
      pin: request.pin // Add transaction PIN
    };

    console.log('📍 [AirtimeBuy] Request URL:', '/topup');
    console.log('📦 [AirtimeBuy] Request data:', {
      ...requestData,
      token: requestData.token ? `${requestData.token.substring(0, 10)}...` : 'undefined',
      pin: requestData.pin ? '****' : 'undefined'
    });
    console.log('🔍 [AirtimeBuy] Full token for debugging:', requestData.token);
    console.log('🔍 [AirtimeBuy] Full PIN for debugging:', requestData.pin);
    console.log('📋 [AirtimeBuy] Request headers:', {
      'Content-Type': 'application/json',
    });

    try {
      const response = await apiClient.post('/topup', requestData, {
        headers: {
          'Content-Type': 'application/json',
        }
        // Origin header is automatically set by the browser for web requests
      });
      
      console.log('✅ [AirtimeBuy] Purchase response status:', response.status);
      console.log('📦 [AirtimeBuy] Purchase response data:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ [AirtimeBuy] Purchase error:', error);
      console.error('🔍 [AirtimeBuy] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },
  // Note: Transaction PIN verification is handled by backend automatically
  // No need for separate PIN verification endpoint for web

  // Purchase airtime
  purchaseAirtime: async (request: AirtimePurchaseRequest): Promise<AirtimePurchaseResponse> => {
    // Prepare the request data according to backend expectations
    const requestData = {
      network: request.network,
      phone: request.phone,
      bypass: request.bypass,
      plan_type: request.plan_type,
      amount: request.amount,
      user_id: request.user_id,
      pin: request.pin || request.bypass
    };

    const response = await apiClient.post('/topup', requestData, {
      headers: {
        'Authorization': process.env.NEXT_PUBLIC_ADEX_DEVICE_KEY,
        'Content-Type': 'application/json',
        'Origin': window.location.origin,
      }
    });
    return response.data;
  },



  // Format purchase request for WEB
  formatPurchaseRequest: (
    networkId: string,
    networkType: string,
    phoneNumber: string,
    amount: number,
    transactionPin: string,
    userToken: string, // This should be the accessToken from localStorage, not user.apikey
    bypassPhoneNumber: boolean = false
  ): AirtimePurchaseRequest => {
    return {
      network: networkId,
      phone: phoneNumber,
      bypass: bypassPhoneNumber ? 'true' : 'false',  // Bypass phone validation flag
      plan_type: networkType,
      amount: amount,
      token: userToken, // User authentication token (adex_key) for web
      pin: transactionPin // Transaction PIN for authentication
    };
  },

  // Validate phone number
  validatePhoneNumber: (phone: string): boolean => {
    const phoneRegex = /^[0-9]{11}$/;
    return phoneRegex.test(phone);
  },

  // Validate amount
  validateAmount: (amount: number, minAmount: number = 50): boolean => {
    return amount >= minAmount && amount > 0;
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

  // Parse API response for user-friendly messages
  parseResponse: (response: AirtimePurchaseResponse): {
    success: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      return {
        success: true,
        message: response.message || 'Airtime purchase successful!',
        details: {
          network: response.network,
          requestId: response['request-id'],
          amount: response.amount,
          phone: response.phone,
          oldBalance: response.oldbal,
          newBalance: response.newbal,
          discount: response.discount
        }
      };
    } else {
      return {
        success: false,
        message: response.message || 'Airtime purchase failed. Please try again.',
        details: response
      };
    }
  }
};

export default airtimeBuyApi;
