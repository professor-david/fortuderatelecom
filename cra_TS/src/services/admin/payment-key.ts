import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface PaymentKeyData {
  min: string;
  max: string;
  account_number: string;
  bank_name: string;
  account_name: string;
  payvessel_api_key: string;
  payvessel_api_secret: string;
  payvessel_business_id: string;
  payvessel_charge: string;
  payvessel_charge_type: string;
  virjupay_api_key: string;
  virjupay_api_secret: string;
  virjupay_business_id: string;
  virjupay_charge: string;
}

export interface PayvesselKeyData {
  payvessel_api_key: string;
  payvessel_api_secret: string;
  payvessel_business_id: string;
  payvessel_charge: string;
  payvessel_charge_type: string;
}

export interface MaskedKeys {
  payvessel_api_key: string | null;
  payvessel_api_secret: string | null;
  payvessel_business_id: string | null;
  virjupay_api_key: string | null;
  virjupay_api_secret: string | null;
  virjupay_business_id: string | null;
}

export interface PaymentKeyResponse {
  status: string;
  message: string;
}

// ----------------------------------------------------------------------

export const paymentKeyService = {
  getPaymentKeys: async (): Promise<{ formData: PaymentKeyData; maskedKeys: MaskedKeys }> => {
    try {
      console.log('📬 [PaymentKey] Fetching payment keys...');

      const response = await apiClient.get('/website/app/setting');

      if (response.data.status === 'success') {
        const bank = response.data.bank || {};
        const setting = response.data.setting || {};
        const mk = response.data.masked_keys || {};

        const formData: PaymentKeyData = {
          min: bank.min?.toString() || '',
          max: bank.max?.toString() || '',
          account_number: bank.account_number || '',
          bank_name: bank.bank_name || '',
          account_name: bank.account_name || '',
          payvessel_api_key: '',
          payvessel_api_secret: '',
          payvessel_business_id: '',
          payvessel_charge: setting.payvessel_charge?.toString() || '',
          payvessel_charge_type: setting.payvessel_charge_type || 'fixed',
          virjupay_api_key: '',
          virjupay_api_secret: '',
          virjupay_business_id: '',
          virjupay_charge: setting.virjupay_charge?.toString() || '',
        };

        const maskedKeys: MaskedKeys = {
          payvessel_api_key: mk.payvessel_api_key || null,
          payvessel_api_secret: mk.payvessel_api_secret || null,
          payvessel_business_id: mk.payvessel_business_id || null,
          virjupay_api_key: mk.virjupay_api_key || null,
          virjupay_api_secret: mk.virjupay_api_secret || null,
          virjupay_business_id: mk.virjupay_business_id || null,
        };

        return { formData, maskedKeys };
      }
      throw new Error('Failed to fetch payment keys');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment keys');
    }
  },

  updatePayvesselKeys: async (
    userToken: string,
    data: PayvesselKeyData
  ): Promise<PaymentKeyResponse> => {
    try {
      if (!userToken) throw new Error('User token is required');

      const response = await apiClient.post(`/edit/payvesselinfo/${userToken}/adex/secure`, {
        payvessel_api_key: data.payvessel_api_key,
        payvessel_api_secret: data.payvessel_api_secret,
        payvessel_business_id: data.payvessel_business_id,
        payvessel_charge: data.payvessel_charge,
        payvessel_charge_type: data.payvessel_charge_type,
      });

      if (response.data.status === 'success') {
        return { status: 'success', message: 'Payvessel keys updated successfully' };
      }
      throw new Error(response.data.message || 'Failed to update Payvessel keys');
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to update payment keys');
      }
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to update Payvessel keys'
      );
    }
  },

  updateVirjuPayKeys: async (
    userToken: string,
    data: Pick<PaymentKeyData, 'virjupay_api_key' | 'virjupay_api_secret' | 'virjupay_business_id' | 'virjupay_charge'>
  ): Promise<PaymentKeyResponse> => {
    try {
      if (!userToken) throw new Error('User token is required');

      const response = await apiClient.post(`/edit/payvesselinfo/${userToken}/adex/secure`, {
        virjupay_api_key: data.virjupay_api_key,
        virjupay_api_secret: data.virjupay_api_secret,
        virjupay_business_id: data.virjupay_business_id,
        virjupay_charge: data.virjupay_charge,
      });

      if (response.data.status === 'success') {
        return { status: 'success', message: 'VirjuPay keys updated successfully' };
      }
      throw new Error(response.data.message || 'Failed to update VirjuPay keys');
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to update payment keys');
      }
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to update VirjuPay keys'
      );
    }
  },
};
