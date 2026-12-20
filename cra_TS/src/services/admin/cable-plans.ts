import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface CablePlan {
  plan_id: number;
  cable_name: string;
  plan_name: string;
  plan_price: string;
  status: number;
  plan_status?: string; // "1" = active, "0" = inactive
  added_by?: string;
  username?: string; // from user join
  created_at?: string;
  updated_at?: string;
  // API fields
  adex1?: string;
  adex2?: string;
  adex3?: string;
  adex4?: string;
  adex5?: string;
  msorg1?: string;
  msorg2?: string;
  msorg3?: string;
  msorg4?: string;
  msorg5?: string;
  vtpass?: string;
  ncwallet?: string;
}

export interface CreateCablePlanRequest {
  cable_name: string;
  plan_name: string;
  plan_price: string;
  plan_id: string;
  // Optional API fields
  adex1?: string;
  adex2?: string;
  adex3?: string;
  adex4?: string;
  adex5?: string;
  msorg1?: string;
  msorg2?: string;
  msorg3?: string;
  msorg4?: string;
  msorg5?: string;
  vtpass?: string;
  ncwallet?: string;
}

export interface UpdateCablePlanRequest extends Partial<CreateCablePlanRequest> {
  id: number;
}

// ----------------------------------------------------------------------

class CablePlansService {
  async getCablePlans(): Promise<CablePlan[]> {
    try {
      console.log('🔍 [CablePlans] Fetching cable plans...');
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.get(`/all/system/plan/purchase/by/adex/${userToken}/secure`);

      console.log('✅ [CablePlans] Get plans response:', response.data);

      if (response.data.cable_plans) {
        return response.data.cable_plans || [];
      }

      throw new Error(response.data.message || 'Failed to fetch cable plans');
    } catch (error: any) {
      console.error('❌ [CablePlans] Error fetching plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch cable plans');
    }
  }

  async getCablePlan(id: number): Promise<CablePlan> {
    try {
      console.log(`🔍 [CablePlans] Fetching cable plan ${id}...`);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/system/cable/plan/edit/user/safe/url/${userToken}/secure`, {
        plan_id: id
      });

      console.log('✅ [CablePlans] Get plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.plan;
      }

      throw new Error(response.data.message || 'Failed to fetch cable plan');
    } catch (error: any) {
      console.error('❌ [CablePlans] Error fetching plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch cable plan');
    }
  }

  async updateCablePlan(data: UpdateCablePlanRequest): Promise<CablePlan> {
    try {
      console.log('🔍 [CablePlans] Updating cable plan...', data);
      
      const userToken = localStorage.getItem('accessToken');
      
      // Remove id from data since it goes in the URL
      const { id, ...updateData } = data;
      
      const response = await apiClient.post(`/system/admin/edit/cableplan/cableplan/adex/secure/boss/asd/asd/changes/${userToken}/secure`, updateData);

      console.log('✅ [CablePlans] Update plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to update cable plan');
    } catch (error: any) {
      console.error('❌ [CablePlans] Error updating plan:', error);
      
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        const errorMessage = Object.values(validationErrors).flat().join(', ');
        throw new Error(errorMessage);
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to update cable plan');
    }
  }

  async createCablePlan(planData: any): Promise<CablePlan> {
    try {
      console.log('➕ [CablePlans] Creating new cable plan:', planData);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/add/cable/plan/new/adex/safe/url/${userToken}/secure`, planData);

      console.log('✅ [CablePlans] Create response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to create cable plan');
    } catch (error: any) {
      console.error('❌ [CablePlans] Error creating plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to create cable plan');
    }
  }

  async deleteCablePlans(planIds: string[]): Promise<void> {
    try {
      console.log(`🔍 [CablePlans] Deleting cable plans:`, planIds);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/delete/cable/adex/plans/hacker/${userToken}/system`, {
        plan_id: planIds
      });

      console.log('✅ [CablePlans] Delete plans response:', response.data);

      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to delete cable plans');
      }
    } catch (error: any) {
      console.error('❌ [CablePlans] Error deleting plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete cable plans');
    }
  }
}

export const cablePlansService = new CablePlansService();
