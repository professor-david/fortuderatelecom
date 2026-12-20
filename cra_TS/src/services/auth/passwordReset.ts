import { apiClient } from '../api-config';

// Password reset service
export const passwordResetService = {
  // Send password reset email
  sendResetEmail: async (email: string): Promise<{
    success: boolean;
    message: string;
    status?: number;
  }> => {
    try {
      console.log('📧 [PasswordReset] Sending reset email to:', email);
      
      const response = await apiClient.post('/reset/mypassword', {
        email: email
      });

      console.log('✅ [PasswordReset] Reset email response:', response.data);

      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message || 'Password reset link sent to your email successfully!',
          status: response.status
        };
      } else {
        return {
          success: false,
          message: response.data.message || 'Failed to send password reset email',
          status: response.status
        };
      }
    } catch (error: any) {
      console.error('❌ [PasswordReset] Failed to send reset email:', error);
      
      // Handle specific error responses
      if (error.response?.status === 403) {
        return {
          success: false,
          message: error.response.data?.message || 'Invalid email address',
          status: error.response.status
        };
      }

      if (error.response?.status === 500) {
        return {
          success: false,
          message: 'Server error. Please try again later.',
          status: error.response.status
        };
      }

      // Network or other errors
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.',
        status: error.response?.status || 0
      };
    }
  },

  // Reset password with OTP (for the new password form)
  resetPasswordWithOtp: async (otp: string, newPassword: string, confirmPassword?: string): Promise<{
    success: boolean;
    message: string;
    status?: number;
  }> => {
    try {
      console.log('🔐 [PasswordReset] Resetting password with OTP');

      const response = await apiClient.post(`/change/mypassword/${otp}/secure`, {
        password: newPassword,
        confirmpassword: confirmPassword || newPassword
      });

      console.log('✅ [PasswordReset] Password reset response:', response.data);

      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message || 'Password reset successfully!',
          status: response.status
        };
      } else {
        return {
          success: false,
          message: response.data.message || 'Failed to reset password',
          status: response.status
        };
      }
    } catch (error: any) {
      console.error('❌ [PasswordReset] Failed to reset password:', error);
      
      // Handle specific error responses
      if (error.response?.status === 403) {
        return {
          success: false,
          message: error.response.data?.message || 'Invalid or expired reset link',
          status: error.response.status
        };
      }

      if (error.response?.status === 500) {
        return {
          success: false,
          message: 'Server error. Please try again later.',
          status: error.response.status
        };
      }

      // Network or other errors
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.',
        status: error.response?.status || 0
      };
    }
  }
};

export default passwordResetService;
