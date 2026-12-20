import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface CommissionRow {
  id: number;
  service: string;
  type: 'percent' | 'flat';
  value: number | null;
  status: number;
  added_by: string | null;
  date: string | null;
}

export interface SaveCommissionRequest {
  service: string;
  type: 'percent' | 'flat';
  value: number | null;
  status: 0 | 1;
}

// ----------------------------------------------------------------------

export const commissionService = {
  getAll: async (): Promise<CommissionRow[]> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) throw new Error('No access token found');

      const response = await apiClient.get(`/commission/${userToken}/secure`);

      if (response.data?.status === 'success') {
        return response.data.data || [];
      }

      throw new Error(response.data?.message || 'Failed to fetch commission rules');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch commission rules');
    }
  },

  save: async (data: SaveCommissionRequest): Promise<void> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) throw new Error('No access token found');

      const response = await apiClient.post(`/commission/${userToken}/secure`, data);

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to save commission rule');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to save commission rule');
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) throw new Error('No access token found');

      const response = await apiClient.delete(`/commission/${id}/${userToken}/secure`);

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to delete commission rule');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete commission rule');
    }
  },
};
