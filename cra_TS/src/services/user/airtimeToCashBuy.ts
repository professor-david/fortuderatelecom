import { apiClient } from '../api-config';

// Types for airtime to cash conversion
export interface AirtimeToCashRequest {
  network: string;           // Network name (e.g., "MTN", "GLO", "AIRTEL", "9MOBILE")
  sender_number: string;      // 11-digit phone number sending the airtime
  bypass: boolean | string;   // Bypass phone validation
  payment_type: string;       // "wallet" or "bank"
  amount: number;             // Amount to convert
  token?: string;            // User token (if required)
  pin?: string;              // Transaction PIN
  user_id?: string;          // User ID (for app requests)
}

export interface AirtimeToCashResponse {
  status: string;
  message: string;
  'request-id'?: string;
  transid?: string;
  amount_credited?: number;
}

// Airtime to cash purchase service
const airtimeToCashBuyApi = {
  // Convert airtime to cash for WEB (using Origin header authentication)
  convertAirtimeToCash: async (request: AirtimeToCashRequest): Promise<AirtimeToCashResponse> => {
    console.log('💳 [AirtimeToCashBuy] Starting airtime to cash conversion...');
    console.log('📋 [AirtimeToCashBuy] Original request:', request);
    
    const requestData = {
      network: request.network,
      sender_number: request.sender_number,
      bypass: request.bypass.toString(), // Ensure bypass is string
      payment_type: request.payment_type,
      amount: request.amount,
      token: request.token, // Add user token for web authentication
      pin: request.pin // Add transaction PIN
    };

    console.log('📍 [AirtimeToCashBuy] Request URL:', '/cash');
    console.log('📦 [AirtimeToCashBuy] Request data:', {
      ...requestData,
      token: requestData.token ? `${requestData.token.substring(0, 10)}...` : 'undefined',
      pin: requestData.pin ? '****' : 'undefined'
    });
    console.log('🔍 [AirtimeToCashBuy] Full token for debugging:', requestData.token);
    console.log('🔍 [AirtimeToCashBuy] Full PIN for debugging:', requestData.pin);

    try {
      const response = await apiClient.post('/cash', requestData, {
        headers: {
          'Content-Type': 'application/json',
        }
        // Origin header is automatically set by the browser for web requests
      });
      
      console.log('✅ [AirtimeToCashBuy] Conversion response status:', response.status);
      console.log('📦 [AirtimeToCashBuy] Conversion response data:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AirtimeToCashBuy] Conversion error:', error);
      console.error('🔍 [AirtimeToCashBuy] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Format conversion request for WEB
  formatConversionRequest: (
    network: string,
    senderNumber: string,
    amount: number,
    paymentType: 'wallet' | 'bank',
    transactionPin: string,
    userToken: string,
    bypassPhoneValidation: boolean = false
  ): AirtimeToCashRequest => {
    return {
      network: network,
      sender_number: senderNumber,
      bypass: bypassPhoneValidation,
      payment_type: paymentType,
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
  parseResponse: (response: AirtimeToCashResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success') {
      return {
        success: true,
        message: response.message || 'Airtime to cash conversion successful!',
        details: {
          requestId: response['request-id'],
          transid: response.transid,
          amountCredited: response.amount_credited
        }
      };
    } else {
      return {
        success: false,
        message: response.message || 'Airtime to cash conversion failed. Please try again.',
        details: response
      };
    }
  },
};

export default airtimeToCashBuyApi;

