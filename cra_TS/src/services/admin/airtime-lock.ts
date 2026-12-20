import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface AirtimeLock {
  // VTU Services
  mtn_vtu: boolean;
  glo_vtu: boolean;
  airtel_vtu: boolean;
  mobile_vtu: boolean;

  // Share & Sell Services
  mtn_share: boolean;
  glo_share: boolean;
  airtel_share: boolean;
  mobile_share: boolean;

  // Airtime 2 Cash Services
  mtn_airtime_cash: boolean;
  glo_airtime_cash: boolean;
  airtel_airtime_cash: boolean;
  mobile_airtime_cash: boolean;
}

export interface AirtimeLockResponse {
  status: string;
  message?: string;
  locks?: AirtimeLock;
}

/** Backend: 1 = available, 0 = locked. UI true = available (switch ON). */
const toBackendFlag = (enabled: boolean): number => (enabled ? 1 : 0);

// ----------------------------------------------------------------------

export const airtimeLockService = {
  getAirtimeLocks: async (userToken: string): Promise<AirtimeLockResponse> => {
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
            mtn_vtu: isOn(mtnNetwork?.network_vtu),
            glo_vtu: isOn(gloNetwork?.network_vtu),
            airtel_vtu: isOn(airtelNetwork?.network_vtu),
            mobile_vtu: isOn(mobileNetwork?.network_vtu),

            mtn_share: isOn(mtnNetwork?.network_share),
            glo_share: isOn(gloNetwork?.network_share),
            airtel_share: isOn(airtelNetwork?.network_share),
            mobile_share: isOn(mobileNetwork?.network_share),

            mtn_airtime_cash: isOn(mtnNetwork?.cash),
            glo_airtime_cash: isOn(gloNetwork?.cash),
            airtel_airtime_cash: isOn(airtelNetwork?.cash),
            mobile_airtime_cash: isOn(mobileNetwork?.cash),
          },
        };
      }

      throw new Error('Failed to fetch airtime locks');
    } catch (error: any) {
      console.error('❌ [AirtimeLock] Error fetching locks:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch airtime locks');
    }
  },

  updateAirtimeLocks: async (
    userToken: string,
    locks: AirtimeLock
  ): Promise<AirtimeLockResponse> => {
    try {
      if (!userToken) {
        throw new Error('User authentication required');
      }

      // SecureController Airtimelock expects mtn_cash (not mtn_airtime_cash), etc.
      // true/1 => store 1 (available), else 0 (locked)
      const backendLocks = {
        mtn_vtu: toBackendFlag(locks.mtn_vtu),
        glo_vtu: toBackendFlag(locks.glo_vtu),
        airtel_vtu: toBackendFlag(locks.airtel_vtu),
        mobile_vtu: toBackendFlag(locks.mobile_vtu),

        mtn_share: toBackendFlag(locks.mtn_share),
        glo_share: toBackendFlag(locks.glo_share),
        airtel_share: toBackendFlag(locks.airtel_share),
        mobile_share: toBackendFlag(locks.mobile_share),

        mtn_cash: toBackendFlag(locks.mtn_airtime_cash),
        glo_cash: toBackendFlag(locks.glo_airtime_cash),
        airtel_cash: toBackendFlag(locks.airtel_airtime_cash),
        mobile_cash: toBackendFlag(locks.mobile_airtime_cash),
      };

      const response = await apiClient.post(
        `edit/airtime/lock/account/${userToken}/adex/secure`,
        backendLocks
      );

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Airtime locks updated successfully',
        };
      }

      throw new Error(response.data.message || 'Failed to update airtime locks');
    } catch (error: any) {
      console.error('❌ [AirtimeLock] Error updating locks:', error);

      if (error.response?.status === 403) {
        throw new Error(
          error.response.data.message || 'You do not have permission to update airtime locks'
        );
      }

      throw new Error(
        error.response?.data?.message || error.message || 'Failed to update airtime locks'
      );
    }
  },
};
