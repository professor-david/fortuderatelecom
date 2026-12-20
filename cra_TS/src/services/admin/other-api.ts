import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface OtherApiData {
  simserver: string;
  smeplug: string;
  msplug: string;
  ncwallet: string;
  ogdamns: string;
  autopilotng: string;
  simhosting: string;
  vtpass_username: string;
  vtpass_password: string;
  hollatag_username: string;
  hollatag_password: string;
  easy_access: string;
}

export interface UpdateOtherApiRequest {
  simserver: string;
  smeplug: string;
  msplug: string;
  ncwallet: string;
  ogdamns: string;
  autopilotng: string;
  simhosting: string;
  vtpass_username: string;
  vtpass_password: string;
  hollatag_username: string;
  hollatag_password: string;
  easy_access: string;
}

// ----------------------------------------------------------------------

class OtherApiService {
  async getOtherApiData(): Promise<OtherApiData> {
    try {
      console.log('🔍 [OtherApi] Fetching Other API data...');
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.get(`/system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [OtherApi] Get API data response:', response.data);

      if (response.data.other_api) {
        return {
          simserver: response.data.other_api.simserver || '',
          smeplug: response.data.other_api.smeplug || '',
          msplug: response.data.other_api.msplug || '',
          ncwallet: response.data.other_api.ncwallet || '',
          ogdamns: response.data.other_api.ogdamns || '',
          autopilotng: response.data.other_api.autopilotng || '',
          simhosting: response.data.other_api.simhosting || '',
          vtpass_username: response.data.other_api.vtpass_username || '',
          vtpass_password: response.data.other_api.vtpass_password || '',
          hollatag_username: response.data.other_api.hollatag_username || '',
          hollatag_password: response.data.other_api.hollatag_password || '',
          easy_access: response.data.other_api.easy_access || ''
        };
      }

      throw new Error('Other API data not found');
    } catch (error: any) {
      console.error('❌ [OtherApi] Error fetching API data:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch Other API data');
    }
  }

  async updateOtherApiData(data: UpdateOtherApiRequest): Promise<void> {
    try {
      console.log('🔍 [OtherApi] Updating Other API data:', data);
      
      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/edit/otherapi/charges/account/${userToken}/adex/secure`, {
        simserver: data.simserver,
        smeplug: data.smeplug,
        msplug: data.msplug,
        ncwallet: data.ncwallet,
        ogdamns: data.ogdamns,
        autopilotng: data.autopilotng,
        simhosting: data.simhosting,
        vtpass_username: data.vtpass_username,
        vtpass_password: data.vtpass_password,
        hollatag_username: data.hollatag_username,
        hollatag_password: data.hollatag_password,
        easy_access: data.easy_access
      });

      console.log('✅ [OtherApi] Update API data response:', response.data);

      if (response.data.status === 'success') {
        return;
      }

      throw new Error(response.data.message || 'Failed to update Other API data');
    } catch (error: any) {
      console.error('❌ [OtherApi] Error updating API data:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to update Other API data');
    }
  }
}

export const otherApiService = new OtherApiService();
