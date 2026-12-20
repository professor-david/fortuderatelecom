import { apiClient } from '../api-config';
import {
  toFlagString,
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  matchesStatus,
  type FlagValue,
} from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface UserRequest {
  id: number;
  username: string;
  title: string;
  message: string;
  date: string;
  transid: string;
  status: FlagValue;
  profile_image?: string;
}

export interface UserRequestsResponse {
  status: string;
  notif: UserRequest[];
  message?: string;
}

// ----------------------------------------------------------------------

export const userRequestsService = {
  getUserRequests: async (userToken: string): Promise<UserRequest[]> => {
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const response = await apiClient.get(`/system/notification/user/${userToken}/request`);

      if (response.data?.status === 'success') {
        return Array.isArray(response.data.notif) ? response.data.notif : [];
      }

      throw new Error(response.data?.message || 'Failed to fetch user requests');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch user requests');
    }
  },

  clearAllRequests: async (userToken: string): Promise<string> => {
    if (!userToken) {
      throw new Error('No access token found');
    }

    try {
      const response = await apiClient.get(`/clear/notification/clear/all/${userToken}/by/admin`);

      if (response.data?.status === 'success') {
        return response.data.message || 'All requests cleared successfully';
      }

      throw new Error(response.data?.message || 'Failed to clear requests');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to clear requests');
    }
  },

  formatDate: (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  },

  getStatusColor: (status: FlagValue): 'warning' | 'success' | 'error' | 'default' => {
    if (isTxProcessing(status)) return 'warning';
    if (isTxSuccess(status)) return 'success';
    if (isTxFail(status)) return 'error';
    return 'default';
  },

  getStatusLabel: (status: FlagValue): string => {
    const code = toFlagString(status);
    switch (code) {
      case '0':
        return 'Pending';
      case '1':
        return 'Completed';
      case '2':
        return 'Failed';
      case '3':
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  },

  isPending: (status: FlagValue): boolean => isTxProcessing(status),
  isCompleted: (status: FlagValue): boolean => isTxSuccess(status),
  isFailed: (status: FlagValue): boolean => isTxFail(status),
  isCancelled: (status: FlagValue): boolean => matchesStatus(status, '3'),
};
