import { useEffect, useState } from 'react';
import { apiClient } from '../services/api-config';

interface GeneralSettings {
  app_name?: string;
  app_email?: string;
  app_phone?: string;
  app_address?: string;
  app_whatsapp?: string;
  app_group?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
}

interface BankDetails {
  account_number?: string;
  account_name?: string;
  bank_name?: string;
  min?: number;
  max?: number;
}

interface SettingsState {
  settings: any;
  general: GeneralSettings;
  features: any[];
  bank: BankDetails;
  loading: boolean;
  error: string | null;
}

export const useSettings = () => {
  const [state, setState] = useState<SettingsState>({
    settings: {},
    general: {},
    features: [],
    bank: {},
    loading: false,
    error: null,
  });

  const fetchGeneralSettings = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      console.log('Fetching settings from API...');

      const response = await apiClient.get('/website/app/setting', {
        headers: {
        // this will be done automatic by browser   'Origin': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
        }
      });

      console.log('Settings API Response:', response.data);

      if (response.data.status === 'success') {
        const newSettings = {
          settings: response.data.setting,
          general: response.data.general,
          features: response.data.feature,
          bank: response.data.bank
        };

        setState(prev => ({
          ...prev,
          ...newSettings,
          loading: false,
          error: null
        }));

        // Persist to localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('appSettings', JSON.stringify(newSettings));
        }
      } else {
        throw new Error('Failed to fetch settings');
      }
    } catch (error: any) {
   //   console.error('Error fetching settings:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Failed to fetch settings'
      }));
    }
  };

  useEffect(() => {
    // Try to load from localStorage first
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      try {
        // Console.log('Loading settings from localStorage:', JSON.parse(savedSettings));
        const parsed = JSON.parse(savedSettings);
        setState(prev => ({
          ...prev,
          settings: parsed.settings || {},
          general: parsed.general || {},
          features: parsed.features || [],
          bank: parsed.bank || {},
        }));
      } catch (error) {
        console.error('Error parsing saved settings:', error);
        localStorage.removeItem('appSettings');
      }
    }

    // Always fetch fresh settings to ensure notifications are up-to-date
   /// console.log('Fetching fresh settings from API...');
    fetchGeneralSettings();
  }, []);

  const refreshSettings = () => {
   // console.log('🔄 [Settings] Force refreshing settings from API...');
    fetchGeneralSettings();
  };

  return {
    settings: state.settings,
    general: state.general,
    features: state.features,
    bank: state.bank,
    loading: state.loading,
    error: state.error,
    refreshSettings
  };
};

export default useSettings;
