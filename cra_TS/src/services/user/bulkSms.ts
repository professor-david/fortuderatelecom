import { apiClient } from '../api-config';
import { handleAuthError } from '../../auth/utils';

// Types for bulk SMS
export interface BulkSmsRequest {
  number: string;              // Comma-separated phone numbers
  message: string;             // SMS message content
  sender: string;              // Sender name (max 11 characters)
  token: string;               // User authentication token
  pin: string;                 // Transaction PIN
}

export interface BulkSmsResponse {
  status: string;
  message: string;
  amount?: number;
  newbal?: number;
  oldbal?: number;
  transid?: string;
  'request-id'?: string;
  plan_date?: string;
  correct_number?: string;     // Valid phone numbers
  wrong_number?: string;       // Invalid phone numbers
  total_number?: number;
  total_correct_number?: number;
  total_wrong_number?: number;
  sender_name?: string;
}

export interface BulkSmsChargesResponse {
  status?: string;
  charges?: number;
  per_sms?: number;
  amount?: number;  // Backend returns this field
}

const bulkSmsApi = {
  // Send bulk SMS
  sendBulkSms: async (request: BulkSmsRequest): Promise<BulkSmsResponse> => {
    try {
      console.log('📱 [BulkSms] Sending bulk SMS...');
      console.log('📍 [BulkSms] Request URL: /bulksms');
      console.log('📦 [BulkSms] SMS data:', {
        numbers_count: request.number.split(',').length,
        message_length: request.message.length,
        sender: request.sender,
        token: request.token ? `${request.token.substring(0, 10)}...` : 'undefined',
        // Don't log the transaction PIN for security
        pin: '****'
      });

      const response = await apiClient.post('/bulksms', request);

      console.log('✅ [BulkSms] SMS response status:', response.status);
      console.log('📦 [BulkSms] SMS response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [BulkSms] SMS send error:', error);
      handleAuthError(error, 'BulkSms.sendBulkSms');
      throw error;
    }
  },

  // Get SMS charges calculation
  getSmsCharges: async (): Promise<BulkSmsChargesResponse> => {
    try {
      console.log('💰 [BulkSms] Getting SMS charges...');
      console.log('📍 [BulkSms] Request URL: /bulksms/cal/admin');

      const response = await apiClient.get('/bulksms/cal/admin', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [BulkSms] Charges response status:', response.status);
      console.log('📦 [BulkSms] Charges response data:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [BulkSms] Charges fetch error:', error);
      handleAuthError(error, 'BulkSms.getSmsCharges');
      throw error;
    }
  },

  // Format bulk SMS request
  formatSmsRequest: (
    numbers: string,
    message: string,
    sender: string,
    transactionPin: string,
    userToken: string
  ): BulkSmsRequest => {
    return {
      number: numbers,
      message: message,
      sender: sender,
      token: userToken,
      pin: transactionPin
    };
  },

  // Validate bulk SMS data
  validateSmsData: (data: Partial<BulkSmsRequest>): {
    isValid: boolean;
    errors: string[];
  } => {
    const errors: string[] = [];

    if (!data.number || data.number.trim() === '') {
      errors.push('Please enter phone numbers');
    } else {
      const numbers = bulkSmsApi.parsePhoneNumbers(data.number);
      if (numbers.length === 0) {
        errors.push('Please enter valid phone numbers');
      }
    }

    if (!data.message || data.message.trim() === '') {
      errors.push('Please enter SMS message');
    } else if (data.message.length > 160) {
      errors.push('Message must be 160 characters or less');
    }

    if (!data.sender || data.sender.trim() === '') {
      errors.push('Please enter sender name');
    } else if (data.sender.length > 11) {
      errors.push('Sender name must be 11 characters or less');
    }

    if (!data.token || data.token.trim() === '') {
      errors.push('Authentication token required');
    }

    if (!data.pin || data.pin.trim() === '') {
      errors.push('Please enter your transaction PIN');
    } else if (!bulkSmsApi.validateTransactionPin(data.pin)) {
      errors.push('Transaction PIN must be exactly 4 digits');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Parse phone numbers from string
  parsePhoneNumbers: (numbersString: string): string[] => {
    if (!numbersString || numbersString.trim() === '') return [];
    
    // Split by comma, semicolon, or newline
    const numbers = numbersString
      .split(/[,;\n]/)
      .map(num => num.trim())
      .filter(num => num.length > 0)
      .map(num => {
        // Remove any non-digit characters except +
        let cleaned = num.replace(/[^\d+]/g, '');
        
        // Handle Nigerian numbers
        if (cleaned.startsWith('0')) {
          cleaned = '+234' + cleaned.substring(1);
        } else if (cleaned.startsWith('234')) {
          cleaned = '+' + cleaned;
        } else if (!cleaned.startsWith('+')) {
          cleaned = '+234' + cleaned;
        }
        
        return cleaned;
      })
      .filter(num => bulkSmsApi.validatePhoneNumber(num));

    // Remove duplicates
    return Array.from(new Set(numbers));
  },

  // Validate single phone number
  validatePhoneNumber: (phoneNumber: string): boolean => {
    // Basic validation for Nigerian numbers
    const phoneRegex = /^\+234[789][01]\d{8}$/;
    return phoneRegex.test(phoneNumber);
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

  // Calculate total cost
  calculateTotalCost: (numberOfSms: number, perSmsRate: number): number => {
    return numberOfSms * perSmsRate;
  },

  // Parse API response for user-friendly messages
  parseResponse: (response: BulkSmsResponse): {
    success: boolean;
    processing?: boolean;
    message: string;
    details?: any;
  } => {
    if (response.status === 'success' || response.status === 'ok') {
      let enhancedMessage = response.message || 'Bulk SMS sent successfully!';
      
      // Add delivery details if available
      if (response.total_correct_number && response.total_wrong_number !== undefined) {
        enhancedMessage += `\n\n📊 Delivery Summary:`;
        enhancedMessage += `\n✅ Delivered: ${response.total_correct_number} SMS`;
        if (response.total_wrong_number > 0) {
          enhancedMessage += `\n❌ Failed: ${response.total_wrong_number} SMS`;
        }
        enhancedMessage += `\n📱 Total Numbers: ${response.total_number}`;
      }
      
      return {
        success: true,
        message: enhancedMessage,
        details: {
          amount: response.amount,
          transactionId: response.transid || response['request-id'],
          oldBalance: response.oldbal,
          newBalance: response.newbal,
          correctNumbers: response.correct_number,
          wrongNumbers: response.wrong_number,
          totalNumbers: response.total_number,
          totalCorrect: response.total_correct_number,
          totalWrong: response.total_wrong_number,
          senderName: response.sender_name,
          planDate: response.plan_date
        }
      };
    } else if (response.status === 'processing' || response.status === 'pending') {
      return {
        success: false,
        processing: true,
        message: response.message || 'Your bulk SMS is being processed. Please wait...',
        details: response
      };
    } else {
      return {
        success: false,
        message: response.message || 'Bulk SMS failed. Please try again.',
        details: response
      };
    }
  },

  // Format phone numbers for display
  formatPhoneNumbers: (numbers: string[]): string => {
    if (numbers.length === 0) return 'No numbers';
    if (numbers.length === 1) return numbers[0];
    if (numbers.length <= 3) return numbers.join(', ');
    return `${numbers.slice(0, 3).join(', ')} and ${numbers.length - 3} more`;
  },

  // Count SMS pages (160 chars per page)
  countSmsPages: (message: string): number => {
    if (!message) return 0;
    return Math.ceil(message.length / 160);
  },

  // Get character count info
  getCharacterInfo: (message: string): {
    length: number;
    remaining: number;
    pages: number;
    isValid: boolean;
  } => {
    const length = message.length;
    const maxLength = 160;
    const remaining = maxLength - length;
    const pages = bulkSmsApi.countSmsPages(message);
    
    return {
      length,
      remaining,
      pages,
      isValid: length <= maxLength && length > 0
    };
  }
};

export default bulkSmsApi;
