import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface DataPlanApiRouting {
  id: number;
  network: string;
  plan_id: number | null;
  plan_type: string | null;
  plan_size: string | null;
  api_provider: string;
  priority: number;
  status: number | string;
  created_at: string;
  updated_at: string;
}

export interface DataPlan {
  plan_id: number;
  plan_name: string;
  plan_size: string;
  plan_type: string;
  plan_day: string | number;
  /** Smart user price (from `data_plan.smart`); API may return string from MySQL */
  smart?: number | string | null;
}

export interface CreateDataPlanApiRoutingRequest {
  network: string;
  plan_id?: number | null;
  plan_type?: string | null;
  plan_size?: string | null;
  api_provider: string;
  priority?: number;
  status?: number | string;
  routing_id?: number;
}

// ----------------------------------------------------------------------

export const dataPlanApiRoutingService = {
  getRoutingRules: async (): Promise<DataPlanApiRouting[]> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/data/plan/api/routing/${userToken}/secure`);
      
      if (response.data?.status === 'success') {
        return response.data.data || [];
      }
      
      throw new Error(response.data?.message || 'Failed to fetch routing rules');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch routing rules');
    }
  },

  createOrUpdateRoutingRule: async (data: CreateDataPlanApiRoutingRequest): Promise<DataPlanApiRouting> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.post(`/data/plan/api/routing/${userToken}/secure`, data);
      
      if (response.data?.status === 'success') {
        return response.data.data || data as any;
      }
      
      throw new Error(response.data?.message || 'Failed to save routing rule');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to save routing rule');
    }
  },

  deleteRoutingRule: async (routingId: number): Promise<void> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.delete(`/data/plan/api/routing/${routingId}/${userToken}/secure`);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to delete routing rule');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete routing rule');
    }
  },

  getDataPlansByNetwork: async (network: string): Promise<DataPlan[]> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/data/plan/api/routing/plans/${network}/${userToken}/secure`);
      
      if (response.data?.status === 'success') {
        return response.data.data || [];
      }
      
      throw new Error(response.data?.message || 'Failed to fetch data plans');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch data plans');
    }
  }
};

