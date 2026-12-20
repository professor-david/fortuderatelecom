import { apiClient } from '../api-config';

export interface GeneralSettings {
  app_name: string;
  app_email: string;
  app_phone: string;
  app_address: string;
  app_whatsapp: string;
  app_group?: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  // Add other fields as needed
}

export interface SystemResponse {
  status: string;
  setting: any;
  feature: any;
  general: GeneralSettings;
  bank: {
    account_number: string;
    account_name: string;
    bank_name: string;
    min: number;
    max: number;
  };
}

export interface DataPlan {
  plan_name: string;
  network: string;
  plan_size: string;
  plan_day: string;
  smart: string;
}

export interface DataPlansResponse {
  status: string;
  mtn: DataPlan[];
  glo: DataPlan[];
  airtel: DataPlan[];
  mobile: DataPlan[];
}

const homepageApi = {
  // Get general settings
  getGeneralSettings: async (): Promise<SystemResponse> => {
    const response = await apiClient.get('/website/app/setting');
    return response.data;
  },

  // Get data plans
  getDataPlans: async (): Promise<DataPlansResponse> => {
    const response = await apiClient.get('/website/plan');
    return response.data;
  },

  // Format data plans by network
  formatDataPlans: (plansResponse: DataPlansResponse) => {
    return {
      MTN: plansResponse.mtn || [],
      AIRTEL: plansResponse.airtel || [],
      GLO: plansResponse.glo || [],
      '9MOBILE': plansResponse.mobile || [],
    };
  },
};

export default homepageApi;
