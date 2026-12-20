import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface CableLock {
  dstv: boolean;
  gotv: boolean;
  startime: boolean;
}

export interface CableLockResponse {
  status: string;
  message?: string;
  locks?: CableLock;
}

// ----------------------------------------------------------------------

export const cableLockService = {
  getCableLock: async (userToken: string): Promise<CableLockResponse> => {
    try {
      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(
        `system/all/user/discount/discount/user/safe/url/${userToken}/secure`
      );

      if (response.data && response.data.cable_result_lock) {
        const cableLock = response.data.cable_result_lock;

        return {
          status: 'success',
          locks: {
            // 1 = enabled/available, 0 = locked (matches CablePurchase)
            dstv: isOn(cableLock.dstv),
            gotv: isOn(cableLock.gotv),
            startime: isOn(cableLock.startime),
          },
        };
      }

      throw new Error('Failed to fetch cable locks');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch cable locks');
    }
  },

  updateCableLock: async (userToken: string, locks: CableLock): Promise<CableLockResponse> => {
    try {
      if (!userToken) {
        throw new Error('User authentication required');
      }

      const backendLocks = {
        dstv: locks.dstv ? '1' : '0',
        gotv: locks.gotv ? '1' : '0',
        startime: locks.startime ? '1' : '0',
      };

      const response = await apiClient.post(
        `edit/cable/lock/account/${userToken}/adex/secure`,
        backendLocks
      );

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Cable locks updated successfully',
        };
      }

      throw new Error(response.data.message || 'Failed to update cable locks');
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error(
          error.response.data.message || 'You do not have permission to update cable locks'
        );
      }

      throw new Error(
        error.response?.data?.message || error.message || 'Failed to update cable locks'
      );
    }
  },
};
