import { apiClient } from '../api-config';

export interface SystemApp {
  id: number;
  app_name: string;
  app_version: string;
  platform: string;
  download_url: string;
  status: number | string | null;
}

export interface SystemAppsResponse {
  status: string;
  app: SystemApp[];
}

const deviceFetchApi = {
  getSystemApps: async (): Promise<SystemAppsResponse> => {
    const response = await apiClient.get('/system/app/softwarwe', {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const apps = (response.data?.app || []).map((app: any) => ({
      id: Number(app.id),
      app_name: app.app_name || '',
      app_version: app.app_version || '',
      platform: app.platform || '',
      // Backend stores the URL as app_link
      download_url: app.download_url || app.app_link || '',
      status: app.status ?? 1,
    }));

    return {
      status: response.data?.status || 'success',
      app: apps,
    };
  },

  formatPlatform: (platform: string): string => {
    const platformLower = platform?.toLowerCase() || '';
    if (platformLower.includes('android') && platformLower.includes('ios')) {
      return 'Both';
    }
    if (platformLower.includes('both')) {
      return 'Both';
    }
    if (platformLower.includes('android')) {
      return 'Android';
    }
    if (platformLower.includes('ios') || platformLower.includes('apple')) {
      return 'iOS';
    }
    return platform || 'Unknown';
  },

  isAppActive: (status: number | string | null | undefined): boolean => {
    if (status === null || status === undefined || status === '') {
      return true;
    }
    return Number(status) === 1;
  },
};

export default deviceFetchApi;
