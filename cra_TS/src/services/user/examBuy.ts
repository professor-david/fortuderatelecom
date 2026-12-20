import { apiClient } from '../api-config';

// Types for exam purchase
export interface ExamPurchaseRequest {
  exam: string;              // Exam plan ID (backend expects 'exam', not 'exam_id')
  quantity: string;          // Number of pins as string
  token: string;             // User authentication token
  pin: string;               // Transaction PIN
}

export interface ExamPurchaseResponse {
  status: string;
  message: string;
  exam_name?: string;
  plan_name?: string;
  quantity?: string;
  amount?: string | number;
  pins?: string[];           // Array of generated pins (MSORG format)
  pin?: string;              // Single pin (backend format)
  'request-id'?: string;
  transid?: string;
  oldbal?: string | number;
  newbal?: string | number;
  username?: string;
  date?: string;
}

// Exam purchase service
const examBuyApi = {
  // Purchase exam pins for WEB (using Origin header authentication)
  purchaseExamPinWeb: async (request: ExamPurchaseRequest): Promise<ExamPurchaseResponse> => {
    try {
      console.log('📚 [ExamBuy] Starting exam pin purchase...');
      console.log('📍 [ExamBuy] Request URL: /exam');
      console.log('📦 [ExamBuy] Purchase data:', {
        exam: request.exam,
        quantity: request.quantity,
        token: request.token ? `${request.token.substring(0, 10)}...` : 'undefined',
        // Don't log the transaction PIN for security
        pin: '****'
      });

      const response = await apiClient.post('/exam', request);

      console.log('✅ [ExamBuy] Purchase response status:', response.status);
      console.log('📦 [ExamBuy] Purchase response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [ExamBuy] Purchase error:', error);
      throw error;
    }
  },

  // Format purchase request
  formatPurchaseRequest: (
    planId: string,
    quantity: number,
    transactionPin: string,
    userToken: string
  ): ExamPurchaseRequest => {
    return {
      exam: planId,           // Backend expects 'exam' field with plan_id
      quantity: quantity.toString(),
      token: userToken,
      pin: transactionPin
    };
  },

  // Validate exam purchase data
  validatePurchaseData: (data: Partial<ExamPurchaseRequest>): {
    isValid: boolean;
    errors: string[];
  } => {
    const errors: string[] = [];

    if (!data.exam || data.exam.trim() === '') {
      errors.push('Please select an exam plan');
    }

    if (!data.quantity || data.quantity.trim() === '') {
      errors.push('Please enter quantity');
    } else {
      const numQuantity = parseInt(data.quantity);
      if (!examBuyApi.validateQuantity(numQuantity)) {
        errors.push('Quantity must be between 1 and 10');
      }
    }

    if (!data.token || data.token.trim() === '') {
      errors.push('Authentication token required');
    }

    if (!data.pin || data.pin.trim() === '') {
      errors.push('Please enter your transaction PIN');
    } else if (!examBuyApi.validateTransactionPin(data.pin)) {
      errors.push('Transaction PIN must be exactly 4 digits');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validate quantity
  validateQuantity: (quantity: number): boolean => {
    return quantity >= 1 && quantity <= 10;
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
  parseResponse: (response: ExamPurchaseResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      // Create enhanced message with pins if available
      let enhancedMessage = response.message || 'Exam pin purchase successful!';

      // Handle both single pin and multiple pins formats
      let pins: string[] = [];

      // Check for multiple pins (MSORG format)
      if (response.pins && Array.isArray(response.pins) && response.pins.length > 0) {
        pins = response.pins;
      }
      // Check for single pin (backend format)
      else if (response.pin && typeof response.pin === 'string' && response.pin.trim() !== '') {
        pins = [response.pin.trim()];
      }

      // Add pins to message if available
      if (pins.length > 0) {
        enhancedMessage += `\n\n🎫 Your Exam Pin${pins.length > 1 ? 's' : ''}:\n`;
        pins.forEach((pin, index) => {
          if (pins.length === 1) {
            enhancedMessage += `📌 ${pin}`;
          } else {
            enhancedMessage += `📌 Pin ${index + 1}: ${pin}\n`;
          }
        });
      }

      return {
        success: true,
        message: enhancedMessage,
        details: {
          examName: response.exam_name,
          planName: response.plan_name,
          quantity: response.quantity,
          amount: response.amount,
          pins: pins, // Normalized pins array
          singlePin: response.pin, // Original single pin
          requestId: response['request-id'] || response.transid,
          oldBalance: response.oldbal,
          newBalance: response.newbal,
          username: response.username,
          date: response.date
        }
      };
    } else if (response.status === 'processing' || response.status === 'pending') {
      return {
        success: false,
        processing: true,
        message: response.message || 'Your exam pin purchase is being processed. Please wait...',
        details: {
          examName: response.exam_name,
          planName: response.plan_name,
          quantity: response.quantity,
          amount: response.amount,
          requestId: response['request-id']
        }
      };
    } else {
      return {
        success: false,
        message: response.message || 'Exam pin purchase failed. Please try again.',
        details: response
      };
    }
  },

  // Helper functions
  // Get exam provider by ID
  getExamProviderById: (exams: any[], id: string): any | undefined => {
    return exams.find(exam => exam.id === id || exam.exam_id === id);
  },

  // Get exam plan by ID
  getExamPlanById: (plans: any[], id: string): any | undefined => {
    return plans.find(plan => plan.plan_id === id);
  },

  // Calculate total cost including charges
  calculateTotalCost: (planPrice: number, quantity: number, charges: number = 0): number => {
    return (planPrice * quantity) + charges;
  },

  // Format exam pins for display
  formatExamPins: (pins: string[]): string => {
    if (!pins || pins.length === 0) return 'No pins generated';

    if (pins.length === 1) {
      return `📌 ${pins[0]}`;
    }

    return pins.map((pin, index) => `📌 Pin ${index + 1}: ${pin}`).join('\n');
  },

  // Format single exam pin for display
  formatSingleExamPin: (pin: string): string => {
    if (!pin || pin.trim() === '') return 'No pin generated';
    return `📌 ${pin.trim()}`;
  },

  // Extract pins from response (handles both formats)
  extractPins: (response: ExamPurchaseResponse): string[] => {
    // Check for multiple pins (MSORG format)
    if (response.pins && Array.isArray(response.pins) && response.pins.length > 0) {
      return response.pins;
    }
    // Check for single pin (backend format)
    else if (response.pin && typeof response.pin === 'string' && response.pin.trim() !== '') {
      return [response.pin.trim()];
    }
    return [];
  },

  // Validate exam pin format (basic validation)
  validateExamPinFormat: (pin: string): boolean => {
    // Basic validation - should be alphanumeric and between 8-20 characters
    const pinRegex = /^[A-Z0-9]{8,20}$/;
    return pinRegex.test(pin);
  },

  // Copy pin to clipboard (if supported)
  copyPinToClipboard: async (pin: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(pin);
        return true;
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = pin;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return true;
      }
    } catch (error) {
      console.error('Failed to copy pin to clipboard:', error);
      return false;
    }
  }
};

export default examBuyApi;
