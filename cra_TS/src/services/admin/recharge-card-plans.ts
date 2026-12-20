import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface RechargeCardPlan {
  id: number;
  network: string;
  load_pin: string;
  name: string;
  plan_status: string | number; // "1" or 1 = active, "0" or 0 = inactive
  smart: string;
  agent: string;
  awuf: string;
  special: string;
  api: string;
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
  free1?: string;
  free2?: string;
  free3?: string;
  plan_id: string;
  check_balance: string;
}

export interface CreateRechargeCardPlanRequest {
  network: string;
  load_pin: string;
  name: string;
  smart: string;
  agent: string;
  awuf: string;
  special: string;
  api: string;
  plan_status?: boolean;
  check_balance: string;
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
  free1?: string;
  free2?: string;
  free3?: string;
}

export interface UpdateRechargeCardPlanRequest extends Partial<CreateRechargeCardPlanRequest> {
  plan_id: string;
}

// ----------------------------------------------------------------------

class RechargeCardPlansService {
  async getRechargeCardPlans(): Promise<RechargeCardPlan[]> {
    try {
      console.log('🔍 [RechargeCardPlans] Fetching recharge card plans...');
      
      const userToken = localStorage.getItem('accessToken');
      
      // Try AllSystemPlan endpoint first
      try {
        const response = await apiClient.get(`/all/system/plan/purchase/by/adex/${userToken}/secure`);
        console.log('✅ [RechargeCardPlans] Get plans response:', response.data);

        // Check if recharge_card_plans exists in the response and has data
        if (response.data.recharge_card_plans && Array.isArray(response.data.recharge_card_plans) && response.data.recharge_card_plans.length > 0) {
          return response.data.recharge_card_plans;
        }
        
        console.warn('⚠️ [RechargeCardPlans] recharge_card_plans is empty from AllSystemPlan, trying AllNewStock endpoint...');
      } catch (error: any) {
        console.warn('⚠️ [RechargeCardPlans] AllSystemPlan failed, trying fallback:', error);
      }

      // Fallback: Try AllNewStock endpoint which also returns recharge_card_plan when database_name is not store_data_card/store_recharge_card
      // According to backend, when database_name doesn't match store_data_card or store_recharge_card, it returns both data_card_plan and recharge_card_plan
      try {
        const params = new URLSearchParams();
        params.append('adex', '1000'); // pagination limit
        params.append('page', '1');
        params.append('database_name', 'other'); // Use 'other' to trigger the else branch that returns recharge_card_plan
        params.append('status', 'ALL');
        params.append('search', '');
        
        const fallbackResponse = await apiClient.get(`/all/store/plan/${userToken}/secure?${params.toString()}`);
        console.log('✅ [RechargeCardPlans] Fallback AllNewStock response:', fallbackResponse.data);
        
        // Check for both singular and plural keys
        const plans = fallbackResponse.data.recharge_card_plan || fallbackResponse.data.recharge_card_plans;
        if (plans && Array.isArray(plans) && plans.length > 0) {
          return plans;
        }
      } catch (error: any) {
        console.warn('⚠️ [RechargeCardPlans] Fallback AllNewStock also failed:', error);
      }

      // If all else fails, try fetching by network (fetch all networks and combine)
      console.warn('⚠️ [RechargeCardPlans] All endpoints returned empty, trying to fetch by network...');
      const networks = ['MTN', 'AIRTEL', 'GLO', '9MOBILE'];
      const allPlans: RechargeCardPlan[] = [];
      
      for (const network of networks) {
        try {
          const networkPlans = await this.getRechargeCardPlansByNetwork(network);
          allPlans.push(...networkPlans);
        } catch (error: any) {
          console.warn(`⚠️ [RechargeCardPlans] Failed to fetch plans for ${network}:`, error);
        }
      }
      
      return allPlans;
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error fetching plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch recharge card plans');
    }
  }

  async getRechargeCardPlan(planId: string): Promise<RechargeCardPlan> {
    try {
      console.log(`🔍 [RechargeCardPlans] Fetching recharge card plan ${planId}...`);

      const userToken = localStorage.getItem('accessToken');
      
      // Try the direct endpoint first
      try {
        const response = await apiClient.post(`/adex/recharge_plan_card/${userToken}/secure`, {
          plan_id: planId
        });

        console.log('✅ [RechargeCardPlans] Get plan response:', response.data);

        if (response.data.plan && response.data.status === 'success') {
          return response.data.plan;
        }
      } catch (error: any) {
        console.warn('⚠️ [RechargeCardPlans] Direct endpoint failed, trying fallback:', error);
      }

      // Fallback: Use the getRechargeCardPlans method to get all plans, then filter by plan_id
      // This ensures we use the same fallback logic that works for the list page
      const allPlans = await this.getRechargeCardPlans();
      
      const plan = allPlans.find((p: RechargeCardPlan) => p.plan_id === planId || p.plan_id?.toString() === planId);
      
      if (plan) {
        console.log('✅ [RechargeCardPlans] Found plan via fallback:', plan);
        return plan;
      }

      throw new Error('Recharge card plan not found');
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error fetching plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch recharge card plan');
    }
  }

  async updateRechargeCardPlan(data: UpdateRechargeCardPlanRequest): Promise<RechargeCardPlan> {
    try {
      console.log('🔍 [RechargeCardPlans] Updating recharge card plan...', data);

      const userToken = localStorage.getItem('accessToken');

      // Remove plan_id from data since it goes in the request body
      const { plan_id, ...updateData } = data;

      const response = await apiClient.post(`/edit_new_recharge_card_plan/${userToken}/secure`, {
        plan_id,
        ...updateData
      });

      console.log('✅ [RechargeCardPlans] Update plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data || (data as unknown as RechargeCardPlan);
      }

      throw new Error(response.data.message || 'Failed to update recharge card plan');
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error updating plan:', error);

      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        const errorMessage = Object.values(validationErrors).flat().join(', ');
        throw new Error(errorMessage);
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update recharge card plan');
    }
  }

  async createRechargeCardPlan(planData: CreateRechargeCardPlanRequest): Promise<RechargeCardPlan> {
    try {
      console.log('➕ [RechargeCardPlans] Creating new recharge card plan:', planData);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/new_recharge_card_plan/${userToken}/secure`, planData);

      console.log('✅ [RechargeCardPlans] Create response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data || (planData as unknown as RechargeCardPlan);
      }

      throw new Error(response.data.message || 'Failed to create recharge card plan');
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error creating plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to create recharge card plan');
    }
  }

  async deleteRechargeCardPlans(planIds: string[]): Promise<void> {
    try {
      console.log('🗑️ [RechargeCardPlans] Deleting recharge card plans:', planIds);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/delete/recharge_card_plan/${userToken}/system`, {
        plan_id: planIds
      });

      console.log('✅ [RechargeCardPlans] Delete response:', response.data);

      if (response.data.status === 'success') {
        return;
      }

      throw new Error(response.data.message || 'Failed to delete recharge card plans');
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error deleting plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete recharge card plans');
    }
  }

  // Get plans by network (for admin filtering)
  async getRechargeCardPlansByNetwork(network: string): Promise<RechargeCardPlan[]> {
    try {
      console.log(`🔍 [RechargeCardPlans] Fetching recharge card plans for network ${network}...`);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/get/recharge_card_plan/${userToken}/system`, {
        network
      });

      console.log('✅ [RechargeCardPlans] Get plans by network response:', response.data);

      return response.data.plan || [];
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error fetching plans by network:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch recharge card plans by network');
    }
  }
}

export const rechargeCardPlansService = new RechargeCardPlansService();
