import { apiClient } from '../api-config';

// ----------------------------------------------------------------------

export interface FeatureImage {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
}

export interface FeatureImageFormData {
  title: string;
  description: string;
  image: string;
  link: string;
  imageFile?: File; // Optional file for upload
}

export interface FeatureImageResponse {
  status: string;
  message: string;
}

// ----------------------------------------------------------------------

export const featureImageService = {
  // Get all features
  getFeatures: async (): Promise<FeatureImage[]> => {
    try {
      console.log('📬 [FeatureImage] Fetching features...');
      
      // Get system settings which includes features
      const response = await apiClient.get('/website/app/setting');
      
      console.log('✅ [FeatureImage] Response:', response.data);
      
      if (response.data.status === 'success') {
        const features = response.data.feature || [];
        
        // Ensure each feature has an id field
        return features.map((feature: any, index: number) => ({
          id: feature.id || index + 1,
          title: feature.title || '',
          description: feature.description || '',
          image: feature.image || '',
          link: feature.link || '',
        }));
      } else {
        throw new Error('Failed to fetch features');
      }
    } catch (error: any) {
      console.error('❌ [FeatureImage] Error fetching features:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch features');
    }
  },

  // Add new feature
  addFeature: async (userToken: string, data: FeatureImageFormData): Promise<FeatureImageResponse> => {
    try {
      console.log('📝 [FeatureImage] Adding new feature...');
      console.log('🔑 [FeatureImage] User token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');
      console.log('📦 [FeatureImage] Data:', data);

      if (!userToken) {
        throw new Error('User token is required');
      }

      let response;

      if (data.imageFile) {
        // File upload using FormData
        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('description', data.description);
        formData.append('image', data.imageFile); // File upload
        formData.append('link', data.link || '');

        console.log('📤 [FeatureImage] Sending file upload data');

        response = await apiClient.post(`/new/feature/${userToken}/adex/secure`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      } else {
        // URL string data
        const requestData = {
          title: data.title,
          description: data.description,
          image: data.image,
          link: data.link || '', // Ensure link is never null, use empty string instead
        };

        console.log('📤 [FeatureImage] Sending URL data:', requestData);

        response = await apiClient.post(`/new/feature/${userToken}/adex/secure`, requestData);
      }

      console.log('✅ [FeatureImage] Response status:', response.status);
      console.log('📦 [FeatureImage] Response data:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: 'Feature added successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to add feature');
      }
    } catch (error: any) {
      console.error('❌ [FeatureImage] Error adding feature:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to add features');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to add feature');
    }
  },

  // Delete feature
  deleteFeature: async (userToken: string, featureId: number): Promise<FeatureImageResponse> => {
    try {
      console.log('🗑️ [FeatureImage] Deleting feature...');
      console.log('🔑 [FeatureImage] User token:', userToken ? `${userToken.substring(0, 10)}...` : 'undefined');
      console.log('🆔 [FeatureImage] Feature ID:', featureId);

      if (!userToken) {
        throw new Error('User token is required');
      }

      const requestData = {
        feature_id: featureId,
      };

      console.log('📤 [FeatureImage] Sending request data:', requestData);

      const response = await apiClient.post(`/delete/feature/${userToken}/system`, requestData);

      console.log('✅ [FeatureImage] Response status:', response.status);
      console.log('📦 [FeatureImage] Response data:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: 'Feature deleted successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete feature');
      }
    } catch (error: any) {
      console.error('❌ [FeatureImage] Error deleting feature:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to delete features');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete feature');
    }
  },
};
