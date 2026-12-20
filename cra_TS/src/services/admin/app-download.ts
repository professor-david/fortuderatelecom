import { apiClient } from '../api-config';

export interface AppDownload {
  id: number;
  app_name: string;
  app_version: string;
  platform: string;
  app_link: string;
  download_url?: string;
  status?: number | string | null;
}

export interface AppDownloadFormData {
  app_name: string;
  app_version: string;
  platform: string;
  app_link: string;
}

export interface AppDownloadResponse {
  status: string;
  message: string;
}

const normalizeApp = (app: any): AppDownload => ({
  id: Number(app.id),
  app_name: app.app_name || '',
  app_version: app.app_version || '',
  platform: app.platform || '',
  app_link: app.app_link || app.download_url || '',
  download_url: app.download_url || app.app_link || '',
  status: app.status,
});

export const appDownloadService = {
  getApps: async (): Promise<AppDownload[]> => {
    try {
      const response = await apiClient.get('/system/app/softwarwe');

      if (response.data?.status === 'success') {
        return (response.data.app || []).map(normalizeApp);
      }

      throw new Error(response.data?.message || 'Failed to fetch app downloads');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch app downloads');
    }
  },

  addApp: async (userToken: string, data: AppDownloadFormData): Promise<AppDownloadResponse> => {
    try {
      if (!userToken) {
        throw new Error('User token is required');
      }

      const response = await apiClient.post(`/new/app/${userToken}/adex/secure`, {
        id: userToken,
        app_name: data.app_name,
        app_version: data.app_version,
        platform: data.platform,
        app_link: data.app_link,
      });

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to add app download');
    }
  },

  deleteApp: async (userToken: string, appId: number): Promise<AppDownloadResponse> => {
    try {
      if (!userToken) {
        throw new Error('User token is required');
      }

      const response = await apiClient.post(`/delete/app/${userToken}/system`, {
        id: userToken,
        feature_id: appId,
      });

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete app download');
    }
  },
};

export default appDownloadService;
