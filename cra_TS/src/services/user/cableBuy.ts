import { apiClient } from '../api-config';

// Types for cable purchase
export interface CablePurchaseRequest {
  cable: string;           // Cable provider ID (1=GOTV, 2=DSTV, 3=STARTIME)
  cable_plan: string;      // Cable plan ID
  iuc: string;             // IUC/Smart card number
  bypass: boolean;         // Bypass IUC validation
  token: string;           // User authentication token
  pin: string;             // Transaction PIN
}

export interface CablePurchaseResponse {
  status: string;
  message: string;
  cable_name?: string;
  cable_plan?: string;
  iuc?: string;
  amount?: number;
  oldbal?: string;
  newbal?: string;
  'request-id'?: string;
  customer_name?: string;
}

const cableBuyApi = {
  // Purchase cable subscription
  purchaseCable: async (purchaseData: CablePurchaseRequest): Promise<CablePurchaseResponse> => {
    try {
      console.log('🔌 [CableBuy] Starting cable purchase...');
      console.log('📍 [CableBuy] Request URL: /cable');
      console.log('📦 [CableBuy] Purchase data:', {
        cable: purchaseData.cable,
        cable_plan: purchaseData.cable_plan,
        iuc: purchaseData.iuc,
        bypass: purchaseData.bypass,
        token: purchaseData.token ? `${purchaseData.token.substring(0, 10)}...` : 'undefined',
        // Don't log the transaction PIN for security
        pin: '****'
      });

      const response = await apiClient.post('/cable', purchaseData);

      console.log('✅ [CableBuy] Cable purchase response status:', response.status);
      console.log('📦 [CableBuy] Cable purchase response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [CableBuy] Cable purchase error:', error);
      throw error;
    }
  },

  // Validate cable purchase data
  validatePurchaseData: (data: Partial<CablePurchaseRequest>): {
    isValid: boolean;
    errors: string[];
  } => {
    const errors: string[] = [];

    if (!data.cable || data.cable.trim() === '') {
      errors.push('Please select a cable provider');
    }

    if (!data.cable_plan || data.cable_plan.trim() === '') {
      errors.push('Please select a cable plan');
    }

    if (!data.iuc || data.iuc.trim() === '') {
      errors.push('Please enter IUC/Smart Card Number');
    } else if (!cableBuyApi.validateIUCFormat(data.iuc)) {
      errors.push('Please enter a valid IUC/Smart Card Number (8-15 digits)');
    }

    if (!data.token || data.token.trim() === '') {
      errors.push('Authentication token required');
    }

    if (!data.pin || data.pin.trim() === '') {
      errors.push('Please enter your transaction PIN');
    } else if (!cableBuyApi.validateTransactionPin(data.pin)) {
      errors.push('Transaction PIN must be exactly 4 digits');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validate IUC format
  validateIUCFormat: (iuc: string): boolean => {
    const iucRegex = /^[0-9]{8,15}$/;
    return iucRegex.test(iuc);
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
  parseResponse: (response: CablePurchaseResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      return {
        success: true,
        message: response.message || 'Cable subscription successful!',
        details: {
          cable_name: response.cable_name,
          cable_plan: response.cable_plan,
          iuc: response.iuc,
          amount: response.amount,
          oldBalance: response.oldbal,
          newBalance: response.newbal,
          requestId: response['request-id'],
          customerName: response.customer_name
        }
      };
    } else if (response.status === 'processing' || response.status === 'pending') {
      return {
        success: false,
        processing: true,
        message: response.message || 'Your cable subscription is being processed. Please wait...',
        details: {
          cable_name: response.cable_name,
          cable_plan: response.cable_plan,
          iuc: response.iuc,
          amount: response.amount,
          requestId: response['request-id'],
          customerName: response.customer_name
        }
      };
    } else {
      return {
        success: false,
        message: response.message || 'Cable subscription failed. Please try again.',
        details: response
      };
    }
  }
};

export default cableBuyApi;
