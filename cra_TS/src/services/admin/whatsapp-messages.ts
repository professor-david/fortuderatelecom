import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface WhatsAppMessage {
  id: number;
  message_id: string;
  from_phone: string;
  from_name: string | null;
  message_type: string;
  message_content: string | null;
  media_url: string | null;
  media_mime_type: string | null;
  direction: string;
  status: string | null;
  created_at: string;
  whatsapp_timestamp: string | null;
}

export interface WhatsAppMessagesResponse {
  status: string;
  messages: WhatsAppMessage[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface WhatsAppMessagesFilters {
  page?: number;
  per_page?: number;
  phone?: string;
  message_type?: string;
  direction?: string;
  date_from?: string;
  date_to?: string;
}

export interface SendWhatsAppMessageRequest {
  to: string;
  message: string;
}

export interface SendWhatsAppMessageResponse {
  status: string;
  message: string;
  message_id?: string;
  data?: any;
}

// ----------------------------------------------------------------------

export const whatsappMessagesService = {
  // Get WhatsApp messages
  getMessages: async (
    userToken: string,
    filters: WhatsAppMessagesFilters = {}
  ): Promise<WhatsAppMessagesResponse> => {
    try {
      console.log('💬 [WhatsAppMessages] Getting WhatsApp messages...');
      console.log('🔍 [WhatsAppMessages] Filters:', filters);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`/admin/whatsapp/messages/${userToken}/secure`, {
        params: {
          page: filters.page || 1,
          per_page: filters.per_page || 50,
          phone: filters.phone || '',
          message_type: filters.message_type || '',
          // allow blank (all) to match UI default instead of forcing incoming
          direction: typeof filters.direction === 'string' ? filters.direction : '',
          date_from: filters.date_from || '',
          date_to: filters.date_to || '',
        }
      });

      console.log('✅ [WhatsAppMessages] Response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error('Failed to fetch WhatsApp messages');
      }
    } catch (error: any) {
      console.error('❌ [WhatsAppMessages] Error:', error);
      console.error('❌ [WhatsAppMessages] Error response:', error.response?.data);
      console.error('❌ [WhatsAppMessages] Error status:', error.response?.status);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to view WhatsApp messages');
      }
      
      if (error.response?.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch WhatsApp messages');
    }
  },

  // Helper functions
  getMessageTypeLabel: (type: string): string => {
    switch (type.toLowerCase()) {
      case 'text': return 'Text';
      case 'interactive': return 'Interactive';
      case 'image': return 'Image';
      case 'video': return 'Video';
      case 'audio': return 'Audio';
      case 'document': return 'Document';
      case 'purchase_success': return 'Purchase Success';
      case 'purchase_processing': return 'Purchase Processing';
      case 'purchase_failed': return 'Purchase Failed';
      case 'purchase_exception': return 'Purchase Error';
      default: return type;
    }
  },

  getMessageTypeColor: (type: string): 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' => {
    switch (type.toLowerCase()) {
      case 'text': return 'default';
      case 'interactive': return 'primary';
      case 'image': return 'secondary';
      case 'video': return 'success';
      case 'audio': return 'warning';
      case 'document': return 'error';
      case 'purchase_success': return 'success';
      case 'purchase_processing': return 'warning';
      case 'purchase_failed': return 'error';
      case 'purchase_exception': return 'error';
      default: return 'default';
    }
  },

  formatDate: (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  },

  formatPhoneNumber: (phone: string): string => {
    // Format phone number for display
    if (phone.startsWith('234')) {
      return `+${phone}`;
    }
    return phone;
  },

  parseMessageContent: (content: string | null, type: string): string => {
    if (!content) return 'N/A';
    
    if (type === 'interactive') {
      try {
        const parsed = JSON.parse(content);
        if (parsed.type === 'button_reply') {
          return `Button: ${parsed.title || parsed.button_id || 'N/A'}`;
        } else if (parsed.type === 'list_reply') {
          return `List: ${parsed.title || parsed.id || 'N/A'}`;
        }
        return content;
      } catch (e) {
        return content;
      }
    }
    
    return content;
  },

  // Send WhatsApp message
  sendMessage: async (
    userToken: string,
    data: SendWhatsAppMessageRequest
  ): Promise<SendWhatsAppMessageResponse> => {
    try {
      console.log('📤 [WhatsAppMessages] Sending WhatsApp message...');
      console.log('📝 [WhatsAppMessages] Message data:', { to: data.to, messageLength: data.message.length });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!data.to || !data.message) {
        throw new Error('Recipient phone number and message are required');
      }

      const response = await apiClient.post(`/admin/whatsapp/send/${userToken}/secure`, {
        to: data.to,
        message: data.message,
      });

      console.log('✅ [WhatsAppMessages] Send message response:', response.data);

      if (response.data && response.data.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.data?.message || 'Failed to send message');
      }
    } catch (error: any) {
      console.error('❌ [WhatsAppMessages] Error sending message:', error);
      console.error('❌ [WhatsAppMessages] Error response:', error.response?.data);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to send WhatsApp messages');
      }
      
      if (error.response?.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to send WhatsApp message');
    }
  },
};

export default whatsappMessagesService;
