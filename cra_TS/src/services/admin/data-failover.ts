import { apiClient } from '../api-config';
import type { DataPlan } from './data-plan-api-routing';
import { dataPlanApiRoutingService } from './data-plan-api-routing';

// ----------------------------------------------------------------------

export interface DataFailoverRow {
  id: number;
  network: string;
  plan_id: number;
  plan_type: string;
  api_provider: string;
  /** Lower number = tried earlier. Default 100. Optional for legacy rows. */
  priority?: number | null;
  enabled?: boolean | number;
  status?: number;
  created_at: string;
  updated_at: string;
  /** From joined data_plan (e.g. plan_name + plan_size => "1GB") */
  plan_name?: string | null;
  plan_size?: string | null;
}

export interface CreateDataFailoverRequest {
  network: string;
  plan_id: number;
  plan_type: string;
  api_provider: string;
  priority?: number;
  enabled?: boolean;
  status?: number;
  failover_id?: number;
}

// ----------------------------------------------------------------------

export const dataFailoverService = {
  getFailoverRules: async (): Promise<DataFailoverRow[]> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/data/plan/api/failover/${userToken}/secure`);

      if (response.data?.status === 'success') {
        return response.data.data || [];
      }

      throw new Error(response.data?.message || 'Failed to fetch failover rules');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch failover rules');
    }
  },

  createOrUpdateFailover: async (data: CreateDataFailoverRequest): Promise<void> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.post(`/data/plan/api/failover/${userToken}/secure`, data);

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to save failover rule');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to save failover rule');
    }
  },

  deleteFailover: async (failoverId: number): Promise<void> => {
    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.delete(`/data/plan/api/failover/${failoverId}/${userToken}/secure`);

      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to delete failover rule');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete failover rule');
    }
  },

  /** Reuse same endpoint as routing: plans by network */
  getDataPlansByNetwork: (network: string): Promise<DataPlan[]> =>
    dataPlanApiRoutingService.getDataPlansByNetwork(network),
};
