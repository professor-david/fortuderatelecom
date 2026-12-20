import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface VirusApiData {
  virus1: string;
  virus2: string;
  virus3: string;
  virus4: string;
  virus5: string;
}

export interface UpdateVirusApiRequest {
  virus1: string;
  virus2: string;
  virus3: string;
  virus4: string;
  virus5: string;
}

// ----------------------------------------------------------------------

class VirusApiService {
  async getVirusApiData(): Promise<VirusApiData> {
    try {
      console.log('🔍 [VirusApi] Fetching Virus API data...');
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.get(`/system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [VirusApi] Get API data response:', response.data);

      if (response.data.virus_api) {
        return {
          virus1: response.data.virus_api.virus1 || '',
          virus2: response.data.virus_api.virus2 || '',
          virus3: response.data.virus_api.virus3 || '',
          virus4: response.data.virus_api.virus4 || '',
          virus5: response.data.virus_api.virus5 || ''
        };
      }

      throw new Error('Virus API data not found');
    } catch (error: any) {
      console.error('❌ [VirusApi] Error fetching API data:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch Virus API data');
    }
  }

  async updateVirusApiData(data: UpdateVirusApiRequest): Promise<void> {
    try {
      console.log('🔍 [VirusApi] Updating Virus API data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/edit/virusapi/charges/account/${userToken}/adex/secure`, {
        virus1: data.virus1,
        virus2: data.virus2,
        virus3: data.virus3,
        virus4: data.virus4,
        virus5: data.virus5
      });

      console.log('✅ [VirusApi] Update API data response:', response.data);

      if (response.data.status === 'success') {
        return;
      }

      throw new Error(response.data.message || 'Failed to update Virus API data');
    } catch (error: any) {
      console.error('❌ [VirusApi] Error updating API data:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to update Virus API data');
    }
  }
}

export const virusApiService = new VirusApiService();
