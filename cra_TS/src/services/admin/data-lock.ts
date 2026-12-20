import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface DataLock {
  // MTN Data Services
  mtn_sme: boolean;
  mtn_cg: boolean;
  mtn_g: boolean;

  // GLO Data Services
  glo_sme: boolean;
  glo_cg: boolean;
  glo_g: boolean;

  // AIRTEL Data Services
  airtel_sme: boolean;
  airtel_cg: boolean;
  airtel_g: boolean;

  // 9MOBILE Data Services
  mobile_sme: boolean;
  mobile_cg: boolean;
  mobile_g: boolean;
}

export interface DataLockResponse {
  status: string;
  message?: string;
  locks?: DataLock;
}

/** Backend: 1 = available, 0 = locked. UI true = available (switch ON). */
const toBackendFlag = (enabled: boolean): number => (enabled ? 1 : 0);

// ----------------------------------------------------------------------

export const dataLockService = {
  getDataLocks: async (userToken: string): Promise<DataLockResponse> => {
    try {
      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      if (response.data && response.data.all_network) {
        const networks = response.data.all_network;

        const mtnNetwork = networks.find((n: any) => n.network === 'MTN');
        const gloNetwork = networks.find((n: any) => n.network === 'GLO');
        const airtelNetwork = networks.find((n: any) => n.network === 'AIRTEL');
        const mobileNetwork = networks.find((n: any) => n.network === '9MOBILE');

        return {
          status: 'success',
          locks: {
            mtn_sme: isOn(mtnNetwork?.network_sme),
            mtn_cg: isOn(mtnNetwork?.network_cg),
            mtn_g: isOn(mtnNetwork?.network_g),

            glo_sme: isOn(gloNetwork?.network_sme),
            glo_cg: isOn(gloNetwork?.network_cg),
            glo_g: isOn(gloNetwork?.network_g),

            airtel_sme: isOn(airtelNetwork?.network_sme),
            airtel_cg: isOn(airtelNetwork?.network_cg),
            airtel_g: isOn(airtelNetwork?.network_g),

            mobile_sme: isOn(mobileNetwork?.network_sme),
            mobile_cg: isOn(mobileNetwork?.network_cg),
            mobile_g: isOn(mobileNetwork?.network_g),
          },
        };
      }

      throw new Error('Failed to fetch data locks');
    } catch (error: any) {
      console.error('❌ [DataLock] Error fetching locks:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch data locks');
    }
  },

  updateDataLocks: async (
    userToken: string,
    locks: DataLock
  ): Promise<DataLockResponse> => {
    try {
      if (!userToken) {
        throw new Error('User authentication required');
      }

      // SecureController DataLock: true/1 => store 1 (available), else 0 (locked)
      const backendLocks = {
        mtn_sme: toBackendFlag(locks.mtn_sme),
        mtn_cg: toBackendFlag(locks.mtn_cg),
        mtn_g: toBackendFlag(locks.mtn_g),
        glo_sme: toBackendFlag(locks.glo_sme),
        glo_cg: toBackendFlag(locks.glo_cg),
        glo_g: toBackendFlag(locks.glo_g),
        airtel_sme: toBackendFlag(locks.airtel_sme),
        airtel_cg: toBackendFlag(locks.airtel_cg),
        airtel_g: toBackendFlag(locks.airtel_g),
        mobile_sme: toBackendFlag(locks.mobile_sme),
        mobile_cg: toBackendFlag(locks.mobile_cg),
        mobile_g: toBackendFlag(locks.mobile_g),
      };

      const response = await apiClient.post(`edit/data/lock/account/${userToken}/adex/secure`, backendLocks);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Data locks updated successfully',
        };
      }

      throw new Error(response.data.message || 'Failed to update data locks');
    } catch (error: any) {
      console.error('❌ [DataLock] Error updating locks:', error);

      if (error.response?.status === 403) {
        throw new Error(
          error.response.data.message || 'You do not have permission to update data locks'
        );
      }

      throw new Error(
        error.response?.data?.message || error.message || 'Failed to update data locks'
      );
    }
  },
};
