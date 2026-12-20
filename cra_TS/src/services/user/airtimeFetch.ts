import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// Types for network data
export interface Network {
  network: string;
  network_vtu: string | number;
  network_share: string | number;
  network_sme: string | number;
  network_cg: string | number;
  network_g: string | number;
  plan_id: string;
  cash: string | number;
  data_card: string | number;
  recharge_card: string | number;
}

export interface NetworkType {
  id: string;
  name: string;
  value: string;
  amount?: number;
}

export interface NetworkResponse {
  status: string;
  network: Network[];
}

export interface NetworkTypeResponse {
  status: string;
  network: any;
  price_vtu: number;
  price_sns: number;
}

// Airtime fetch service
const airtimeFetchApi = {
  // Get available networks for airtime (WEB authentication)
  getNetworks: async (): Promise<NetworkResponse> => {
    console.log('🌐 [AirtimeFetch] Getting networks...');
    console.log('📍 [AirtimeFetch] Request URL:', '/website/app/network');
    console.log('📋 [AirtimeFetch] Request headers:', {
      'Content-Type': 'application/json',
    });
    
    try {
      const response = await apiClient.get('/website/app/network', {
        headers: {
          'Content-Type': 'application/json',
        }
        // Origin header is automatically set by the browser
      });
      
      console.log('✅ [AirtimeFetch] Networks response status:', response.status);
      console.log('📦 [AirtimeFetch] Networks response data:', response.data);
      console.log('🔢 [AirtimeFetch] Number of networks found:', response.data?.network?.length || 0);

      // Validate response structure
      if (!airtimeFetchApi.validateNetworkResponse(response.data)) {
        console.error('❌ [AirtimeFetch] Invalid network response structure');
        throw new Error('Invalid network response from server');
      }

      return response.data;
    } catch (error) {
      console.error('❌ [AirtimeFetch] Networks fetch error:', error);
      console.error('🔍 [AirtimeFetch] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Get network types (VTU, Share and Sell) for a specific network (WEB authentication)
  getNetworkTypes: async (networkId: string, token: string): Promise<NetworkTypeResponse> => {
    console.log('🔧 [AirtimeFetch] Getting network types...');
    console.log('📍 [AirtimeFetch] Network ID:', networkId);
    console.log('🔑 [AirtimeFetch] User token:', token ? `${token.substring(0, 10)}...` : 'undefined');
    console.log('📍 [AirtimeFetch] Request URL:', `/verify/network/${networkId}/adex/system`);

    // Input validation
    if (!networkId || !token) {
      console.error('❌ [AirtimeFetch] Missing required parameters');
      throw new Error('Network ID and token are required');
    }

    if (typeof networkId !== 'string' || typeof token !== 'string') {
      console.error('❌ [AirtimeFetch] Invalid parameter types');
      throw new Error('Network ID and token must be strings');
    }
    
    console.log('📋 [AirtimeFetch] Request params:', {
      id: networkId,  // ID both in path and query param
      token: token    // Token as query param
    });
    
    try {
      // The backend expects this as a GET request based on route definition
      // Route::get('/verify/network/{id}/adex/system', [AppController::class, 'checkNetworkType']);
      // Backend expects: GET /verify/network/{id}/adex/system with token as query param
      // Looking at the checkNetworkType method, it needs both $type->id and $type->token
      const response = await apiClient.get(`/verify/network/${networkId}/adex/system`, {
        headers: {
          'Content-Type': 'application/json',
        },
        params: {
          id: networkId,  // Pass id again as query param
          token: token    // Pass token as query param
        }
        // Origin header is automatically set by the browser
      });
      
      console.log('✅ [AirtimeFetch] Network types response status:', response.status);
      console.log('📦 [AirtimeFetch] Network types response data:', response.data);
      console.log('🔢 [AirtimeFetch] Network types available - VTU price:', response.data?.price_vtu, 'SNS price:', response.data?.price_sns);
      console.log('🌐 [AirtimeFetch] Actual request URL:', response.config?.url);

      // Validate response structure
      if (!airtimeFetchApi.validateNetworkTypeResponse(response.data)) {
        console.error('❌ [AirtimeFetch] Invalid network type response structure');
        throw new Error('No network types available for this network');
      }

      return response.data;
    } catch (error) {
      console.error('❌ [AirtimeFetch] Network types fetch error:', error);
      console.error('🔍 [AirtimeFetch] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Format networks for dropdown
  formatNetworks: (networksResponse: NetworkResponse) => {
    return networksResponse.network.map(network => ({
      id: network.plan_id,
      name: network.network,
      value: network.plan_id
    }));
  },

  // Format network types for dropdown
  formatNetworkTypes: (networkTypesResponse: NetworkTypeResponse) => {
    console.log('📝 [AirtimeFetch] Formatting network types:', networkTypesResponse);
    const types = [];
    
    // Add VTU option if available (price > 0)
    if (networkTypesResponse.price_vtu && networkTypesResponse.price_vtu > 0) {
      console.log('✅ [AirtimeFetch] Adding VTU option with discount:', networkTypesResponse.price_vtu);
      types.push({
        id: 'vtu',
        name: 'VTU',
        value: 'vtu',
        amount: networkTypesResponse.price_vtu
      });
    }

    // Add SNS option if available (price > 0)
    if (networkTypesResponse.price_sns && networkTypesResponse.price_sns > 0) {
      console.log('✅ [AirtimeFetch] Adding SNS option with discount:', networkTypesResponse.price_sns);
      types.push({
        id: 'sns',
        name: 'SHARE AND SELL',
        value: 'sns',
        amount: networkTypesResponse.price_sns
      });
    }

    // If no pricing available, add basic options based on network capabilities
    if (types.length === 0 && networkTypesResponse.network) {
      console.log('⚠️ [AirtimeFetch] No pricing found, adding basic options');
      if (isOn(networkTypesResponse.network.network_vtu)) {
        types.push({
          id: 'vtu',
          name: 'VTU',
          value: 'vtu'
        });
      }
      if (isOn(networkTypesResponse.network.network_share)) {
        types.push({
          id: 'sns',
          name: 'SHARE AND SELL',
          value: 'sns'
        });
      }
    }
    
    console.log('🎯 [AirtimeFetch] Final formatted types:', types);
    return types;
  },

  // Get network name by plan_id
  getNetworkName: (networks: Network[], planId: string): string => {
    const network = networks.find(n => n.plan_id === planId);
    return network ? network.network : '';
  },

  // Get network type name by value
  getNetworkTypeName: (networkTypes: NetworkType[], value: string): string => {
    const type = networkTypes.find(t => t.value === value);
    return type ? type.name : '';
  },

  // Validate network response
  validateNetworkResponse: (response: any): boolean => {
    return response &&
           response.status === 'success' &&
           response.network &&
           Array.isArray(response.network) &&
           response.network.length > 0;
  },

  // Validate network type response
  validateNetworkTypeResponse: (response: any): boolean => {
    return response &&
           response.status === 'success' &&
           response.network &&
           (response.price_vtu > 0 || response.price_sns > 0);
  },

  // Get available network types for a network
  getAvailableTypes: (network: Network): string[] => {
    const types = [];
    if (isOn(network.network_vtu)) types.push('VTU');
    if (isOn(network.network_share)) types.push('SHARE AND SELL');
    return types;
  }
};

export default airtimeFetchApi;
