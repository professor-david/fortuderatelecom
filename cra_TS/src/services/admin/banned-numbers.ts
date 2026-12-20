import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface BannedNumber {
  id: number;
  number: string;
  date: string;
  added_by: string;
  // User details from join
  name?: string;
  username?: string;
  email?: string;
  profile_image?: string;
}

export interface BannedNumbersResponse {
  autobanned: BannedNumber[];
}

export interface BannedNumberResponse {
  status: string;
  message?: string;
}

// ----------------------------------------------------------------------

export const bannedNumbersService = {
  // Get all banned numbers
  getBannedNumbers: async (userToken: string): Promise<BannedNumbersResponse> => {
    try {
      console.log('📋 [BannedNumbers] Fetching banned numbers...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`/user/banned/adex/ade/banned/user/${userToken}/secure`);

      console.log('✅ [BannedNumbers] Get banned numbers response:', response.data);

      if (response.data && response.data.autobanned) {
        return response.data;
      } else {
        throw new Error('Failed to fetch banned numbers');
      }
    } catch (error: any) {
      console.error('❌ [BannedNumbers] Error fetching banned numbers:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch banned numbers');
    }
  },

  // Add new banned number
  addBannedNumber: async (userToken: string, phoneNumber: string): Promise<BannedNumberResponse> => {
    try {
      console.log('➕ [BannedNumbers] Adding banned number...');
      console.log('📞 [BannedNumbers] Phone number:', phoneNumber);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!phoneNumber) {
        throw new Error('Phone number is required');
      }

      const response = await apiClient.post(`/reset/user/block/number/${userToken}/adex/secure`, {
        number: phoneNumber,
      });

      console.log('✅ [BannedNumbers] Add banned number response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Number blocked successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to block number');
      }
    } catch (error: any) {
      console.error('❌ [BannedNumbers] Error adding banned number:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to block numbers');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to block number');
    }
  },

  // Delete banned numbers (bulk delete)
  deleteBannedNumbers: async (userToken: string, phoneNumbers: string[]): Promise<BannedNumberResponse> => {
    try {
      console.log('🗑️ [BannedNumbers] Deleting banned numbers...');
      console.log('📞 [BannedNumbers] Phone numbers:', phoneNumbers);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!phoneNumbers || phoneNumbers.length === 0) {
        throw new Error('Phone numbers are required');
      }

      const response = await apiClient.post(`/delete/user/adex/block/hacker/${userToken}/system`, {
        number: phoneNumbers,
      });

      console.log('✅ [BannedNumbers] Delete banned numbers response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Blocked numbers deleted successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete blocked numbers');
      }
    } catch (error: any) {
      console.error('❌ [BannedNumbers] Error deleting banned numbers:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to delete blocked numbers');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to delete blocked numbers');
    }
  },
};
