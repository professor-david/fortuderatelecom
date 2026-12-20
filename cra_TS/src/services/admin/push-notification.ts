import { apiClient } from '../api-config';

export type PushBroadcastPayload = {
  title: string;
  body: string;
  data?: Record<string, any>;
  image_url?: string;
};

export type PushBroadcastResponse = {
  status: string;
  message: string;
};

export const pushNotificationService = {
  broadcast: async (userToken: string, payload: PushBroadcastPayload): Promise<PushBroadcastResponse> => {
    try {
      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`/system/admin/push/broadcast/${userToken}/secure`, payload);

      return response.data;
    } catch (error: any) {
      console.error('❌ [PushNotification] Broadcast error:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to send push notification');
    }
  },
};

