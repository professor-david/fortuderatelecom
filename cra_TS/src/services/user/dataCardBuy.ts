import { apiClient } from '../api-config';

// Types for data card purchase
export interface DataCardPurchaseRequest {
  network: string;        // Network plan_id (e.g., "1" for MTN)
  quantity: number;       // Number of cards to purchase (1-100)
  card_name: string;      // Custom name for the card
  plan_type: string;      // Data card plan type
  token?: string;         // User token (if required)
  pin?: string;           // Transaction PIN
  user_id?: string;       // User ID (for app requests)
}

export interface DataCardPurchaseResponse {
  status: string;
  message: string;
  network?: string;
  'request-id'?: string;
  amount?: string;
  quantity?: number;
  card_name?: string;
  oldbal?: string;
  newbal?: string;
  plan_type?: string;
  load_pin?: string;
  check_balance?: string;
  api_response?: string;
}

// Data card purchase service
const dataCardBuyApi = {
  // Purchase data card for WEB (using Origin header authentication)
  purchaseDataCardWeb: async (request: DataCardPurchaseRequest): Promise<DataCardPurchaseResponse> => {
    console.log('💳 [DataCardBuy] Starting data card purchase...');
    console.log('📋 [DataCardBuy] Original request:', request);
    
    const requestData = {
      network: request.network,
      quantity: request.quantity,
      card_name: request.card_name,
      plan_type: request.plan_type,
      token: request.token, // Add user token for web authentication
      pin: request.pin // Add transaction PIN
    };

    console.log('📍 [DataCardBuy] Request URL:', '/data_card');
    console.log('📦 [DataCardBuy] Request data:', {
      ...requestData,
      token: requestData.token ? `${requestData.token.substring(0, 10)}...` : 'undefined',
      pin: requestData.pin ? '****' : 'undefined'
    });
    console.log('🔍 [DataCardBuy] Full token for debugging:', requestData.token);
    console.log('🔍 [DataCardBuy] Full PIN for debugging:', requestData.pin);
    console.log('📋 [DataCardBuy] Request headers:', {
      'Content-Type': 'application/json',
    });

    try {
      const response = await apiClient.post('/data_card', requestData, {
        headers: {
          'Content-Type': 'application/json',
        }
        // Origin header is automatically set by the browser for web requests
      });
      
      console.log('✅ [DataCardBuy] Purchase response status:', response.status);
      console.log('📦 [DataCardBuy] Purchase response data:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ [DataCardBuy] Purchase error:', error);
      console.error('🔍 [DataCardBuy] Error details:', {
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
    planType: string,
    quantity: number,
    cardName: string,
    transactionPin: string,
    userToken: string // This should be the accessToken from localStorage
  ): DataCardPurchaseRequest => {
    return {
      network: networkId,
      quantity: quantity,
      card_name: cardName,
      plan_type: planType,
      token: userToken, // User authentication token (adex_key) for web
      pin: transactionPin // Transaction PIN for authentication
    };
  },

  // Validate quantity
  validateQuantity: (quantity: number): boolean => {
    return Number.isInteger(quantity) && quantity >= 1 && quantity <= 100;
  },

  // Validate card name
  validateCardName: (cardName: string): boolean => {
    return cardName.trim().length > 0 && cardName.length <= 200;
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
  parseResponse: (response: DataCardPurchaseResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      return {
        success: true,
        message: response.message || 'Data card purchase successful!',
        details: {
          network: response.network,
          requestId: response['request-id'],
          amount: response.amount,
          quantity: response.quantity,
          cardName: response.card_name,
          oldBalance: response.oldbal,
          newBalance: response.newbal,
          planType: response.plan_type,
          loadPin: response.load_pin,
          checkBalance: response.check_balance
        }
      };
    } else if (response.status === 'processing' || response.status === 'pending') {
      return {
        success: false,
        processing: true,
        message: response.message || 'Your data card purchase is being processed. Please wait...',
        details: {
          network: response.network,
          requestId: response['request-id'],
          amount: response.amount,
          quantity: response.quantity,
          cardName: response.card_name,
          planType: response.plan_type
        }
      };
    } else {
      return {
        success: false,
        message: response.message || 'Data card purchase failed. Please try again.',
        details: response
      };
    }
  }
};

export default dataCardBuyApi;
