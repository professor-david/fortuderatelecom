import { apiClient } from '../api-config';

// Types for system information
export interface SystemInfoData {
  app_name: string;
  app_phone: string;
  app_email: string;
  app_address: string;
  app_whatsapp: string;
  app_group: string;
  facebook: string;
  instagram: string;
  tiktok: string;
}

export interface SystemInfoResponse {
  status: string;
  message: string;
}

export interface SystemInfoRequest extends SystemInfoData {
  id: string; // User token
}

// Service class for system information management
class SiteInfoService {
  /**
   * Update system information
   * @param data System information data
   * @returns Promise with response
   */
  async updateSystemInfo(data: SystemInfoData): Promise<SystemInfoResponse> {
    try {
      // Get user token from localStorage
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const requestData: SystemInfoRequest = {
        ...data,
        id: userToken
      };

      const response = await apiClient.post(
        `/edit/systeminfo/${userToken}/adex/secure`,
        requestData
      );

      return response.data;
    } catch (error: any) {
      console.error('Error updating system info:', error);

      // Handle different error types
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.status === 403) {
        throw new Error('Access denied. Admin privileges required.');
      } else if (error.response?.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else {
        throw new Error('Failed to update system information. Please try again.');
      }
    }
  }

  /**
   * Get current system information from the general settings
   * This uses the existing system API to get current values
   * @returns Promise with current system info
   */
  async getCurrentSystemInfo(): Promise<SystemInfoData> {
    try {
      const response = await apiClient.get('/website/app/setting');

      if (response.data.status === 'success' && response.data.general) {
        const general = response.data.general;
        return {
          app_name: general.app_name || '',
          app_phone: general.app_phone || '',
          app_email: general.app_email || '',
          app_address: general.app_address || '',
          app_whatsapp: general.app_whatsapp || '',
          app_group: general.app_group || '',
          facebook: general.facebook || '',
          instagram: general.instagram || '',
          tiktok: general.tiktok || ''
        };
      } else {
        throw new Error('Failed to fetch system information');
      }
    } catch (error: any) {
      console.error('Error fetching system info:', error);

      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else {
        throw new Error('Failed to fetch system information. Please try again.');
      }
    }
  }

  /**
   * Validate system information data
   * @param data System information data to validate
   * @returns Validation result
   */
  validateSystemInfo(data: SystemInfoData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required fields validation
    if (!data.app_name?.trim()) {
      errors.push('System name is required');
    }

    if (!data.app_email?.trim()) {
      errors.push('System email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.app_email)) {
      errors.push('Please enter a valid email address');
    }

    if (!data.app_phone?.trim()) {
      errors.push('System phone number is required');
    }

    if (!data.app_address?.trim()) {
      errors.push('System address is required');
    }

    // URL validation for social media links (optional but must be valid if provided)
    const urlPattern = /^https?:\/\/.+/;

    if (data.facebook && !urlPattern.test(data.facebook)) {
      errors.push('Facebook URL must start with http:// or https://');
    }

    if (data.instagram && !urlPattern.test(data.instagram)) {
      errors.push('Instagram URL must start with http:// or https://');
    }

    if (data.tiktok && !urlPattern.test(data.tiktok)) {
      errors.push('TikTok URL must start with http:// or https://');
    }

    if (data.app_whatsapp && !urlPattern.test(data.app_whatsapp)) {
      errors.push('WhatsApp URL must start with http:// or https://');
    }

    if (data.app_group && !urlPattern.test(data.app_group)) {
      errors.push('Community Group URL must start with http:// or https://');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Format social media URLs to ensure they have proper protocol
   * @param url The URL to format
   * @returns Formatted URL
   */
  formatSocialMediaUrl(url: string): string {
    if (!url) return '';

    const trimmedUrl = url.trim();
    if (!trimmedUrl) return '';

    // If URL doesn't start with http:// or https://, add https://
    if (!/^https?:\/\//.test(trimmedUrl)) {
      return `https://${trimmedUrl}`;
    }

    return trimmedUrl;
  }
}

// Export singleton instance
export const siteInfoService = new SiteInfoService();
export default siteInfoService;