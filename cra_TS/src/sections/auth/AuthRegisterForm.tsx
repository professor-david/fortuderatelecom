import { useState } from 'react';
import { useParams } from 'react-router-dom';
import * as Yup from 'yup';
// form
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// @mui
import { Stack, IconButton, InputAdornment, Alert } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { alpha } from '@mui/material/styles';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// components
import Iconify from '../../components/iconify';
import FormProvider, { RHFTextField } from '../../components/hook-form';
// utils
import { useSnackbar } from '../../components/snackbar';

// ----------------------------------------------------------------------

type FormValuesProps = {
  name: string;
  email: string;
  password: string;
  username: string;
  phone: string;
  pin: string;
  ref?: string;
  afterSubmit?: string;
};

export default function AuthRegisterForm() {
  const { register } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { code: referralFromPath } = useParams<{ code?: string }>();
  const initialRef = decodeURIComponent((referralFromPath || '').trim());

  const [showPassword, setShowPassword] = useState(false);

  const RegisterSchema = Yup.object().shape({
    name: Yup.string()
      .required('Full Name is Required')
      .min(8, 'Invalid Full Name')
      .max(199, 'Invalid Full Name'),
    username: Yup.string()
      .required('Username Required')
      .max(12, 'Username Maximum Length is 12')
      .matches(/^[a-zA-Z0-9]+$/, 'Username can only contain letters and numbers'),
    email: Yup.string()
      .required('E-mail is Required')
      .email('Email must be a valid email address')
      .max(255, 'Email too long'),
    phone: Yup.string()
      .required('Phone Number Required')
      .matches(/^0[0-9]{10}$/, 'Phone Number Must be 11 digits starting with 0')
      .length(11, 'Phone Number Must be 11 digits'),
    password: Yup.string()
      .required('Password Required')
      .min(8, 'Password Not Strong Enough'),

    pin: Yup.string()
      .required('Transaction Pin Required')
      .matches(/^[0-9]{4}$/, 'Transaction Pin Must Be 4 Digits')
      .length(4, 'Transaction Pin Digits Must Be 4'),
    ref: Yup.string()
      .optional()
      .max(12, 'Invalid referral username'),
  });

  const defaultValues = {
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    pin: '',
    ref: initialRef,
  };

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(RegisterSchema),
    defaultValues,
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      console.log('📝 [RegisterForm] Starting registration with data:', {
        ...data,
        password: '[HIDDEN]',
        pin: '[HIDDEN]'
      });

      if (register) {
        await register(
          data.name,
          data.email,
          data.password,
          data.username,
          data.phone,
          data.pin,
          data.ref
        );

        enqueueSnackbar('Account created successfully! Welcome to the platform.', {
          variant: 'success'
        });
      }
    } catch (error: any) {
      console.error('❌ [RegisterForm] Registration error:', error);

      let errorMessage = 'Registration failed. Please try again.';

      // Handle different error response formats
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      // Handle specific validation errors
      if (error?.response?.status === 422 && error?.response?.data?.errors) {
        const validationErrors = error.response.data.errors;
        const firstError = Object.values(validationErrors)[0];
        if (Array.isArray(firstError) && firstError.length > 0) {
          errorMessage = firstError[0];
        }
      }

      setError('afterSubmit', {
        message: errorMessage,
      });

      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={1.75}>
        {!!errors.afterSubmit && <Alert severity="error">{errors.afterSubmit.message}</Alert>}

        <RHFTextField name="name" label="Full Name" placeholder="Enter your full name" />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.75}>
          <RHFTextField name="username" label="Username" placeholder="Username" />
          <RHFTextField
            name="email"
            label="Email address"
            type="email"
            placeholder="Enter your email"
          />
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.75}>
          <RHFTextField name="phone" label="Phone Number" placeholder="Phone Number" />
          <RHFTextField
            name="pin"
            label="Transaction Pin"
            type="password"
            placeholder="Transaction Pin"
            inputProps={{ maxLength: 4 }}
          />
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.75}>
          <RHFTextField
            name="ref"
            label="Referral Username (Optional)"
            placeholder="Referral Username (Optional)"
          />
          <RHFTextField
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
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
        </Stack>

        <LoadingButton
          fullWidth
          color="primary"
          size="large"
          type="submit"
          variant="contained"
          loading={isSubmitting || isSubmitSuccessful}
          sx={{
            mt: 0.5,
            py: 1.25,
            borderRadius: 2,
            fontWeight: 700,
            color: '#fff',
            background: (theme) =>
              `linear-gradient(135deg, ${theme.palette.primary.darker} 0%, ${theme.palette.primary.main} 55%, ${theme.palette.primary.light} 100%)`,
            boxShadow: (theme) => `0 10px 24px ${alpha(theme.palette.primary.main, 0.35)}`,
            '&:hover': {
              color: '#fff',
              background: (theme) =>
                `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
              boxShadow: (theme) => `0 10px 24px ${alpha(theme.palette.secondary.main, 0.4)}`,
            },
          }}
        >
          Register
        </LoadingButton>
      </Stack>
    </FormProvider>
  );
}
