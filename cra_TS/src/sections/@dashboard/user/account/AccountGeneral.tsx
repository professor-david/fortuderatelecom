import * as Yup from 'yup';
import { useCallback, useEffect } from 'react';
// form
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// @mui
import { Box, Grid, Card, Stack, Typography, Chip } from '@mui/material';
import { LoadingButton } from '@mui/lab';
// auth
import { useAuthContext } from '../../../../auth/useAuthContext';
// utils
import { fData } from '../../../../utils/formatNumber';
// services
import userAccountApi from '../../../../services/user/userAccount';
// components
import { CustomFile } from '../../../../components/upload';
import LoadingScreen from '../../../../components/loading-screen';
import { useSnackbar } from '../../../../components/snackbar';
import FormProvider, {
  RHFSwitch,
  RHFTextField,
  RHFUploadAvatar,
} from '../../../../components/hook-form';

// ----------------------------------------------------------------------

type FormValuesProps = {
  displayName: string;
  email: string;
  photoURL: CustomFile | string | null;
  phoneNumber: string | null;
  username: string;
  role: string;
  address: string | null;
  about: string | null;
  webhook: string | null;
};

export default function AccountGeneral() {
  const { enqueueSnackbar } = useSnackbar();

  const { user, refreshUser } = useAuthContext();

  const UpdateUserSchema = Yup.object().shape({
    displayName: Yup.string().required('Name is required'),
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    photoURL: Yup.mixed().nullable(true),
    phoneNumber: Yup.string().required('Phone number is required'),
    username: Yup.string().required('Username is required'),
    role: Yup.string().required('Role is required'),
    address: Yup.string().nullable(),
    about: Yup.string().nullable(),
    webhook: Yup.string().nullable().url('Please enter a valid URL'),
  });

  const defaultValues = {
    displayName: user?.displayName || user?.name || '',
    email: user?.email || '',
    photoURL: user?.photoURL || user?.profile_image || null,
    phoneNumber: user?.phone || '',
    username: user?.username || '',
    role: user?.type || 'User',
    address: user?.address || '',
    about: user?.about || '',
    webhook: user?.webhook || '',

  };

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(UpdateUserSchema),
    defaultValues,
  });

  const {
    setValue,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = methods;

  // Update form when user data changes (e.g., after profile image upload)
  useEffect(() => {
    if (user) {
      const updatedValues = {
        displayName: user?.displayName || user?.name || '',
        email: user?.email || '',
        photoURL: user?.photoURL || user?.profile_image || null,
        phoneNumber: user?.phone || '',
        username: user?.username || '',
        role: user?.type || 'User',
        address: user?.address || '',
        about: user?.about || '',
        webhook: user?.webhook || '',
      };



      reset(updatedValues);
    }
  }, [user, reset]);

  const onSubmit = async (data: FormValuesProps) => {
    try {


      // Get user token from localStorage
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        enqueueSnackbar('Authentication required. Please login again.', { variant: 'error' });
        return;
      }

      // Prepare profile data for API
      const profileData = {
        address: data.address || '',
        about: data.about || '',
        webhook: data.webhook || '',
        profile_image: data.photoURL instanceof File ? data.photoURL : data.photoURL || ''
      };

      // Validate data
      const validation = userAccountApi.validateProfileData(profileData);
      if (!validation.isValid) {
        enqueueSnackbar(validation.errors[0], { variant: 'error' });
        return;
      }

      // Call API to update profile
      const response = await userAccountApi.updateProfile(userToken, profileData);

      if (response.status === 'success') {
        enqueueSnackbar('Profile updated successfully!', { variant: 'success' });

        // Refresh user data in auth context to show updated profile image everywhere
        try {
          const refreshSuccess = await refreshUser();
          if (refreshSuccess) {

          }
        } catch (refreshError) {

          // Don't show error to user since the profile update was successful
        }
      } else {
        enqueueSnackbar(response.message || 'Failed to update profile', { variant: 'error' });
      }
    } catch (error: any) {

      const errorMessage = userAccountApi.formatErrorMessage(error);
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  };

  const handleDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];

      const newFile = Object.assign(file, {
        preview: URL.createObjectURL(file),
      });

      if (file) {
        setValue('photoURL', newFile, { shouldValidate: true });
      }
    },
    [setValue]
  );

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ py: 10, px: 3, textAlign: 'center', position: 'relative' }}>
            {/* User Role Badge - Top Right Corner */}
            {user?.type && (
              <Box sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                zIndex: 1
              }}>
                <Chip
                  label={user.type}
                  color={
                    user.type === 'ADMIN' ? 'error' :
                    user.type === 'AGENT' ? 'warning' :
                    user.type === 'SMART' ? 'success' :
                    user.type === 'SPECIAL' ? 'secondary' :
                    'primary'
                  }
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    '& .MuiChip-label': {
                      px: 1.5
                    }
                  }}
                />
              </Box>
            )}

            <RHFUploadAvatar
              name="photoURL"
              maxSize={3145728}
              onDrop={handleDrop}
              helperText={
                <Typography
                  variant="caption"
                  sx={{
                    mt: 2,
                    mx: 'auto',
                    display: 'block',
                    textAlign: 'center',
                    color: 'text.secondary',
                  }}
                >
                  Allowed *.jpeg, *.jpg, *.png, *.gif
                  <br /> max size of {fData(3145728)}
                  <br />
                  <small style={{ fontSize: '10px', opacity: 0.7 }}>
                    Current: {user?.profile_image ? 'Has image' : 'No image'}
                  </small>
                </Typography>
              }
            />

            {/* User Role Information */}
            <Box sx={{ mt: 5, textAlign: 'center' }}>
              <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary' }}>
                Account Type
              </Typography>
              <Chip
                label={user?.type || 'User'}
                color={
                  user?.type === 'ADMIN' ? 'error' :
                  user?.type === 'AGENT' ? 'warning' :
                  user?.type === 'SMART' ? 'success' :
                  'primary'
                }
                size="medium"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  px: 2,
                  py: 1
                }}
              />
              
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3 }}>
            {/* Account Information Section */}
            <Typography variant="h6" sx={{ mb: 3, color: 'text.primary' }}>
              Account Information
            </Typography>

            <Box
              rowGap={3}
              columnGap={2}
              display="grid"
              gridTemplateColumns={{
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
              }}
              sx={{ mb: 4 }}
            >
              <RHFTextField name="displayName" label="Name" disabled />

              <RHFTextField name="email" label="Email Address" disabled />

              <RHFTextField name="username" label="Username" disabled />

        
              <RHFTextField name="role" label="Role" disabled />
           

              <RHFTextField name="phoneNumber" label="Phone Number" disabled />
            </Box>

            {/* Additional Information Section */}
            <Typography variant="h6" sx={{ mb: 3, color: 'text.primary' }}>
              Additional Information
            </Typography>

            <Box
              rowGap={3}
              columnGap={2}
              display="grid"
              gridTemplateColumns={{
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
              }}
            >
              <RHFTextField name="address" label="Address" />

              <RHFTextField name="webhook" label="Webhook URL" placeholder="https://example.com/webhook" />
            </Box>

            <Stack spacing={3} alignItems="flex-end" sx={{ mt: 3 }}>
              <RHFTextField name="about" multiline rows={4} label="About" />

              <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
                Save Changes
              </LoadingButton>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </FormProvider>
  );
}
