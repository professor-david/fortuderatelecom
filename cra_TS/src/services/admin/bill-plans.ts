import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface BillPlan {
  plan_id: number;
  disco_name: string;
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

export interface CreateBillPlanRequest {
  disco_name: string;
  plan_status?: string; // "1" = active, "0" = inactive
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

export interface UpdateBillPlanRequest extends Partial<CreateBillPlanRequest> {
  plan_id: string;
}

// ----------------------------------------------------------------------

class BillPlansService {
  async getBillPlans(): Promise<BillPlan[]> {
    try {
      console.log('🔍 [BillPlans] Fetching bill plans...');
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.get(`/all/system/plan/purchase/by/adex/${userToken}/secure`);

      console.log('✅ [BillPlans] Get plans response:', response.data);

      if (response.data.bill_plans) {
        return response.data.bill_plans || [];
      }

      throw new Error(response.data.message || 'Failed to fetch bill plans');
    } catch (error: any) {
      console.error('❌ [BillPlans] Error fetching plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch bill plans');
    }
  }

  async getBillPlan(id: number): Promise<BillPlan> {
    try {
      console.log(`🔍 [BillPlans] Fetching bill plan ${id}...`);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/system/bill/plan/edit/user/safe/url/${userToken}/secure`, {
        plan_id: id
      });

      console.log('✅ [BillPlans] Get plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.plan;
      }

      throw new Error(response.data.message || 'Failed to fetch bill plan');
    } catch (error: any) {
      console.error('❌ [BillPlans] Error fetching plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch bill plan');
    }
  }

  async updateBillPlan(data: UpdateBillPlanRequest): Promise<BillPlan> {
    try {
      console.log('🔍 [BillPlans] Updating bill plan...', data);
      
      const userToken = localStorage.getItem('accessToken');
      
      // Remove plan_id from data since it goes in the request body
      const { plan_id, ...updateData } = data;
      
      const response = await apiClient.post(`/system/admin/edit/billplan/billplan/adex/secure/boss/asd/asd/changes/${userToken}/secure`, {
        plan_id,
        ...updateData
      });

      console.log('✅ [BillPlans] Update plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to update bill plan');
    } catch (error: any) {
      console.error('❌ [BillPlans] Error updating plan:', error);
      
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        const errorMessage = Object.values(validationErrors).flat().join(', ');
        throw new Error(errorMessage);
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to update bill plan');
    }
  }

  async createBillPlan(planData: CreateBillPlanRequest): Promise<BillPlan> {
    try {
      console.log('➕ [BillPlans] Creating new bill plan:', planData);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/add/bill/plan/new/adex/safe/url/${userToken}/secure`, planData);

      console.log('✅ [BillPlans] Create response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to create bill plan');
    } catch (error: any) {
      console.error('❌ [BillPlans] Error creating plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to create bill plan');
    }
  }

  async deleteBillPlans(planIds: string[]): Promise<void> {
    try {
      console.log('🗑️ [BillPlans] Deleting bill plans:', planIds);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/delete/bill/adex/plans/hacker/${userToken}/system`, {
        plan_id: planIds
      });

      console.log('✅ [BillPlans] Delete response:', response.data);

      if (response.data.status === 'success') {
        return;
      }

      throw new Error(response.data.message || 'Failed to delete bill plans');
    } catch (error: any) {
      console.error('❌ [BillPlans] Error deleting plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete bill plans');
    }
  }
}

export const billPlansService = new BillPlansService();
