import { apiClient } from '../api-config';

// Types for recharge card purchase
export interface RechargeCardPurchaseRequest {
  network: string;        // Network plan_id (e.g., "1" for MTN)
  quantity: number;       // Number of cards to purchase (1-100)
  card_name: string;      // Custom name for the card
  plan_type: string;      // Recharge card plan type
  token?: string;         // User token (if required)
  pin?: string;           // Transaction PIN
  user_id?: string;       // User ID (for app requests)
}

export interface RechargeCardPurchaseResponse {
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
  pin?: string;
  serial?: string;
  transid?: string;
  api_response?: string;
}

// Recharge card purchase service
const rechargeCardBuyApi = {
  // Purchase recharge card for WEB (using Origin header authentication)
  purchaseRechargeCardWeb: async (request: RechargeCardPurchaseRequest): Promise<RechargeCardPurchaseResponse> => {
    console.log('💳 [RechargeCardBuy] Starting recharge card purchase...');
    console.log('📋 [RechargeCardBuy] Original request:', request);
    
    const requestData = {
      network: request.network,
      quantity: request.quantity,
      card_name: request.card_name,
      plan_type: request.plan_type,
      token: request.token, // Add user token for web authentication
      pin: request.pin // Add transaction PIN
    };

    console.log('📍 [RechargeCardBuy] Request URL:', '/recharge_card');
    console.log('📦 [RechargeCardBuy] Request data:', {
      ...requestData,
      token: requestData.token ? `${requestData.token.substring(0, 10)}...` : 'undefined',
      pin: requestData.pin ? '****' : 'undefined'
    });
    console.log('🔍 [RechargeCardBuy] Full token for debugging:', requestData.token);
    console.log('🔍 [RechargeCardBuy] Full PIN for debugging:', requestData.pin);
    console.log('📋 [RechargeCardBuy] Request headers:', {
      'Content-Type': 'application/json',
    });

    try {
      const response = await apiClient.post('/recharge_card', requestData, {
        headers: {
          'Content-Type': 'application/json',
        }
        // Origin header is automatically set by the browser for web requests
      });
      
      console.log('✅ [RechargeCardBuy] Purchase response status:', response.status);
      console.log('📦 [RechargeCardBuy] Purchase response data:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ [RechargeCardBuy] Purchase error:', error);
      console.error('🔍 [RechargeCardBuy] Error details:', {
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
  ): RechargeCardPurchaseRequest => {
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
  parseResponse: (response: RechargeCardPurchaseResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      return {
        success: true,
        message: response.message || 'Recharge card purchase successful!',
        details: {
          network: response.network,
          requestId: response['request-id'],
          amount: response.amount,
          quantity: response.quantity,
          cardName: response.card_name,
          oldBalance: response.oldbal,
          newBalance: response.newbal,
          planType: response.plan_type,
          pin: response.pin,
          serial: response.serial,
          transid: response.transid
        }
      };
    } else if (response.status === 'processing' || response.status === 'pending') {
      return {
        success: false,
        processing: true,
        message: response.message || 'Your recharge card purchase is being processed. Please wait...',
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
        message: response.message || 'Recharge card purchase failed. Please try again.',
        details: response
      };
    }
  }
};

export default rechargeCardBuyApi;

