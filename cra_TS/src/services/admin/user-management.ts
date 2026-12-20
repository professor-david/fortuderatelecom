import { apiClient } from '../api-config';
import {
  toFlagString,
  isOn,
  type FlagValue,
} from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  bal: string;
  refbal: string;
  kyc: FlagValue;
  status: FlagValue;
  type: string;
  profile_image?: string;
  date: string;
  pin?: string;
  address?: string;
  about?: string;
  webhook?: string;
  user_limit?: string;
  reason?: string;
  ref?: string;
  autofund?: string | number; // Can be "ACTIVE" or number for form state
  payvessel_9psb?: string | number;
  payvessel_palmpay?: string | number;
  payvessel_active?: string | number; // Can be "ACTIVE" or number for form state
  virjupay_dotmfb?: string | null;
  otp?: string;
  apikey?: string; // User's API key
}

export interface CreateUserData {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  pin: string;
  type: string;
  ref: string;
  kyc: string;
  status: string;
  address?: string;
  about?: string;
  webhook?: string;
  email_verified?: number;
}

export interface EditUserData {
  user_id?: number; // Add user_id for backend identification
  name: string;
  username: string;
  email: string;
  phone: string;
  type: string;
  kyc: string;
  status: string;
  bal?: string;
  refbal?: string;
  address?: string;
  about?: string;
  webhook?: string;
  email_verified?: number;
  user_limit?: string;
  reason?: string;
  pin?: string;
  ref?: string;
  autofund?: number; // Form state uses 1/0, converted to "ACTIVE"/"" when sending
  payvessel_9psb?: string | number;
  payvessel_palmpay?: string | number;
  payvessel_active?: number; // Form state uses 1/0, converted to "ACTIVE"/"" when sending
  virjupay_dotmfb?: string;
  otp?: string;
}

export interface UserFilters {
  role: string; // 'ALL', 'ADMIN', 'SMART', 'AWUF', 'AGENT'
  status: string; // 'ALL', '0', '1', '2', '3'
  search: string;
  dateFilter?: string; // Registration date filter
  page: number;
  perPage: number;
}

