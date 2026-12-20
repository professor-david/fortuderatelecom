import { apiClient } from '../api-config';
import { isOn, type FlagValue } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface RechargeCardDump {
  id: number;
  plan_name: string;
  plan_network: string;
  pin: string;
  serial: string;
  plan_status: FlagValue; // 1/"1" = available, 0/"0" = used
  buyer_username: string | null;
  added_date: string;
  bought_date: string | null;
  recharge_card_id: string;
}

export interface AddRechargeCardDumpRequest {
  network: string;
  pin: string;
  recharge_card_id: string;
  serial?: string;
  plan_status?: boolean;
  generate_serial?: boolean;
}

export interface RechargeCardDumpStats {
  total: number;
  available: number;
  sold: number;
}

// ----------------------------------------------------------------------

class RechargeCardDumpsService {
  async getRechargeCardDumps(
    network?: string,
    rechargeCardId?: string,
    page: number = 1,
    limit: number = 25
  ): Promise<{ data: RechargeCardDump[]; total: number }> {
    try {
      console.log('🔍 [RechargeCardDumps] Fetching recharge card dumps (store inventory)...');

      const userToken = localStorage.getItem('accessToken');
      const params = new URLSearchParams();
      params.append('adex', limit.toString());
      params.append('page', page.toString());
      params.append('database_name', 'store_recharge_card');
      params.append('status', 'ALL');
      params.append('search', '');

      // Use the correct endpoint for store/inventory cards
      const response = await apiClient.get(
        `/all/store/plan/${userToken}/secure?${params.toString()}`
      );

      console.log('✅ [RechargeCardDumps] Get dumps response:', response.data);

      return {
        data: response.data.store_recharge_card?.data || [],
        total: response.data.store_recharge_card?.total || 0
      };
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error fetching dumps:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch recharge card dumps');
    }
  }

  async getRechargeCardDump(id: number): Promise<RechargeCardDump> {
    try {
      console.log(`🔍 [RechargeCardDumps] Fetching dump ${id}...`);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/r_add_store_recharge_card/${userToken}/secure`, {
        plan_id: id
      });

      console.log('✅ [RechargeCardDumps] Get dump response:', response.data);

      if (response.data.plan) {
        return response.data.plan;
      }

      throw new Error('Recharge card dump not found');
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error fetching dump:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch recharge card dump');
    }
  }

  async addRechargeCardDump(dumpData: AddRechargeCardDumpRequest): Promise<void> {
    try {
      console.log('➕ [RechargeCardDumps] Adding recharge card dump:', dumpData);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/add_store_recharge_card/${userToken}/secure`, dumpData);

      console.log('✅ [RechargeCardDumps] Add dump response:', response.data);

      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to add recharge card dump');
      }
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error adding dump:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to add recharge card dump');
    }
  }

  async deleteRechargeCardDumps(dumpIds: number[]): Promise<void> {
    try {
      console.log('🗑️ [RechargeCardDumps] Deleting recharge card dumps:', dumpIds);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/delete/store_recharge_card/${userToken}/system`, {
        plan_id: dumpIds
      });

      console.log('✅ [RechargeCardDumps] Delete dumps response:', response.data);

      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to delete recharge card dumps');
      }
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error deleting dumps:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete recharge card dumps');
    }
  }

  async getRechargeCardDumpStats(network?: string): Promise<RechargeCardDumpStats> {
    try {
      const dumps = await this.getRechargeCardDumps(network, undefined, 1, 10000); // Get all for stats
      const { data } = dumps;

      const stats = data.reduce((acc: RechargeCardDumpStats, dump: RechargeCardDump) => {
        acc.total++;
        if (isOn(dump.plan_status) && !dump.buyer_username) {
          acc.available++;
        } else if (dump.buyer_username) {
          acc.sold++;
        }
        return acc;
      }, { total: 0, available: 0, sold: 0 });

      return stats;
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error getting stats:', error);
      return { total: 0, available: 0, sold: 0 };
    }
  }

  // Get network options
  getNetworkOptions() {
    return [
      { value: 'MTN', label: 'MTN' },
      { value: 'AIRTEL', label: 'AIRTEL' },
      { value: 'GLO', label: 'GLO' },
      { value: '9MOBILE', label: '9MOBILE' }
    ];
  }

  // Get status options
  getStatusOptions() {
    return [
      { value: 'all', label: 'All' },
      { value: 'available', label: 'Available' },
      { value: 'sold', label: 'Sold' }
    ];
  }

  // Utility methods
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusLabel(dump: RechargeCardDump): string {
    if (dump.buyer_username) {
      return 'Sold';
    }
    return isOn(dump.plan_status) ? 'Available' : 'Unavailable';
  }

  getStatusColor(dump: RechargeCardDump): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' {
    if (dump.buyer_username) {
      return 'error';
    }
    return isOn(dump.plan_status) ? 'success' : 'warning';
  }
}

export const rechargeCardDumpsService = new RechargeCardDumpsService();
