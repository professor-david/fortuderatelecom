import { apiClient } from '../api-config';
import { isOff, type FlagValue } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

// Store Data Card interface - represents items in store_data_card table
export interface DataCardDump {
  id: number;
  name: string;           // Plan name (formatted as "name+size->type->day")
  network: string;        // Network (MTN, AIRTEL, GLO, 9MOBILE)
  pin: string;
  serial: string;
  plan_status: FlagValue; // 0/"0" = not bought/available, 1/"1" = bought/unavailable
  buyer_username: string | null; // null = not sold, username = sold
  added_date: string;
  bought_date: string | null;
  data_card_id: string;   // Links to data_card_plan.plan_id
  // Optional fields that may come from API joins
  plan_network?: string;  // Alias for network, may come from joined plan data
  plan_name?: string;     // Alias for name, may come from joined plan data
}

export interface AddDataCardDumpRequest {
  network: string;
  pin: string;
  data_card_id: string;
  serial?: string;
  plan_status?: boolean;
  generate_serial?: boolean;
}

export interface UpdateDataCardDumpRequest {
  plan_id: number; // The store_data_card id
  network: string;
  pin: string;
  serial: string;
  data_card_id: string;
  plan_status?: boolean;
}

export interface DataCardDumpStats {
  total: number;
  available: number;
  sold: number;
}

// ----------------------------------------------------------------------

class DataCardDumpsService {
  async getDataCardDumps(
    network?: string,
    dataCardId?: string,
    page: number = 1,
    limit: number = 25
  ): Promise<{ data: DataCardDump[]; total: number }> {
    try {
      console.log('🔍 [DataCardDumps] Fetching data card dumps (store inventory)...');

      const userToken = localStorage.getItem('accessToken');
      const params = new URLSearchParams();
      params.append('adex', limit.toString());
      params.append('page', page.toString());
      params.append('database_name', 'store_data_card');
      params.append('status', 'ALL');
      params.append('search', '');

      // Use the correct endpoint for store/inventory cards
      const response = await apiClient.get(
        `/all/store/plan/${userToken}/secure?${params.toString()}`
      );

      console.log('✅ [DataCardDumps] Get dumps response:', response.data);
      console.log('🔍 [DataCardDumps] First few dumps:', response.data.store_data_card?.data?.slice(0, 3));
      console.log('🔍 [DataCardDumps] Sample dump fields:', response.data.store_data_card?.data?.[0]);

      return {
        data: response.data.store_data_card?.data || [],
        total: response.data.store_data_card?.total || 0
      };
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error fetching dumps:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch data card dumps');
    }
  }

  async getDataCardDump(id: number): Promise<DataCardDump> {
    try {
      console.log(`🔍 [DataCardDumps] Fetching dump ${id}...`);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/r_add_store_data_card/${userToken}/secure`, {
        plan_id: id
      });

      console.log('✅ [DataCardDumps] Get dump response:', response.data);

      if (response.data.plan) {
        return response.data.plan;
      }

      throw new Error('Data card dump not found');
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error fetching dump:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch data card dump');
    }
  }

  async addDataCardDump(dumpData: AddDataCardDumpRequest): Promise<void> {
    try {
      console.log('➕ [DataCardDumps] Adding data card dump:', dumpData);

      const userToken = localStorage.getItem('accessToken');
      
      // Split PINs and serials into chunks for large batches
      const BATCH_SIZE = 500; // Process 500 cards per request to avoid timeout
      const pins = dumpData.pin.split(',');
      const serials = dumpData.serial ? dumpData.serial.split(',') : [];
      const totalCards = pins.length;

      // If we have fewer cards than batch size, send as single request
      if (totalCards <= BATCH_SIZE) {
        console.log(`📤 [DataCardDumps] Sending single request with ${totalCards} card(s)`);
        
        const response = await apiClient.post(
          `/add_store_data_card/${userToken}/secure`,
          dumpData,
          {
            timeout: 300000, // 5 minutes timeout for large requests
          }
        );

        console.log('✅ [DataCardDumps] Add dump response:', response.data);
        console.log('✅ [DataCardDumps] Add dump response status:', response.status);

        // Backend returns 403 with status field for errors, but may return 200 with no body for success
        if (response.data?.status === 403 || response.status === 403) {
          throw new Error(response.data?.message || 'Failed to add data card dump');
        }

        // Backend doesn't return success response, so if we get here without error, it's successful
        return;
      }

      // For large batches, split into chunks
      console.log(`📦 [DataCardDumps] Large batch detected (${totalCards} cards). Splitting into batches of ${BATCH_SIZE}...`);
      
      let processed = 0;
      const batches = Math.ceil(totalCards / BATCH_SIZE);

      for (let i = 0; i < batches; i++) {
        const startIdx = i * BATCH_SIZE;
        const endIdx = Math.min(startIdx + BATCH_SIZE, totalCards);
        const batchPins = pins.slice(startIdx, endIdx);
        const batchSerials = serials.length > 0 ? serials.slice(startIdx, endIdx) : [];

        const batchData: AddDataCardDumpRequest = {
          ...dumpData,
          pin: batchPins.join(','),
          serial: batchSerials.length > 0 ? batchSerials.join(',') : undefined,
        };

        console.log(`📤 [DataCardDumps] Sending batch ${i + 1}/${batches} (cards ${startIdx + 1}-${endIdx})...`);

        try {
          const response = await apiClient.post(
            `/add_store_data_card/${userToken}/secure`,
            batchData,
            {
              timeout: 300000, // 5 minutes timeout per batch
            }
          );

          processed += batchPins.length;
          console.log(`✅ [DataCardDumps] Batch ${i + 1}/${batches} completed. Processed: ${processed}/${totalCards}`);

          // Check for errors
          if (response.data?.status === 403 || response.status === 403) {
            throw new Error(response.data?.message || `Failed to add batch ${i + 1}`);
          }

          // Small delay between batches to avoid overwhelming the server
          if (i < batches - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (batchError: any) {
          console.error(`❌ [DataCardDumps] Error in batch ${i + 1}/${batches}:`, batchError);
          throw new Error(`Batch ${i + 1} failed: ${batchError.response?.data?.message || batchError.message || 'Unknown error'}`);
        }
      }

      console.log(`✅ [DataCardDumps] All batches completed. Total processed: ${processed}/${totalCards}`);
      return;
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error adding dump:', error);
      console.error('❌ [DataCardDumps] Error response:', error.response?.data);
      console.error('❌ [DataCardDumps] Error status:', error.response?.status);
      console.error('❌ [DataCardDumps] Full error:', error);
      
      // Handle 403 errors with message (backend validation/authorization errors)
      if (error.response?.status === 403) {
        const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to add data card dump';
        throw new Error(errorMessage);
      }
      
      // Handle other HTTP errors
      if (error.response) {
        const errorMessage = error.response?.data?.message || error.response?.data?.error || `HTTP ${error.response.status}: Failed to add data card dump`;
        throw new Error(errorMessage);
      }
      
      // Handle network/other errors
      throw new Error(error.message || 'Failed to add data card dump');
    }
  }

  async updateDataCardDump(dumpData: UpdateDataCardDumpRequest): Promise<void> {
    try {
      console.log('✏️ [DataCardDumps] Updating data card dump:', dumpData);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/edit_store_data_plans/${userToken}/secure`, dumpData);

      console.log('✅ [DataCardDumps] Update dump response:', response.data);

      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to update data card dump');
      }
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error updating dump:', error);
      
