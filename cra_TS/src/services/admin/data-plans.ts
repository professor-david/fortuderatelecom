import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface DataPlan {
  id: number;
  network: string;
  plan_type: string;
  plan_name: string;
  plan_size: string;
  smart: string;
  awuf: string;
  agent: string;
  special: string;
  api: string;
  plan_id: string;
  plan_day?: string;
  added_by?: string;
  username?: string; // from user join
  plan_status?: string; // "1" = active, "0" = inactive
  created_at?: string;
  updated_at?: string;
  // ADEX API fields
  adex1?: string;
  adex2?: string;
  adex3?: string;
  adex4?: string;
  adex5?: string;
  // MSORG API fields
  msorg1?: string;
  msorg2?: string;
  msorg3?: string;
  msorg4?: string;
  msorg5?: string;
  // Virus API fields
  virus1?: string;
  virus2?: string;
  virus3?: string;
  virus4?: string;
  virus5?: string;
  autopilotng?: string;
  // Free API fields
  free1?: string;
  free2?: string;
  free3?: string;
  free4?: string;
  free5?: string;
  // Other API fields
  simserver?: string;
  simhosting?: string;
  msplug?: string;
  smeplug?: string;
  ogdamns?: string;
  easyaccess?: string;
  megasub?: string;
  megasubcloud?: string;
}

export interface CreateDataPlanRequest {
  network: string;
  plan_name: string;
  plan_size: string;
  plan_type: string;
  smart: string;
  awuf: string;
  agent: string;
  special: string;
  api: string;
  plan_day: string;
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
  virus1?: string;
  virus2?: string;
  virus3?: string;
  virus4?: string;
  virus5?: string;
  autopilotng?: string;
  free1?: string;
  free2?: string;
  free3?: string;
  free4?: string;
  free5?: string;
  simserver?: string;
  simhosting?: string;
  msplug?: string;
  smeplug?: string;
  ogdamns?: string;
  easyaccess?: string;
  megasub?: string;
  megasubcloud?: string;
}

export interface UpdateDataPlanRequest extends Partial<CreateDataPlanRequest> {
  id: number;
}

// ----------------------------------------------------------------------

class DataPlansService {
  async getDataPlans(): Promise<DataPlan[]> {
    try {
      console.log('🔍 [DataPlans] Fetching data plans...');
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.get(`/all/system/plan/purchase/by/adex/${userToken}/secure`);

      console.log('✅ [DataPlans] Get plans response:', response.data);

      if (response.data.data_plans) {
        return response.data.data_plans || [];
      }

      throw new Error(response.data.message || 'Failed to fetch data plans');
    } catch (error: any) {
      console.error('❌ [DataPlans] Error fetching plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch data plans');
    }
  }

  async getDataPlan(id: number): Promise<DataPlan> {
    try {
      console.log(`🔍 [DataPlans] Fetching data plan ${id}...`);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/system/data/plan/edit/user/safe/url/${userToken}/secure`, {
        plan_id: id
      });

      console.log('✅ [DataPlans] Get plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.plan;
      }

      throw new Error(response.data.message || 'Failed to fetch data plan');
    } catch (error: any) {
      console.error('❌ [DataPlans] Error fetching plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch data plan');
    }
  }



  async updateDataPlan(data: UpdateDataPlanRequest): Promise<DataPlan> {
    try {
      console.log('🔍 [DataPlans] Updating data plan...', data);
      
      const userToken = localStorage.getItem('accessToken');
      
      // Remove id from data since it goes in the URL
      const { id, ...updateData } = data;
      
      const response = await apiClient.post(`/system/admin/edit/dataplan/dataplan/adex/secure/boss/asd/asd/changes/${userToken}/secure`, updateData);

      console.log('✅ [DataPlans] Update plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to update data plan');
    } catch (error: any) {
      console.error('❌ [DataPlans] Error updating plan:', error);
      
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        const errorMessage = Object.values(validationErrors).flat().join(', ');
        throw new Error(errorMessage);
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to update data plan');
    }
  }

  async createDataPlan(planData: any): Promise<DataPlan> {
    try {
      console.log('➕ [DataPlans] Creating new data plan:', planData);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/add/data/plan/new/adex/safe/url/${userToken}/secure`, planData);

      console.log('✅ [DataPlans] Create response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to create data plan');
    } catch (error: any) {
      console.error('❌ [DataPlans] Error creating plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to create data plan');
    }
  }

  async deleteDataPlans(planIds: string[]): Promise<void> {
    try {
      console.log(`🔍 [DataPlans] Deleting data plans:`, planIds);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/delete/data/adex/plans/hacker/${userToken}/system`, {
        plan_id: planIds
      });

      console.log('✅ [DataPlans] Delete plans response:', response.data);

      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to delete data plans');
      }
    } catch (error: any) {
      console.error('❌ [DataPlans] Error deleting plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete data plans');
    }
  }

  async toggleDataPlanStatus(planId: string, status: string): Promise<void> {
    try {
      console.log('🔄 [DataPlans] Toggling plan status...', { planId, status });
      
      const userToken = localStorage.getItem('accessToken');
      console.log('🔑 [DataPlans] User token:', userToken);
      
      if (!userToken) {
        throw new Error('No access token found');
      }
      
      // First get the current plan data
      const currentPlan = await this.getDataPlan(parseInt(planId));
      console.log('📋 [DataPlans] Current plan data:', currentPlan);
      
      // Update the plan with the new status and convert numeric fields
      const updateData = {
        ...currentPlan,
        plan_status: status,
        // Convert string fields to numeric as required by backend validation
        plan_name: parseFloat(currentPlan.plan_name),
        smart: parseFloat(currentPlan.smart),
        awuf: parseFloat(currentPlan.awuf),
        agent: parseFloat(currentPlan.agent),
        special: parseFloat(currentPlan.special),
        api: parseFloat(currentPlan.api),
        plan_day: parseInt(currentPlan.plan_day || '0')
      };
      
      console.log('📤 [DataPlans] Update data being sent:', updateData);
      console.log('🌐 [DataPlans] Request URL:', `/system/admin/edit/dataplan/dataplan/adex/secure/boss/asd/asd/changes/${userToken}/secure`);
      
      const response = await apiClient.post(`/system/admin/edit/dataplan/dataplan/adex/secure/boss/asd/asd/changes/${userToken}/secure`, updateData);
      
      console.log('✅ [DataPlans] Toggle status response:', response.data);
      
      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to toggle plan status');
      }
    } catch (error: any) {
      console.error('❌ [DataPlans] Error toggling plan status:', error);
      console.error('❌ [DataPlans] Error response:', error.response?.data);
      throw new Error(error.response?.data?.message || 'Error toggling plan status');
    }
  }
}

export const dataPlansService = new DataPlansService();
