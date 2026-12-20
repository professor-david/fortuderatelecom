import * as Yup from 'yup';
// form
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
// @mui
import { Stack, Card } from '@mui/material';
import { LoadingButton } from '@mui/lab';
// components
import Iconify from '../../../../components/iconify';
import { useSnackbar } from '../../../../components/snackbar';
import FormProvider, { RHFTextField } from '../../../../components/hook-form';
// services
import userAccountApi from '../../../../services/user/userAccount';

// ----------------------------------------------------------------------

interface IUserAccountChangePassword {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

type FormValuesProps = IUserAccountChangePassword;

export default function AccountChangePassword() {
  const { enqueueSnackbar } = useSnackbar();

  const ChangePassWordSchema = Yup.object().shape({
    oldPassword: Yup.string().required('Old Password is required'),
    newPassword: Yup.string()
      .min(8, 'Password must be at least 8 characters')
      .required('New Password is required'),
    confirmNewPassword: Yup.string().oneOf([Yup.ref('newPassword'), null], 'Passwords must match'),
  });

  const defaultValues = {
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  };

  const methods = useForm({
    resolver: yupResolver(ChangePassWordSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      console.log('🔐 [AccountChangePassword] Submitting password change...');

      // Get user token from localStorage
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        enqueueSnackbar('Authentication required. Please login again.', { variant: 'error' });
        return;
      }

      // Validate password data
      const validation = userAccountApi.validatePasswordData(data);
      if (!validation.isValid) {
        enqueueSnackbar(validation.errors[0], { variant: 'error' });
        return;
      }

      // Call API to change password
      const response = await userAccountApi.changePassword(userToken, data);

      if (response.status === 'success') {
        reset();
        enqueueSnackbar('Password changed successfully!', { variant: 'success' });
        console.log('✅ [AccountChangePassword] Password changed successfully');
      } else {
        enqueueSnackbar(response.message || 'Failed to change password', { variant: 'error' });
      }
    } catch (error: any) {
      console.error('❌ [AccountChangePassword] Password change failed:', error);
      const errorMessage = userAccountApi.formatErrorMessage(error);
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <Stack spacing={3} alignItems="flex-end" sx={{ p: 3 }}>
          <RHFTextField name="oldPassword" type="password" label="Old Password" />

          <RHFTextField
            name="newPassword"
            type="password"
            label="New Password"
            helperText={
              <Stack component="span" direction="row" alignItems="center">
                <Iconify icon="eva:info-fill" width={16} sx={{ mr: 0.5 }} /> Password must be
                minimum 8+
              </Stack>
            }
          />

          <RHFTextField name="confirmNewPassword" type="password" label="Confirm New Password" />

          <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
            Save Changes
          </LoadingButton>
        </Stack>
      </Card>
    </FormProvider>
  );
}