      if (error.response?.status === 403) {
        throw new Error(error.response?.data?.message || 'Failed to update data card dump');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to update data card dump');
    }
  }

  async deleteDataCardDumps(dumpIds: number[]): Promise<void> {
    try {
      console.log('🗑️ [DataCardDumps] Deleting data card dumps:', dumpIds);

      const userToken = localStorage.getItem('accessToken');
      const response = await apiClient.post(`/delete/store_data_card/${userToken}/system`, {
        plan_id: dumpIds
      });

      console.log('✅ [DataCardDumps] Delete dumps response:', response.data);

      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Failed to delete data card dumps');
      }
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error deleting dumps:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete data card dumps');
    }
  }

  async getDataCardDumpStats(network?: string): Promise<DataCardDumpStats> {
    try {
      const dumps = await this.getDataCardDumps(network, undefined, 1, 10000); // Get all for stats
      const { data } = dumps;

      const stats = data.reduce((acc: DataCardDumpStats, dump: DataCardDump) => {
        acc.total++;
        // Available: plan_status = 0 and no buyer_username (matches backend logic)
        if (this.isDumpAvailable(dump)) {
          acc.available++;
        } 
        // Sold: has buyer_username (backend sets this when item is sold)
        else if (this.isDumpSold(dump)) {
          acc.sold++;
        }
        return acc;
      }, { total: 0, available: 0, sold: 0 });

      return stats;
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error getting stats:', error);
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

  // Utility function to check if status is 0 (not bought/available in store)
  // Backend uses plan_status = 0 for items not bought yet
  isStatusAvailable(planStatus: FlagValue): boolean {
    return isOff(planStatus);
  }

  // Check if a store item is available (not sold)
  // Backend logic: plan_status = 0 means not bought, buyer_username = null means not sold
  isDumpAvailable(dump: DataCardDump): boolean {
    // Item is available if: plan_status is 0 (not bought) and no buyer_username
    return this.isStatusAvailable(dump.plan_status) && !dump.buyer_username;
  }

  // Check if item is sold (bought by someone)
  isDumpSold(dump: DataCardDump): boolean {
    // Item is sold if buyer_username exists (backend sets this when item is sold)
    return dump.buyer_username !== null && dump.buyer_username !== undefined && dump.buyer_username !== '';
  }

  getStatusLabel(dump: DataCardDump): string {
    // Backend logic: buyer_username exists = sold, buyer_username null = not sold
    // plan_status 0 = available/not bought, plan_status 1 = bought/disabled
    return this.isDumpSold(dump) ? 'Sold' : 'Not Sold';
  }

  getStatusColor(dump: DataCardDump): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' {
    // Red for "Sold", Green for "Not Sold"
    return this.isDumpSold(dump) ? 'error' : 'success';
  }
}

export const dataCardDumpsService = new DataCardDumpsService();
