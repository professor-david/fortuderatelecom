import { apiClient } from '../api-config';
import type { FlagValue } from '../../constants/statusFlags';

// Types for user account management
export interface UserProfileUpdateRequest {
  address?: string;
  about?: string;
  webhook?: string;
  profile_image?: File | string;
}

export interface UserProfileUpdateResponse {
  status: string;
  message: string;
}

export interface PasswordChangeRequest {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface PasswordChangeResponse {
  status: string;
  message: string;
}

export interface PinChangeRequest {
  password: string;
  newpin: string;
  confirmpin: string;
}

export interface PinChangeResponse {
  status: string;
  message: string;
}

export interface CreatePinRequest {
  newpin: string;
  confirmpin: string;
}

export interface CreatePinResponse {
  status: string;
  message: string;
}

export interface StockBalanceResponse {
  stock_balance: any[]; // Array of wallet_funding records
}

export interface UserStockBalanceData {
  id: number;
  username: string;
  // Stock vending settings (0/1 for disabled/enabled)
  mtn_sme: FlagValue;
  mtn_cg: FlagValue;
  mtn_g: FlagValue;
  airtel_sme: FlagValue;
  airtel_cg: FlagValue;
  airtel_g: FlagValue;
  glo_sme: FlagValue;
  glo_cg: FlagValue;
  glo_g: FlagValue;
  mobile_sme: FlagValue;
  mobile_cg: FlagValue;
  mobile_g: FlagValue;
  // Balance fields (actual money amounts as strings)
  mtn_sme_bal: string;
  mtn_cg_bal: string;
  mtn_g_bal: string;
  airtel_sme_bal: string;
  airtel_cg_bal: string;
  airtel_g_bal: string;
  glo_sme_bal: string;
  glo_cg_bal: string;
  glo_g_bal: string;
  mobile_sme_bal: string;
  mobile_cg_bal: string;
  mobile_g_bal: string;
  // Additional balance fields
  balance?: number;
  stock_balance?: number;
  [key: string]: any; // For additional fields
}

export interface BankDetailsRequest {
  bank_name: string;
  bank_code: string;
  account_number: string;
}

export interface BankDetailsResponse {
  status: string;
  message: string;
}

export interface BankAccountData {
  bank: string;           // Bank name
  bank_name: string;      // Account holder name
  bank_code: string;      // Bank code
  account_number: string; // Account number
  username: string;       // User's username
  date: string;          // Date added/updated
}

export interface GetBankDetailsResponse {
  status: string;
  bank?: BankAccountData;
  message?: string;
}

export interface BankAccountData {
  bank: string;           // Bank name
  bank_name: string;      // Account holder name
  bank_code: string;      // Bank code
  account_number: string; // Account number
  username: string;       // User's username
  date: string;          // Date added/updated
}

export interface GetBankDetailsResponse {
  status: string;
  bank?: BankAccountData;
  message?: string;
}

export interface StockVendingSettings {
  mtn_sme: boolean;
  mtn_cg: boolean;
  mtn_g: boolean;
  airtel_sme: boolean;
  airtel_cg: boolean;
  airtel_g: boolean;
  glo_sme: boolean;
  glo_cg: boolean;
  glo_g: boolean;
  mobile_sme: boolean;
  mobile_cg: boolean;
  mobile_g: boolean;
}

export interface StockVendingResponse {
  status: string;
  message: string;
}

export interface UserStockResponse {
  status: string;
  stock: {
    mtn_sme: string;
    mtn_cg: string;
    mtn_g: string;
    airtel_sme: string;
    airtel_cg: string;
    airtel_g: string;
    glo_sme: string;
    glo_cg: string;
    glo_g: string;
    mobile_sme: string;
    mobile_cg: string;
    mobile_g: string;
  };
}

// Comprehensive user account data interface
export interface ComprehensiveUserData {
  user: {
    username: string;
    name: string;
    phone: string;
    email: string;
    bal: string;
    refbal: string;
    kyc: string;
    type: string;
    pin: string | null;
    profile_image: string | null;
    address?: string;
    about?: string;
    webhook?: string;
  };
  stock: {
    mtn_sme: string;
    mtn_cg: string;
    mtn_g: string;
    airtel_sme: string;
    airtel_cg: string;
    airtel_g: string;
    glo_sme: string;
    glo_cg: string;
    glo_g: string;
    mobile_sme: string;
    mobile_cg: string;
    mobile_g: string;
  };
  bank?: {
    bank_name: string;
    bank_code: string;
    account_number: string;
    account_name: string;
  };
}

export interface ComprehensiveUserResponse {
  status: string;
  data: ComprehensiveUserData;
}

// User account management service
const userAccountApi = {
  // Load all user account data in one call (OPTIMIZED)
  loadComprehensiveUserData: async (userToken: string): Promise<ComprehensiveUserData> => {
    console.log('🚀 [UserAccount] Loading comprehensive user data...');
    console.log('📍 [UserAccount] Optimized batch loading approach');

    try {
      // Use Promise.all to make parallel requests for better performance
      const [stockResponse, bankResponse] = await Promise.all([
        // Get stock vending settings
        apiClient.get(`/user/stock/wallet/${userToken}/secure/adex`).catch(err => {
          console.warn('⚠️ [UserAccount] Stock data failed, using defaults:', err.response?.data?.message);
          return { data: { status: 'fail', stock: null } };
        }),

        // Get bank account details
        apiClient.get(`/user/accountdetails/wallet/${userToken}/secure/adex`).catch(err => {
          console.warn('⚠️ [UserAccount] Bank data failed, using defaults:', err.response?.data?.message);
          return { data: { status: 'fail', bank: null } };
        })
      ]);

      // Get user data from auth context (already loaded)
      const userDataString = localStorage.getItem('user');
      const userData = userDataString ? JSON.parse(userDataString) : null;

      if (!userData) {
        throw new Error('User data not found. Please login again.');
      }

      // Combine all data
      const comprehensiveData: ComprehensiveUserData = {
        user: {
          username: userData.username || '',
          name: userData.name || userData.displayName || '',
          phone: userData.phone || '',
          email: userData.email || '',
          bal: userData.bal || '0.00',
          refbal: userData.refbal || '0.00',
          kyc: userData.kyc || '',
          type: userData.type || 'SMART',
          pin: userData.pin || null,
          profile_image: userData.profile_image || userData.photoURL || null,
          address: userData.address || '',
          about: userData.about || '',
          webhook: userData.webhook || '',
        },
        stock: stockResponse.data.status === 'success' && stockResponse.data.stock ? {
          mtn_sme: stockResponse.data.stock.mtn_sme || "0",
          mtn_cg: stockResponse.data.stock.mtn_cg || "0",
          mtn_g: stockResponse.data.stock.mtn_g || "0",
          airtel_sme: stockResponse.data.stock.airtel_sme || "0",
          airtel_cg: stockResponse.data.stock.airtel_cg || "0",
          airtel_g: stockResponse.data.stock.airtel_g || "0",
          glo_sme: stockResponse.data.stock.glo_sme || "0",
          glo_cg: stockResponse.data.stock.glo_cg || "0",
          glo_g: stockResponse.data.stock.glo_g || "0",
          mobile_sme: stockResponse.data.stock.mobile_sme || "0",
          mobile_cg: stockResponse.data.stock.mobile_cg || "0",
          mobile_g: stockResponse.data.stock.mobile_g || "0",
        } : {
          mtn_sme: "0", mtn_cg: "0", mtn_g: "0",
          airtel_sme: "0", airtel_cg: "0", airtel_g: "0",
          glo_sme: "0", glo_cg: "0", glo_g: "0",
          mobile_sme: "0", mobile_cg: "0", mobile_g: "0",
        },
        bank: bankResponse.data.status === 'success' && bankResponse.data.bank ? {
          bank_name: bankResponse.data.bank.bank_name || '',
          bank_code: bankResponse.data.bank.bank_code || '',
          account_number: bankResponse.data.bank.account_number || '',
          account_name: bankResponse.data.bank.account_name || '',
        } : undefined
      };

      console.log('✅ [UserAccount] Comprehensive data loaded successfully:', comprehensiveData);
      return comprehensiveData;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to load comprehensive data:', error);
      throw error;
    }
  },
  // Update user profile information
  updateProfile: async (userToken: string, profileData: UserProfileUpdateRequest): Promise<UserProfileUpdateResponse> => {
    console.log('👤 [UserAccount] Updating user profile...');
    console.log('📍 [UserAccount] Request URL: /edituser/adex/secure/{id}/secure');
    console.log('📦 [UserAccount] Profile data:', profileData);

    try {
      // Prepare form data for file upload support
      const formData = new FormData();
      
      // Add text fields
      if (profileData.address) formData.append('address', profileData.address);
      if (profileData.about) formData.append('about', profileData.about);
      if (profileData.webhook) formData.append('webhook', profileData.webhook);
      
      // Handle profile image
      if (profileData.profile_image) {
        if (profileData.profile_image instanceof File) {
          formData.append('profile_image', profileData.profile_image);
        } else {
          formData.append('profile_image', profileData.profile_image);
        }
      }

      const response = await apiClient.post(`/edituser/adex/secure/${userToken}/secure`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ [UserAccount] Profile update response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to update profile:', error);
      console.error('🔍 [UserAccount] Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Change user password
  changePassword: async (userToken: string, passwordData: PasswordChangeRequest): Promise<PasswordChangeResponse> => {
    console.log('🔐 [UserAccount] Changing user password...');
    console.log('📍 [UserAccount] Request URL: /change/password/by/user/adex/{id}/now');

    try {
      const response = await apiClient.post(`/change/password/by/user/adex/${userToken}/now`, passwordData);

      console.log('✅ [UserAccount] Password change response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to change password:', error);
      console.error('🔍 [UserAccount] Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Update bank account details
  updateBankDetails: async (userToken: string, bankData: BankDetailsRequest): Promise<BankDetailsResponse> => {
    console.log('🏦 [UserAccount] Updating bank details...');
    console.log('📍 [UserAccount] Request URL: /accountdetails/adex/secure/{id}/secure');

    try {
      const response = await apiClient.post(`/accountdetails/adex/secure/${userToken}/secure`, bankData);

      console.log('✅ [UserAccount] Bank details update response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to update bank details:', error);
      console.error('🔍 [UserAccount] Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Get user bank account details
  getBankDetails: async (userToken: string): Promise<GetBankDetailsResponse> => {
    console.log('🏦 [UserAccount] Fetching bank details...');
    console.log('📍 [UserAccount] Request URL: /user/accountdetails/wallet/{id}/secure/adex');

    try {
      const response = await apiClient.get(`/user/accountdetails/wallet/${userToken}/secure/adex`);

      console.log('✅ [UserAccount] Bank details response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to fetch bank details:', error);
      throw error;
    }
  },



  // Get user stock vending settings
  getStockVendingSettings: async (userToken: string): Promise<UserStockResponse> => {
    console.log('📦 [UserAccount] Fetching stock vending settings...');
    console.log('📍 [UserAccount] Request URL: /user/stock/wallet/{id}/secure/adex');

    try {
      const response = await apiClient.get(`/user/stock/wallet/${userToken}/secure/adex`);

      console.log('✅ [UserAccount] Stock vending settings response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to fetch stock vending settings:', error);
      throw error;
    }
  },

  // Update user stock vending settings
  updateStockVendingSettings: async (userToken: string, settings: StockVendingSettings): Promise<StockVendingResponse> => {
    console.log('📦 [UserAccount] Updating stock vending settings...');
    console.log('📍 [UserAccount] Request URL: /user/edit/stockvending/{id}/adex/secure');
    console.log('📦 [UserAccount] Settings data:', settings);

    try {
      const response = await apiClient.post(`/user/edit/stockvending/${userToken}/adex/secure`, settings);

      console.log('✅ [UserAccount] Stock vending update response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to update stock vending settings:', error);
      console.error('🔍 [UserAccount] Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Change user transaction PIN
  changeTransactionPin: async (userToken: string, pinData: PinChangeRequest): Promise<PinChangeResponse> => {
    console.log('🔐 [UserAccount] Changing transaction PIN...');
    console.log('📍 [UserAccount] Request URL: /change/pin/by/user/adex/{id}/now');

    try {
      const response = await apiClient.post(`/change/pin/by/user/adex/${userToken}/now`, pinData);

      console.log('✅ [UserAccount] PIN change response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to change PIN:', error);
      console.error('🔍 [UserAccount] Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Create new transaction PIN
  createTransactionPin: async (userToken: string, pinData: CreatePinRequest): Promise<CreatePinResponse> => {
    console.log('🔐 [UserAccount] Creating transaction PIN...');
    console.log('📍 [UserAccount] Request URL: /create/newpin/by/user/adex/{id}/now');

    try {
      const response = await apiClient.post(`/create/newpin/by/user/adex/${userToken}/now`, pinData);

      console.log('✅ [UserAccount] PIN creation response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to create PIN:', error);
      console.error('🔍 [UserAccount] Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Get user stock balance (detailed)
  getStockBalance: async (userToken: string): Promise<StockBalanceResponse> => {
    console.log('💰 [UserAccount] Fetching stock balance...');
    console.log('📍 [UserAccount] Request URL: /system/user/stockbalance/{id}/secure');

    try {
      const response = await apiClient.get(`/system/user/stockbalance/${userToken}/secure`);

      console.log('✅ [UserAccount] Stock balance response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [UserAccount] Failed to fetch stock balance:', error);
      console.error('🔍 [UserAccount] Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      throw error;
    }
  },

  // Validation helpers
  validateProfileData: (data: UserProfileUpdateRequest) => {
    const errors: string[] = [];

    // Validate webhook URL if provided
    if (data.webhook && data.webhook.trim()) {
      try {
        new URL(data.webhook);
      } catch {
        errors.push('Please enter a valid webhook URL');
      }
    }

    // Validate profile image if provided
    if (data.profile_image instanceof File) {
      const maxSize = 2 * 1024 * 1024; // 2MB
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

      if (data.profile_image.size > maxSize) {
        errors.push('Profile image must be less than 2MB');
      }

      if (!allowedTypes.includes(data.profile_image.type)) {
        errors.push('Profile image must be JPG, JPEG, or PNG format');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  validatePasswordData: (data: PasswordChangeRequest) => {
    const errors: string[] = [];

    if (!data.oldPassword) {
      errors.push('Current password is required');
    }

    if (!data.newPassword) {
      errors.push('New password is required');
    } else if (data.newPassword.length < 8) {
      errors.push('New password must be at least 8 characters long');
    }

    if (!data.confirmNewPassword) {
      errors.push('Please confirm your new password');
    } else if (data.newPassword !== data.confirmNewPassword) {
      errors.push('New passwords do not match');
    }

    if (data.oldPassword === data.newPassword) {
      errors.push('New password must be different from current password');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  validateBankData: (data: BankDetailsRequest) => {
    const errors: string[] = [];

    if (!data.bank_name || !data.bank_name.trim()) {
      errors.push('Bank name is required');
    }

    if (!data.bank_code || !data.bank_code.trim()) {
      errors.push('Bank code is required');
    }

    if (!data.account_number || !data.account_number.trim()) {
      errors.push('Account number is required');
    } else if (!/^\d{10}$/.test(data.account_number)) {
      errors.push('Account number must be exactly 10 digits');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  validatePinData: (data: PinChangeRequest) => {
    const errors: string[] = [];

    if (!data.password) {
      errors.push('Password is required');
    } else if (data.password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }

    if (!data.newpin) {
      errors.push('New PIN is required');
    } else if (!/^\d{4}$/.test(data.newpin)) {
      errors.push('New PIN must be exactly 4 digits');
    }

    if (!data.confirmpin) {
      errors.push('Please confirm your new PIN');
    } else if (data.newpin !== data.confirmpin) {
      errors.push('New PINs do not match');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  validateCreatePinData: (data: CreatePinRequest) => {
    const errors: string[] = [];

    if (!data.newpin) {
      errors.push('PIN is required');
    } else if (!/^\d{4}$/.test(data.newpin)) {
      errors.push('PIN must be exactly 4 digits');
    }

    if (!data.confirmpin) {
      errors.push('Please confirm your PIN');
    } else if (data.newpin !== data.confirmpin) {
      errors.push('PINs do not match');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Format error messages for display
  formatErrorMessage: (error: any): string => {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    
    if (error.message === 'Network Error') {
      return 'Network error. Please check your connection and try again.';
    }
    
    return error.message || 'An unexpected error occurred. Please try again.';
  }
};

export default userAccountApi;
