import { useState, useEffect } from 'react';
import * as Yup from 'yup';
// form
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// @mui
import {
  Stack,
  Card,
  Alert,
  Typography,
  InputAdornment,
  IconButton,
  Box,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
// hooks
import { useSnackbar } from '../../../../components/snackbar';
// auth
import { useAuthContext } from '../../../../auth/useAuthContext';
// components
import Iconify from '../../../../components/iconify';
import LoadingScreen from '../../../../components/loading-screen';
import FormProvider, { RHFTextField } from '../../../../components/hook-form';
// services
import userAccountApi, { PinChangeRequest, CreatePinRequest } from '../../../../services/user/userAccount';

// ----------------------------------------------------------------------

type FormValuesProps = {
  password: string;
  newpin: string;
  confirmpin: string;
};

type CreatePinFormProps = {
  newpin: string;
  confirmpin: string;
};

export default function AccountChangePin() {
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuthContext();

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [hasExistingPin, setHasExistingPin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Check if user has existing PIN
  useEffect(() => {
    // You can add logic here to check if user has existing PIN
    // For now, we'll assume they do. You can modify this based on user data
    setHasExistingPin(Boolean(user?.pin));
  }, [user]);

  const ChangePinSchema = Yup.object().shape({
    password: hasExistingPin 
      ? Yup.string()
          .required('Password is required')
          .min(6, 'Password must be at least 6 characters')
      : Yup.string().notRequired(),
    newpin: Yup.string()
      .required('New PIN is required')
      .matches(/^\d{4}$/, 'PIN must be exactly 4 digits'),
    confirmpin: Yup.string()
      .required('Please confirm your PIN')
      .oneOf([Yup.ref('newpin'), null], 'PINs must match'),
  });

  const CreatePinSchema = Yup.object().shape({
    newpin: Yup.string()
      .required('PIN is required')
      .matches(/^\d{4}$/, 'PIN must be exactly 4 digits'),
    confirmpin: Yup.string()
      .required('Please confirm your PIN')
      .oneOf([Yup.ref('newpin'), null], 'PINs must match'),
  });

  const defaultValues = {
    password: '',
    newpin: '',
    confirmpin: '',
  };

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(hasExistingPin ? ChangePinSchema : CreatePinSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      setLoading(true);
      console.log('🔐 [AccountChangePin] Submitting PIN change/creation...');
      
      // Get user token from localStorage
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        enqueueSnackbar('Authentication required. Please login again.', { variant: 'error' });
        return;
      }

      if (hasExistingPin) {
        // Change existing PIN
        const pinData: PinChangeRequest = {
          password: data.password,
          newpin: data.newpin,
          confirmpin: data.confirmpin,
        };

        // Validate PIN data
        const validation = userAccountApi.validatePinData(pinData);
        if (!validation.isValid) {
          enqueueSnackbar(validation.errors[0], { variant: 'error' });
          return;
        }

        // Call API to change PIN
        const response = await userAccountApi.changeTransactionPin(userToken, pinData);
        
        if (response.status === 'success') {
          reset();
          enqueueSnackbar('Transaction PIN changed successfully!', { variant: 'success' });
          console.log('✅ [AccountChangePin] PIN changed successfully');
        } else {
          enqueueSnackbar(response.message || 'Failed to change PIN', { variant: 'error' });
        }
      } else {
        // Create new PIN
        const createPinData: CreatePinRequest = {
          newpin: data.newpin,
          confirmpin: data.confirmpin,
        };

        // Validate create PIN data
        const validation = userAccountApi.validateCreatePinData(createPinData);
        if (!validation.isValid) {
          enqueueSnackbar(validation.errors[0], { variant: 'error' });
          return;
        }

        // Call API to create PIN
        const response = await userAccountApi.createTransactionPin(userToken, createPinData);
        
        if (response.status === 'success') {
          reset();
          setHasExistingPin(true); // User now has a PIN
          enqueueSnackbar('Transaction PIN created successfully!', { variant: 'success' });
          console.log('✅ [AccountChangePin] PIN created successfully');
        } else {
          enqueueSnackbar(response.message || 'Failed to create PIN', { variant: 'error' });
        }
      }
    } catch (error: any) {
      console.error('❌ [AccountChangePin] PIN operation failed:', error);
      const errorMessage = userAccountApi.formatErrorMessage(error);
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Card sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          {hasExistingPin ? 'Change Transaction PIN' : 'Create Transaction PIN'}
        </Typography>

        <Alert severity="info" sx={{ mb: 3 }}>
          {hasExistingPin 
            ? 'Your transaction PIN is used to authorize payments and transfers. Keep it secure and don\'t share it with anyone.'
            : 'Create a 4-digit transaction PIN to secure your payments and transfers.'
          }
        </Alert>

        <Stack spacing={3} alignItems="flex-end">
          {hasExistingPin && (
            <RHFTextField
              name="password"
              label="Current Password"
              type={showPassword ? 'text' : 'password'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      <Iconify icon={showPassword ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}

          <RHFTextField
            name="newpin"
            label={hasExistingPin ? 'New PIN' : 'PIN'}
            type={showNewPin ? 'text' : 'password'}
            inputProps={{ maxLength: 4 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowNewPin(!showNewPin)} edge="end">
                    <Iconify icon={showNewPin ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            helperText={
              <Stack component="span" direction="row" alignItems="center">
                <Iconify icon="eva:info-fill" width={16} sx={{ mr: 0.5 }} /> 
                PIN must be exactly 4 digits
              </Stack>
            }
          />

          <RHFTextField
            name="confirmpin"
            label={hasExistingPin ? 'Confirm New PIN' : 'Confirm PIN'}
            type={showConfirmPin ? 'text' : 'password'}
            inputProps={{ maxLength: 4 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowConfirmPin(!showConfirmPin)} edge="end">
                    <Iconify icon={showConfirmPin ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <LoadingButton
            type="submit"
            variant="contained"
            loading={isSubmitting || loading}
            sx={{ ml: 'auto' }}
          >
            {hasExistingPin ? 'Change PIN' : 'Create PIN'}
          </LoadingButton>
        </Stack>
      </Card>
    </FormProvider>
  );
}