export interface UsersResponse {
  all_users: {
    data: User[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface UserResponse {
  status: string;
  message: string;
}

// What happened for one provider when the admin generated accounts
export type AccountState =
  | 'created'
  | 'exists'
  | 'disabled'
  | 'not_configured'
  | 'needs_kyc'
  | 'partial'
  | 'failed';

export interface AccountResult {
  state: AccountState;
  message: string;
}

export interface CreateAccountsResponse {
  status: 'success' | 'partial' | 'fail';
  message: string;
  kyc?: { has_kyc: boolean; has_bvn: boolean; has_nin: boolean };
  accounts?: {
    payvessel: { '9psb': string | null; palmpay: string | null; active: string | null };
    virjupay: { dotmfb: string | null };
  };
  results?: { payvessel: AccountResult; virjupay: AccountResult };
}

// KYC a user has on file (the backend only ever returns the last 4 digits)
export interface UserKycInfo {
  kyc_status: number;
  has_bvn: boolean;
  has_nin: boolean;
  bvn_last4: string | null;
  nin_last4: string | null;
  verified_at: string | null;
}

// ----------------------------------------------------------------------

export const userManagementService = {
  // Get all users with filters
  getUsers: async (userToken: string, filters: UserFilters): Promise<UsersResponse> => {
    try {
      console.log('📬 [UserManagement] Fetching users...');
      console.log('🔍 [UserManagement] Filters:', filters);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.get(`/all/user/infomation/admin/setting/${userToken}/secure`, {
        params: {
          role: filters.role,
          status: filters.status,
          search: filters.search,
          adex: filters.perPage,
          page: filters.page,
        }
      });

      console.log('✅ [UserManagement] Users response:', response.data);

      if (response.data && response.data.all_users) {
        return response.data;
      } else {
        throw new Error('Failed to fetch users');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Error fetching users:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  // Create new user
  createUser: async (userToken: string, userData: CreateUserData): Promise<UserResponse> => {
    try {
      console.log('📝 [UserManagement] Creating user...');
      console.log('👤 [UserManagement] User data:', { ...userData, password: '***', pin: '***' });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      // Backend CreateNewUser expects:
      // - status: 0/1/2/3 (or labels) — string "0"/"1"/"2"/"3" works via PHP loose compare
      // - kyc: exactly 'true' for verified, anything else => 0
      // - isVerified: used when status is Unverified (0) to decide OTP email
      const payload = {
        ...userData,
        status: toFlagString(userData.status),
        kyc: isOn(userData.kyc) ? 'true' : 'false',
        isVerified: userData.email_verified === 1 ? true : false,
      };

      const response = await apiClient.post(`/system/admin/create/new/user/safe/url/${userToken}/secure`, payload);

      console.log('✅ [UserManagement] Create user response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'User created successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to create user');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Error creating user:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to create users');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to create user');
    }
  },

  // Edit user
  editUser: async (userToken: string, userData: EditUserData, profileImage?: File): Promise<UserResponse> => {
    try {
      console.log('📝 [UserManagement] Editing user...');
      console.log('👤 [UserManagement] User data:', userData);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!userData.user_id) {
        throw new Error('User ID is required for editing');
      }

      // Prepare form data for file upload support
      const formData = new FormData();

      // Add required fields
      formData.append('user_id', userData.user_id.toString());
      formData.append('username', userData.username); // Backend requires username
      formData.append('name', userData.name);
      formData.append('email', userData.email);
      formData.append('phone', userData.phone);
      formData.append('type', userData.type);
      // Backend expects status as string or number, but handles both
      formData.append('status', toFlagString(userData.status));
      // Backend expects kyc as 'true' string for verified, anything else for unverified
      formData.append('kyc', isOn(userData.kyc) ? 'true' : 'false');
      formData.append('user_limit', userData.user_limit || '');

      // Add optional fields
      if (userData.address) formData.append('address', userData.address);
      if (userData.about) formData.append('about', userData.about);
      if (userData.webhook) formData.append('webhook', userData.webhook);
      if (userData.reason) formData.append('reason', userData.reason);
      if (userData.pin) formData.append('pin', userData.pin);
      if (userData.ref) formData.append('ref', userData.ref);
      // Add email_verified flag for backend (used in line 600)
      formData.append('isVerified', userData.email_verified === 1 ? 'true' : 'false');

      // Payvessel (9PSB + PalmPay)
      if (userData.payvessel_active !== undefined) {
        formData.append('payvessel_active', userData.payvessel_active === 1 ? 'ACTIVE' : '');
      }
      if (userData.payvessel_9psb !== undefined) {
        formData.append('payvessel_9psb', String(userData.payvessel_9psb || ''));
      }
      if (userData.payvessel_palmpay !== undefined) {
        formData.append('payvessel_palmpay', String(userData.payvessel_palmpay || ''));
      }
      // VirjuPay (DOT MFB)
      if (userData.virjupay_dotmfb !== undefined) {
        formData.append('virjupay_dotmfb', String(userData.virjupay_dotmfb || ''));
      }
      // Handle profile image
      if (profileImage) {
        formData.append('profile_image', profileImage);
      }

      // Log form data for debugging (excluding sensitive fields)
      console.log('📤 [UserManagement] Sending edit request with:', {
        user_id: userData.user_id,
        username: userData.username,
        email: userData.email,
        status: userData.status,
        kyc: userData.kyc,
        type: userData.type,
        userToken: userToken ? '***provided***' : 'MISSING'
      });

      const response = await apiClient.post(`/system/admin/edit/edituser/adex/adex/secure/boss/asd/asd/changes/of/key/url/${userToken}/secure`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ [UserManagement] Edit user response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'User updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update user');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Error editing user:', error);
      console.error('❌ [UserManagement] Error response:', error.response?.data);
      console.error('❌ [UserManagement] Error status:', error.response?.status);

      if (error.response?.status === 403) {
        // Get the actual error message from backend if available
        const backendMessage = error.response?.data?.message;
        if (backendMessage) {
          throw new Error(backendMessage);
        }
        throw new Error('You do not have permission to edit users. Please ensure you are logged in as an ADMIN user.');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update user');
    }
  },

  // Credit user balance
  creditUser: async (userToken: string, username: string, amount: string, type: string): Promise<UserResponse> => {
    try {
      console.log('💰 [UserManagement] Crediting user...');
      console.log('💳 [UserManagement] Credit data:', { username, amount, type });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const response = await apiClient.post(`/credit/user/only/admin/secure/${userToken}/verified/by/adex`, {
        username,
        amount,
        type, // 'bal' or 'refbal'
      });

      console.log('✅ [UserManagement] Credit user response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'User credited successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to credit user');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Error crediting user:', error);
      
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to credit users');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Failed to credit user');
    }
  },

  // Upgrade/Downgrade user account
  upgradeUser: async (userToken: string, username: string, role: string): Promise<UserResponse> => {
    try {
      console.log('⬆️ [UserManagement] Upgrading/Downgrading user...');
      console.log('📈 [UserManagement] Role change data:', { username, role });

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!username) {
        throw new Error('Username is required');
      }

      if (!role) {
        throw new Error('Role is required');
      }

      const response = await apiClient.post(`/credit/upgradeuser/upgrade/${userToken}/adex/by/adex`, {
        user_username: username,
        role, // 'SMART', 'AGENT', 'API', 'SPECIAL', 'ADMIN'
      });

      console.log('✅ [UserManagement] Role change response:', response.data);

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'User role updated successfully',
        };
      } else {
        throw new Error(response.data.message || 'Failed to update user role');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Error updating user role:', error);

      if (error.response?.status === 403) {
        throw new Error('You do not have permission to change user roles');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to update user role');
    }
  },

  // Filter users (search functionality)
  filterUsers: async (userToken: string, filters: UserFilters): Promise<UsersResponse> => {
    try {
      console.log('🔍 [UserManagement] Filtering users...');
      console.log('📋 [UserManagement] Filter criteria:', filters);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      const requestData = {
        role: filters.role,
        status: filters.status,
        search: filters.search,
        adex: filters.perPage,
        page: filters.page,
      };
      
      console.log('📤 [UserManagement] Sending request to backend:', requestData);
      
      const response = await apiClient.post(`/filter/user/details/admin/by/adex/${userToken}/secure/react`, requestData);

      console.log('✅ [UserManagement] Filter users response:', response.data);

      // Handle Laravel pagination response structure (primary)
      if (response.data && response.data.all_users) {
        // Backend returns {all_users: {data: [...], total: X, last_page: Y, current_page: Z}}
        const paginatedData = response.data.all_users;
        
        return {
          all_users: {
            data: paginatedData.data || [],
            current_page: paginatedData.current_page || filters.page,
            last_page: paginatedData.last_page || 1,
            per_page: paginatedData.per_page || filters.perPage,
            total: paginatedData.total || 0,
          }
        };
      } else if (response.data && response.data.status === 'success' && response.data.user) {
        // Fallback for simple response structure
        const userData = response.data.user;
        
        return {
          all_users: {
            data: userData || [],
            current_page: filters.page,
            last_page: 1,
            per_page: filters.perPage,
            total: userData ? userData.length : 0,
          }
        };
      } else {
        throw new Error('Failed to filter users - invalid response structure');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Error filtering users:', error);
      throw new Error(error.response?.data?.message || 'Failed to filter users');
    }
  },

  // Delete user
  deleteUser: async (userToken: string, username: string): Promise<UserResponse> => {
    try {
      console.log('🗑️ [UserManagement] Deleting user:', username);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!username) {
        throw new Error('Username is required');
      }

      const response = await apiClient.post(`/delete/single/adex/user/hacker/${userToken}/system`, {
        username: username
      });

      console.log('✅ [UserManagement] Delete user response:', response.data);

      if (response.data && (response.data.status === 'success' || response.data.message)) {
        return {
          status: response.data.status || 'success',
          message: response.data.message || 'User deleted successfully'
        };
      } else {
        throw new Error('Failed to delete user');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Delete user error:', error);

      if (error.response?.status === 403) {
        throw new Error('You do not have permission to delete users');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to delete user');
    }
  },

  // Bulk delete users
  bulkDeleteUsers: async (userToken: string, usernames: string[]): Promise<UserResponse> => {
    try {
      console.log('🗑️ [UserManagement] Bulk deleting users:', usernames);

      if (!userToken) {
        throw new Error('User authentication required');
      }

      if (!usernames || usernames.length === 0) {
        throw new Error('At least one username is required');
      }

      const response = await apiClient.post(`/delete/user/adex/user/hacker/${userToken}/system`, {
        username: usernames
      });

      console.log('✅ [UserManagement] Bulk delete users response:', response.data);

      if (response.data && (response.data.status === 'success' || response.data.message)) {
        return {
          status: response.data.status || 'success',
          message: response.data.message || `Successfully deleted ${usernames.length} users`
        };
      } else {
        throw new Error('Failed to delete users');
      }
    } catch (error: any) {
      console.error('❌ [UserManagement] Bulk delete users error:', error);

      if (error.response?.status === 403) {
        throw new Error('You do not have permission to delete users');
      }

      throw new Error(error.response?.data?.message || error.message || 'Failed to delete users');
    }
  },

  // One click: creates Payvessel + VirjuPay accounts. Returns per-provider results
  // (including "needs KYC" / "not configured") instead of throwing on a partial result.
  adminCreateUserAccounts: async (adminToken: string, username: string): Promise<CreateAccountsResponse> => {
    try {
      if (!adminToken) throw new Error('Admin authentication required');

      const response = await apiClient.post(
        `/system/admin/create/virtual/accounts/for/user/${adminToken}/secure`,
        { username }
      );

      if (response.data?.results) {
        return response.data as CreateAccountsResponse;
      }

      throw new Error(response.data?.message || 'Failed to create virtual accounts');
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to perform this action');
      }
      throw new Error(error.response?.data?.message || error.message || 'Failed to create virtual accounts');
    }
  },

  // KYC the user already has on file (masked)
  getUserKyc: async (adminToken: string, username: string): Promise<UserKycInfo> => {
    try {
      if (!adminToken) throw new Error('Admin authentication required');

      const response = await apiClient.get(`/manage/userkyc/${adminToken}/adex/secure`, {
        params: { username },
      });

      if (response.data?.status === 'success' && response.data.data) {
        return response.data.data as UserKycInfo;
      }

      throw new Error(response.data?.message || 'Failed to load KYC');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to load KYC');
    }
  },

  // Save BVN and/or NIN for a user. A blank value keeps whatever is already on file.
  saveUserKyc: async (
    adminToken: string,
    username: string,
    kyc: { bvn?: string; nin?: string }
  ): Promise<UserResponse> => {
    try {
      if (!adminToken) throw new Error('Admin authentication required');

      const response = await apiClient.post(`/manage/userkyc/${adminToken}/adex/secure`, {
        username,
        bvn: kyc.bvn || undefined,
        nin: kyc.nin || undefined,
        kyc_status: 1,
      });

      if (response.data?.status === 'success') {
        return { status: 'success', message: response.data.message || 'KYC saved' };
      }

      throw new Error(response.data?.message || 'Failed to save KYC');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to save KYC');
    }
  },

  // User account status helpers (handles string or number from API)
  getStatusLabel: (status: FlagValue): string => {
    const code = toFlagString(status);
    switch (code) {
      case '0':
        return 'Unverified';
      case '1':
        return 'Active';
      case '2':
        return 'Banned';
      case '3':
        return 'Deactivated';
      default:
        return 'Unknown';
    }
  },

  getStatusColor: (status: FlagValue): 'warning' | 'success' | 'error' | 'default' => {
    const code = toFlagString(status);
    switch (code) {
      case '0':
        return 'warning';
      case '1':
        return 'success';
      case '2':
        return 'error';
      case '3':
        return 'default';
      default:
        return 'default';
    }
  },

  getKycLabel: (kyc: FlagValue): string => (isOn(kyc) ? 'Verified' : 'Unverified'),

  getKycColor: (kyc: FlagValue): 'success' | 'warning' => (isOn(kyc) ? 'success' : 'warning'),
};
