import { apiClient } from '../api-config';
import { handleAuthError } from '../../auth/utils';

// Types for exam services
export interface ExamPlan {
  exam_name: string;
  plan_id: string;
  amount: string;        // Formatted amount like "₦2,500.00"
}

export interface ExamPlansResponse {
  status: string;
  plan: ExamPlan[];      // Backend returns 'plan' array, not 'exam_plans'
}

export interface ExamChargesResponse {
  status: string;
  charges: number;
}

export interface ExamLockResponse {
  status: string;
  waec: number | string;
  neco: number | string;
  nabteb: number | string;
}

const examFetchApi = {
  // Get all exam plans (backend combines providers and plans in one endpoint)
  getExamPlans: async (): Promise<ExamPlansResponse> => {
    try {
      console.log('� [ExamFetch] Getting exam plans...');
      console.log('📍 [ExamFetch] Request URL: /website/app/exam');

      const response = await apiClient.get('/website/app/exam', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [ExamFetch] Exam plans response status:', response.status);
      console.log('📦 [ExamFetch] Exam plans response data:', response.data);

      // Debug: Log first plan structure
      if (response.data && response.data.plan && response.data.plan.length > 0) {
        console.log('🔍 [ExamFetch] First plan structure:', response.data.plan[0]);
        console.log('🔍 [ExamFetch] First plan fields:', Object.keys(response.data.plan[0]));
      }

      return response.data;
    } catch (error: any) {
      console.error('❌ [ExamFetch] Exam plans fetch error:', error);
      handleAuthError(error, 'ExamFetch.getExamPlans');
      throw error;
    }
  },

  // Get exam lock status (which exams are active/inactive)
  getExamLockStatus: async (): Promise<ExamLockResponse> => {
    try {
      console.log('🔒 [ExamFetch] Getting exam lock status...');
      console.log('📍 [ExamFetch] Request URL: /website/app/cable/lock');

      const response = await apiClient.get('/website/app/cable/lock', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ [ExamFetch] Exam lock status response status:', response.status);
      console.log('📦 [ExamFetch] Exam lock status response data:', response.data);

      // Extract exam lock status from cable_result_lock table
      const lockData = response.data.cable;
      return {
        status: response.data.status,
        waec: lockData.waec || 0,
        neco: lockData.neco || 0,
        nabteb: lockData.nabteb || 0
      };
    } catch (error: any) {
      console.error('❌ [ExamFetch] Exam lock status fetch error:', error);
      handleAuthError(error, 'ExamFetch.getExamLockStatus');
      throw error;
    }
  },

  // Get unique exam providers from plans
  getExamProviders: (plans: ExamPlan[]): string[] => {
    const providerSet = new Set(plans.map(plan => plan.exam_name));
    const providers = Array.from(providerSet);
    return providers.sort();
  },

  // Helper functions
  formatCurrency: (amount: string | number): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(numAmount);
  },

  // Parse amount from formatted string (e.g., "₦2,500.00" -> 2500)
  parseAmount: (amountString: string): number => {
    // Remove currency symbol, commas, and parse
    const numericAmount = parseFloat(amountString.replace(/[₦,]/g, ''));
    return isNaN(numericAmount) ? 0 : numericAmount;
  },

  // Get exam plan by ID
  getExamPlanById: (plans: ExamPlan[], id: string): ExamPlan | undefined => {
    return plans.find(plan => plan.plan_id === id);
  },

  // Filter plans by exam provider
  filterPlansByExam: (plans: ExamPlan[], examName: string): ExamPlan[] => {
    return plans.filter(plan =>
      plan.exam_name?.toLowerCase() === examName.toLowerCase()
    );
  },

  // Sort exam plans by exam name
  sortExamPlans: (plans: ExamPlan[]): ExamPlan[] => {
    return [...plans].sort((a, b) => {
      return a.exam_name.localeCompare(b.exam_name);
    });
  },

  // Format plan name for display (exam name is the plan name)
  formatPlanName: (plan: ExamPlan): string => {
    return `${plan.exam_name} Result Checker`;
  },

  // Format plan price for display (already formatted from backend)
  formatPlanPrice: (plan: ExamPlan): string => {
    return plan.amount; // Already formatted like "₦2,500.00"
  },

  // Calculate total amount with quantity
  calculateTotalAmount: (plan: ExamPlan, quantity: number): number => {
    const price = examFetchApi.parseAmount(plan.amount);
    return price * quantity;
  },

  // Validate quantity
  validateQuantity: (quantity: string): boolean => {
    const num = parseInt(quantity);
    return !isNaN(num) && num >= 1 && num <= 5; // Backend allows max 5
  },

  // Parse quantity string to number
  parseQuantity: (quantityString: string): number => {
    const quantity = parseInt(quantityString);
    return isNaN(quantity) ? 1 : Math.max(1, Math.min(5, quantity)); // Backend allows max 5
  },

  // Check if exam is active based on lock status
  isExamActive: (examName: string, lockStatus: ExamLockResponse): boolean => {
    const examKey = examName.toLowerCase() as keyof Pick<ExamLockResponse, 'waec' | 'neco' | 'nabteb'>;
    const status = lockStatus[examKey];
    // Handle both string and number values from API
    return status === 1 || status === '1';
  },

  // Filter active exam plans based on lock status
  filterActiveExamPlans: (plans: ExamPlan[], lockStatus: ExamLockResponse): ExamPlan[] => {
    return plans.filter(plan =>
      examFetchApi.isExamActive(plan.exam_name, lockStatus)
    );
  },

  // Get active exam providers from filtered plans
  getActiveExamProviders: (plans: ExamPlan[], lockStatus: ExamLockResponse): string[] => {
    const activePlans = examFetchApi.filterActiveExamPlans(plans, lockStatus);
    return examFetchApi.getExamProviders(activePlans);
  },

  // Check if exam provider has any active plans
  hasActiveExamPlans: (examName: string, plans: ExamPlan[], lockStatus: ExamLockResponse): boolean => {
    const examPlans = examFetchApi.filterPlansByExam(plans, examName);
    const activePlans = examFetchApi.filterActiveExamPlans(examPlans, lockStatus);
    return activePlans.length > 0;
  }
};

export default examFetchApi;
