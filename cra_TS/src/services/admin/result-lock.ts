import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface ResultLock {
  // Result Checker Services
  waec: boolean;
  neco: boolean;
  nabteb: boolean;
}

export interface ResultLockResponse {
  status: string;
  message?: string;
  locks?: ResultLock;
}

// ----------------------------------------------------------------------

export const resultLockService = {
  // Get result locks
  getResultLock: async (userToken: string): Promise<ResultLockResponse> => {
    try {
      console.log('📋 [ResultLock] Fetching result locks...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [ResultLock] Get locks response:', response.data);

      // The cable_result_lock data contains the lock status for both cable and result checker
      if (response.data && response.data.cable_result_lock) {
        const resultLock = response.data.cable_result_lock;
        
        return {
          status: 'success',
          locks: {
            // Result Checker Services - "1" = available/unlocked, "0" = locked
            waec: isOn(resultLock.waec),
            neco: isOn(resultLock.neco),
            nabteb: isOn(resultLock.nabteb),
          }
        };
      } else {
        throw new Error('Failed to fetch result locks');
      }
    } catch (error: any) {
      console.error('❌ [ResultLock] Error fetching locks:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch result locks');
    }
  },

  // Update result locks
  updateResultLock: async (userToken: string, locks: ResultLock): Promise<ResultLockResponse> => {
    try {
      console.log('✏️ [ResultLock] Updating result locks...');
      console.log('💾 [ResultLock] New locks:', locks);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      // Convert boolean values to backend format (true = "1" = available, false = "0" = locked)
      const backendLocks = {
        waec: locks.waec ? "1" : "0",
        neco: locks.neco ? "1" : "0",
        nabteb: locks.nabteb ? "1" : "0",
      };

      const response = await apiClient.post(`edit/result/lock/account/${userToken}/adex/secure`, backendLocks);

      console.log('✅ [ResultLock] Update locks response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Result locks updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update result locks');
      }
    } catch (error: any) {
      console.error('❌ [ResultLock] Error updating locks:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update result locks');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update result locks');
    }
  },
};
