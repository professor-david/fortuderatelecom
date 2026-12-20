import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface DataCardLock {
  // Data Card Services for each network
  mtn: boolean;
  glo: boolean;
  airtel: boolean;
  mobile: boolean;
}

export interface DataCardLockResponse {
  status: string;
  message?: string;
  locks?: DataCardLock;
}

// ----------------------------------------------------------------------

export const dataCardLockService = {
  // Get data card locks
  getDataCardLock: async (userToken: string): Promise<DataCardLockResponse> => {
    try {
      console.log('📋 [DataCardLock] Fetching data card locks...');

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`system/all/user/discount/discount/user/safe/url/${userToken}/secure`);

      console.log('✅ [DataCardLock] Get locks response:', response.data);

      // The all_network data contains the lock status for data cards
      if (response.data && response.data.all_network) {
        const networks = response.data.all_network;
        
        // Map network data to data card locks
        const locks: DataCardLock = {
          mtn: false,
          glo: false,
          airtel: false,
          mobile: false,
        };

        networks.forEach((network: any) => {
          const networkName = network.network?.toLowerCase();
          if (networkName === 'mtn') {
            locks.mtn = isOn(network.data_card); // "1" = available/unlocked, "0" = locked
          } else if (networkName === 'glo') {
            locks.glo = isOn(network.data_card);
          } else if (networkName === 'airtel') {
            locks.airtel = isOn(network.data_card);
          } else if (networkName === '9mobile') {
            locks.mobile = isOn(network.data_card);
          }
        });
        
        return {
          status: 'success',
          locks
        };
      } else {
        throw new Error('Failed to fetch data card locks');
      }
    } catch (error: any) {
      console.error('❌ [DataCardLock] Error fetching locks:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch data card locks');
    }
  },

  // Update data card locks
  updateDataCardLock: async (userToken: string, locks: DataCardLock): Promise<DataCardLockResponse> => {
    try {
      console.log('✏️ [DataCardLock] Updating data card locks...');
      console.log('💾 [DataCardLock] New locks:', locks);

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

      const response = await apiClient.post(`data_card_lock/${userToken}/secure`, backendLocks);

      console.log('✅ [DataCardLock] Update locks response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Data card locks updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update data card locks');
      }
    } catch (error: any) {
      console.error('❌ [DataCardLock] Error updating locks:', error);

      if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'You do not have permission to update data card locks');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update data card locks');
    }
  },
};