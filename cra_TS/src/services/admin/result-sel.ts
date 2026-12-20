import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface ResultSelData {
  id?: number;
  waec?: string | null;
  neco?: string | null;
  nabteb?: string | null;
}

export interface UpdateResultSelRequest {
  waec?: string | null;
  neco?: string | null;
  nabteb?: string | null;
}

// ----------------------------------------------------------------------

export const resultSelService = {
  // Get result selection data
  getResultSel: async (): Promise<ResultSelData> => {
    try {
      console.log('🔍 [ResultSel] Fetching result selection data...');
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const response = await apiClient.get(`/result/sel/by/adex/${userToken}/secure`);
      
      console.log('✅ [ResultSel] Get selection data response:', response.data);
      
      // The response contains an exam object with the fields
      if (response.data?.exam) {
        return {
          waec: response.data.exam.waec,
          neco: response.data.exam.neco,
          nabteb: response.data.exam.nabteb,
        };
      }
      
      throw new Error('Result selection data not found in response');
    } catch (error: any) {
      console.error('❌ [ResultSel] Error fetching selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch result selection data');
    }
  },

  // Update result selection data
  updateResultSel: async (data: UpdateResultSelRequest): Promise<UpdateResultSelRequest> => {
    try {
      console.log('🔄 [ResultSel] Updating result selection data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      // Remove id field from data if it exists (backend doesn't expect it)
      const { id, ...updateData } = data as any;

      const response = await apiClient.post(`/edit/examsel/account/${userToken}/adex/secure`, updateData);
      
      console.log('✅ [ResultSel] Update selection data response:', response.data);
      
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Failed to update result selection data');
      }
      
      // Return the data that was sent (backend returns generic success message)
      return data;
    } catch (error: any) {
      console.error('❌ [ResultSel] Error updating selection data:', error);
      throw new Error(error.response?.data?.message || 'Failed to update result selection data');
    }
  }
};
