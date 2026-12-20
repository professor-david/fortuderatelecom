import { apiClient } from '../api-config';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export interface OtherLock {
  // Payment Methods (visible)
  payvessel: boolean;
  payvessel_9psb: boolean;
  payvessel_palmpay: boolean;
  virjupay: boolean;
  bank_transfer: boolean;

  // System Features (visible)
  referral: boolean;
  is_verify_email: boolean;
  is_feature: boolean;
  allow_pin: boolean;
  allow_limit: boolean;

  // Services (visible)
  bulksms: boolean;
  bill: boolean;
  stock: boolean;
}

export interface OtherLockResponse {
  status: string;
  message?: string;
  locks?: OtherLock;
}

const toBackendFlag = (value: boolean) => (value ? '1' : '0');

// ----------------------------------------------------------------------

export const otherLockService = {
  getOtherLock: async (): Promise<OtherLockResponse> => {
    try {
      const response = await apiClient.get(`website/app/setting`);

      if (response.data && response.data.setting) {
        const setting = response.data.setting;

        const locks: OtherLock = {
          payvessel: isOn(setting.payvessel),
          payvessel_9psb: isOn(setting.payvessel_9psb ?? 1),
          payvessel_palmpay: isOn(setting.payvessel_palmpay ?? 1),
          virjupay: isOn(setting.virjupay),
          bank_transfer: isOn(setting.bank_transfer),

          referral: isOn(setting.referral),
          is_verify_email: isOn(setting.is_verify_email),
          is_feature: isOn(setting.is_feature),
          allow_pin: isOn(setting.allow_pin),
          allow_limit: isOn(setting.allow_limit),

          bulksms: isOn(setting.bulksms),
          bill: isOn(setting.bill),
          stock: isOn(setting.stock),
        };

        return {
          status: 'success',
          locks,
        };
      }

      throw new Error('Failed to fetch other locks');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch other locks');
    }
  },

  updateOtherLock: async (userToken: string, locks: OtherLock): Promise<OtherLockResponse> => {
    try {
      if (!userToken) {
        throw new Error('User authentication required');
      }

      const backendLocks = {
        payvessel: toBackendFlag(locks.payvessel),
        payvessel_9psb: toBackendFlag(locks.payvessel_9psb),
        payvessel_palmpay: toBackendFlag(locks.payvessel_palmpay),
        virjupay: toBackendFlag(locks.virjupay),
        bank_transfer: toBackendFlag(locks.bank_transfer),

        referral: toBackendFlag(locks.referral),
        is_verify_email: toBackendFlag(locks.is_verify_email),
        is_feature: toBackendFlag(locks.is_feature),
        allow_pin: toBackendFlag(locks.allow_pin),
        allow_limit: toBackendFlag(locks.allow_limit),

        bulksms: toBackendFlag(locks.bulksms),
        bill: toBackendFlag(locks.bill),
        stock: toBackendFlag(locks.stock),
      };

      const response = await apiClient.post(
        `edit/other/lock/account/${userToken}/adex/secure`,
        backendLocks
      );

      if (response.data.status === 'success') {
        return {
          status: 'success',
          message: response.data.message || 'Other locks updated successfully',
        };
      }

      throw new Error(response.data.message || 'Failed to update other locks');
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error(
          error.response.data.message || 'You do not have permission to update other locks'
        );
      }

      throw new Error(
        error.response?.data?.message || error.message || 'Failed to update other locks'
      );
    }
  },
};
