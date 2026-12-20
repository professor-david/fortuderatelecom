import { apiClient } from '../api-config';

// Types for electricity purchase
export interface ElectricityPurchaseRequest {
  disco: string;           // Disco provider ID
  meter_number: string;    // Meter number
  meter_type: string;      // prepaid or postpaid
  amount: string;          // Amount as string
  token: string;           // User authentication token
  pin: string;             // Transaction PIN
  bypass: string;          // Bypass validation as string
}

export interface ElectricityPurchaseResponse {
  status: string;
  message: string;
  disco?: string;
  meter_number?: string;
  meter_type?: string;
  customer_name?: string;
  amount?: string;
  token?: string;
  units?: string;
  'request-id'?: string;
  oldbal?: string;
  newbal?: string;
}

export interface MeterValidationRequest {
  disco: string;
  meter_number: string;
  meter_type: string;
}

export interface MeterValidationResponse {
  status: string;
  message: string;
  name?: string;           // Customer name (matches cable validation response)
  customer_name?: string;
  customer_address?: string;
  meter_number?: string;
  disco?: string;
}

// Electricity purchase service
const electricityBuyApi = {
  // Purchase electricity for WEB (using Origin header authentication)
  purchaseElectricityWeb: async (request: ElectricityPurchaseRequest): Promise<ElectricityPurchaseResponse> => {
    try {
      console.log('⚡ [ElectricityBuy] Starting electricity purchase...');
      console.log('📍 [ElectricityBuy] Request URL: /bill');
      console.log('📦 [ElectricityBuy] Purchase data:', {
        disco: request.disco,
        meter_number: request.meter_number,
        meter_type: request.meter_type,
        amount: request.amount,
        bypass: request.bypass,
        token: request.token ? `${request.token.substring(0, 10)}...` : 'undefined',
        // Don't log the transaction PIN for security
        pin: '****'
      });

      const response = await apiClient.post('/bill', request);

      console.log('✅ [ElectricityBuy] Purchase response status:', response.status);
      console.log('📦 [ElectricityBuy] Purchase response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [ElectricityBuy] Purchase error:', error);
      throw error;
    }
  },

  // Validate meter number
  validateMeterNumber: async (request: MeterValidationRequest): Promise<MeterValidationResponse> => {
    try {
      console.log('🔍 [ElectricityBuy] Validating meter number...');
      console.log('� [ElectricityBuy] Request URL: /bill/bill-validation');
      console.log('🔑 [ElectricityBuy] Disco:', request.disco);
      console.log('🔑 [ElectricityBuy] Meter Number:', request.meter_number);
      console.log('🔑 [ElectricityBuy] Meter Type:', request.meter_type);

      const response = await apiClient.get('/bill/bill-validation', {
        params: {
          disco: request.disco,
          meter_number: request.meter_number,
          meter_type: request.meter_type,
          _t: Date.now() // Add timestamp to prevent caching
        },
        headers: {
          'Content-Type': 'application/json'
        }
        // Origin header is automatically set by the browser for web requests
      });

      console.log('✅ [ElectricityBuy] Validation response status:', response.status);
      console.log('📦 [ElectricityBuy] Validation response data:', response.data);
      console.log('🔍 [ElectricityBuy] Full response object:', response);

      return response.data;
    } catch (error: any) {
      console.error('❌ [ElectricityBuy] Validation error:', error);
      console.error('🔍 [ElectricityBuy] Error response:', error.response);
      console.error('🔍 [ElectricityBuy] Error response data:', error.response?.data);
      console.error('🔍 [ElectricityBuy] Error response status:', error.response?.status);
      throw error;
    }
  },


  
  // Get disco list
  getDiscoList: async (): Promise<any[]> => {
    try {
      console.log('🏢 [ElectricityBuy] Getting disco list...');
      console.log('📍 [ElectricityBuy] Request URL: /website/app/bill/list');

      const response = await apiClient.get('/website/app/bill/list', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [ElectricityBuy] Disco list response status:', response.status);
      console.log('📦 [ElectricityBuy] Disco list response data:', response.data);

      // Debug: Log first disco structure if available
      if (response.data && response.data.disco && response.data.disco.length > 0) {
        console.log('🔍 [ElectricityBuy] First disco structure:', response.data.disco[0]);
        console.log('🔍 [ElectricityBuy] First disco fields:', Object.keys(response.data.disco[0]));
      }

      return response.data.disco || [];
    } catch (error: any) {
      console.error('❌ [ElectricityBuy] Failed to get disco list:', error);
      throw error;
    }
  },

  // Format purchase request
  formatPurchaseRequest: (
    disco: string,
    meterNumber: string,
    meterType: string,
    amount: number,
    transactionPin: string,
    userToken: string,
    bypassValidation: boolean = false
  ): ElectricityPurchaseRequest => {
    return {
      disco,
      meter_number: meterNumber,
      meter_type: meterType,
      amount: amount.toString(),
      token: userToken,
      pin: transactionPin,
      bypass: bypassValidation.toString()
    };
  },

  // Validate electricity purchase data
  validatePurchaseData: (data: Partial<ElectricityPurchaseRequest>): {
    isValid: boolean;
    errors: string[];
  } => {
    const errors: string[] = [];

    if (!data.disco || data.disco.trim() === '') {
      errors.push('Please select an electricity provider');
    }

    if (!data.meter_number || data.meter_number.trim() === '') {
      errors.push('Please enter meter number');
    } else if (!electricityBuyApi.validateMeterNumberFormat(data.meter_number)) {
      errors.push('Please enter a valid meter number (8-20 digits)');
    }

    if (!data.meter_type || data.meter_type.trim() === '') {
      errors.push('Please select meter type');
    }

    if (!data.amount || data.amount.trim() === '') {
      errors.push('Please enter amount');
    } else {
      const numAmount = parseFloat(data.amount);
      if (!electricityBuyApi.validateAmount(numAmount)) {
        errors.push('Amount must be between ₦100 and ₦50,000');
      }
    }

    if (!data.token || data.token.trim() === '') {
      errors.push('Authentication token required');
    }

    if (!data.pin || data.pin.trim() === '') {
      errors.push('Please enter your transaction PIN');
    } else if (!electricityBuyApi.validateTransactionPin(data.pin)) {
      errors.push('Transaction PIN must be exactly 4 digits');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validate meter number format
  validateMeterNumberFormat: (meterNumber: string): boolean => {
    // Basic meter number validation - should be numeric and between 8-20 digits
    const meterRegex = /^[0-9]{8,20}$/;
    return meterRegex.test(meterNumber);
  },

  // Validate amount
  validateAmount: (amount: number): boolean => {
    return amount >= 100 && amount <= 50000;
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
  parseResponse: (response: ElectricityPurchaseResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      // Create enhanced message with token if available
      let enhancedMessage = response.message || 'Electricity bill payment successful!';

      if (response.token) {
        enhancedMessage += `\n\n🎫 ${response.token}`;
      }

      return {
        success: true,
        message: enhancedMessage,
        details: {
          disco: response.disco,
          meterNumber: response.meter_number,
          meterType: response.meter_type,
          customerName: response.customer_name,
          amount: response.amount,
          units: response.units,
          token: response.token,
          requestId: response['request-id'],
          oldBalance: response.oldbal,
          newBalance: response.newbal
        }
      };
    } else if (response.status === 'processing' || response.status === 'pending') {
      return {
        success: false,
        processing: true,
        message: response.message || 'Your electricity bill payment is being processed. Please wait...',
        details: {
          disco: response.disco,
          meterNumber: response.meter_number,
          meterType: response.meter_type,
          amount: response.amount,
          requestId: response['request-id']
        }
      };
    } else {
      return {
        success: false,
        message: response.message || 'Electricity bill payment failed. Please try again.',
        details: response
      };
    }
  },

  // Helper functions
  // Get disco provider by ID
  getDiscoProviderById: (discos: any[], id: string): any | undefined => {
    return discos.find(disco => disco.id === id || disco.disco_id === id);
  }
};

export default electricityBuyApi;
