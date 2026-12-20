import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface RechargeCardLock {
  // Recharge Card Services for each network
  mtn: boolean;
  glo: boolean;
  airtel: boolean;
  mobile: boolean;
}

export interface RechargeCardLockResponse {
  status: string;
  message?: string;
  locks?: RechargeCardLock;
}

// ----------------------------------------------------------------------

export const rechargeCardLockService = {
  // Get recharge card locks
  getRechargeCardLock: async (userToken: string): Promise<RechargeCardLockResponse> => {
    try {
      console.log('📋 [RechargeCardLock] Fetching recharge card locks...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [RechargeCardLock] Get locks response:', response.data);

      // The all_network data contains the lock status for recharge cards
      if (response.data && response.data.all_network) {
        const networks = response.data.all_network;
        
        // Map network data to recharge card locks
        const locks: RechargeCardLock = {
          mtn: false,
          glo: false,
          airtel: false,
          mobile: false,
        };

        networks.forEach((network: any) => {
          const networkName = network.network?.toLowerCase();
          if (networkName === 'mtn') {
            locks.mtn = isOn(network.recharge_card); // "1" = available/unlocked, "0" = locked
          } else if (networkName === 'glo') {
            locks.glo = isOn(network.recharge_card);
          } else if (networkName === 'airtel') {
            locks.airtel = isOn(network.recharge_card);
          } else if (networkName === '9mobile') {
            locks.mobile = isOn(network.recharge_card);
          }
        });
        
        return {
          status: 'success',
          locks
        };
      } else {
        throw new Error('Failed to fetch recharge card locks');
      }
    } catch (error: any) {
      console.error('❌ [RechargeCardLock] Error fetching locks:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch recharge card locks');
    }
  },

  // Update recharge card locks
  updateRechargeCardLock: async (userToken: string, locks: RechargeCardLock): Promise<RechargeCardLockResponse> => {
    try {
      console.log('✏️ [RechargeCardLock] Updating recharge card locks...');
      console.log('💾 [RechargeCardLock] New locks:', locks);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      // Convert boolean values to backend format (true = "1" = available, false = "0" = locked)
      const backendLocks = {
        mtn: locks.mtn ? "1" : "0",
        glo: locks.glo ? "1" : "0",
        airtel: locks.airtel ? "1" : "0",
        mobile: locks.mobile ? "1" : "0",
      };

      const response = await apiClient.post(`recharge_card_lock/${userToken}/secure`, backendLocks);

      console.log('✅ [RechargeCardLock] Update locks response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Recharge card locks updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update recharge card locks');
      }
    } catch (error: any) {
      console.error('❌ [RechargeCardLock] Error updating locks:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update recharge card locks');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update recharge card locks');
    }
  },
};
