import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface DataCardPlan {
  id: number;
  network: string;
  load_pin: string;
  name: string;
  plan_type: string;
  plan_size: string;
  plan_status: string; // "1" = active, "0" = inactive
  plan_day: string;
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

export interface CreateDataCardPlanRequest {
  network: string;
  load_pin: string;
  name: string;
  plan_type: string;
  plan_size: string;
  plan_day: string;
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

export interface UpdateDataCardPlanRequest extends Partial<CreateDataCardPlanRequest> {
  plan_id: string;
}

// ----------------------------------------------------------------------

class DataCardPlansService {
  async getDataCardPlans(): Promise<DataCardPlan[]> {
    try {
      console.log('🔍 [DataCardPlans] Fetching data card plans...');
      
      const userToken = localStorage.getItem('accessToken');
      
      // Try AllSystemPlan endpoint first
      try {
        const response = await apiClient.get(`/all/system/plan/purchase/by/adex/${userToken}/secure`);
        console.log('✅ [DataCardPlans] Get plans response:', response.data);

        // Check if data_card_plans exists in the response and has data
        if (response.data.data_card_plans && Array.isArray(response.data.data_card_plans) && response.data.data_card_plans.length > 0) {
          return response.data.data_card_plans;
        }
        
        console.warn('⚠️ [DataCardPlans] data_card_plans is empty from AllSystemPlan, trying AllNewStock endpoint...');
      } catch (error: any) {
        console.warn('⚠️ [DataCardPlans] AllSystemPlan failed, trying fallback:', error);
      }

      // Fallback: Try AllNewStock endpoint which also returns data_card_plan when database_name is not store_data_card/store_recharge_card
      // According to backend, when database_name doesn't match store_data_card or store_recharge_card, it returns both data_card_plan and recharge_card_plan
      try {
        const params = new URLSearchParams();
        params.append('adex', '1000'); // pagination limit
        params.append('page', '1');
        params.append('database_name', 'other'); // Use 'other' to trigger the else branch that returns data_card_plan
        params.append('status', 'ALL');
        params.append('search', '');
        
        const fallbackResponse = await apiClient.get(`/all/store/plan/${userToken}/secure?${params.toString()}`);
        console.log('✅ [DataCardPlans] Fallback AllNewStock response:', fallbackResponse.data);
        
        // Check for both singular and plural keys
        const plans = fallbackResponse.data.data_card_plan || fallbackResponse.data.data_card_plans;
        if (plans && Array.isArray(plans) && plans.length > 0) {
          return plans;
        }
      } catch (error: any) {
        console.warn('⚠️ [DataCardPlans] Fallback AllNewStock also failed:', error);
      }

      // If all else fails, try fetching by network
      console.warn('⚠️ [DataCardPlans] All endpoints returned empty, trying to fetch by network...');
      return await this.getDataCardPlansByNetwork();
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error fetching plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch data card plans');
    }
  }

  async getDataCardPlansByNetwork(): Promise<DataCardPlan[]> {
    try {
      const userToken = localStorage.getItem('accessToken');
      const networks = ['MTN', 'AIRTEL', 'GLO', '9MOBILE'];
      const allPlans: DataCardPlan[] = [];

      // Fetch plans for each network and combine them
      for (const network of networks) {
        try {
          const response = await apiClient.post(`/get/data_card_plan/${userToken}/system`, {
            network: network
          });

          if (response.data.plan && Array.isArray(response.data.plan)) {
            // Transform the response to match DataCardPlan interface
            const plans = response.data.plan.map((plan: any) => ({
              id: plan.id || 0,
              plan_id: plan.plan_id || '',
              network: plan.network || network,
              name: plan.name || '',
              plan_type: plan.plan_type || '',
              plan_size: plan.plan_size || '',
              plan_status: plan.plan_status || '0',
              plan_day: plan.plan_day || '',
              smart: plan.smart || '',
              agent: plan.agent || '',
              awuf: plan.awuf || '',
              special: plan.special || '',
              api: plan.api || '',
              load_pin: plan.load_pin || '',
              check_balance: plan.check_balance || '',
              adex1: plan.adex1 || '',
              adex2: plan.adex2 || '',
              adex3: plan.adex3 || '',
              adex4: plan.adex4 || '',
              adex5: plan.adex5 || '',
              msorg1: plan.msorg1 || '',
              msorg2: plan.msorg2 || '',
              msorg3: plan.msorg3 || '',
              msorg4: plan.msorg4 || '',
              msorg5: plan.msorg5 || '',
              free1: plan.free1 || '',
              free2: plan.free2 || '',
              free3: plan.free3 || ''
            }));
            allPlans.push(...plans);
          }
        } catch (networkError: any) {
          console.warn(`⚠️ [DataCardPlans] Error fetching plans for ${network}:`, networkError);
          // Continue with other networks even if one fails
        }
      }

      console.log(`✅ [DataCardPlans] Fetched ${allPlans.length} plans by network`);
      return allPlans;
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error fetching plans by network:', error);
      return [];
    }
  }

  async getDataCardPlan(id: number): Promise<DataCardPlan> {
    try {
      console.log(`🔍 [DataCardPlans] Fetching data card plan ${id}...`);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/adex/data_plan_card/${userToken}/secure`, {
        plan_id: id
      });

      console.log('✅ [DataCardPlans] Get plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.plan;
      }

      throw new Error(response.data.message || 'Failed to fetch data card plan');
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error fetching plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch data card plan');
    }
  }

  async updateDataCardPlan(data: UpdateDataCardPlanRequest): Promise<DataCardPlan> {
    try {
      console.log('🔍 [DataCardPlans] Updating data card plan...', data);
      
      const userToken = localStorage.getItem('accessToken');
      
      // Remove plan_id from data since it goes in the request body
      const { plan_id, ...updateData } = data;
      
      const response = await apiClient.post(`/edit_data_card_plan/${userToken}/secure`, {
        plan_id,
        ...updateData
      });

      console.log('✅ [DataCardPlans] Update plan response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to update data card plan');
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error updating plan:', error);
      
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        const errorMessage = Object.values(validationErrors).flat().join(', ');
        throw new Error(errorMessage);
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to update data card plan');
    }
  }

  async createDataCardPlan(planData: CreateDataCardPlanRequest): Promise<DataCardPlan> {
    try {
      console.log('➕ [DataCardPlans] Creating new data card plan:', planData);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/new_data_card_plan/${userToken}/secure`, planData);

      console.log('✅ [DataCardPlans] Create response:', response.data);

      if (response.data.status === 'success') {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to create data card plan');
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error creating plan:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to create data card plan');
    }
  }

  async deleteDataCardPlans(planIds: string[]): Promise<void> {
    try {
      console.log('🗑️ [DataCardPlans] Deleting data card plans:', planIds);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/delete/data_card_plan/${userToken}/system`, {
        plan_id: planIds
      });

      console.log('✅ [DataCardPlans] Delete response:', response.data);

      if (response.data.status === 'success') {
        return;
      }

      throw new Error(response.data.message || 'Failed to delete data card plans');
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error deleting plans:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete data card plans');
    }
  }
}

export const dataCardPlansService = new DataCardPlansService();
