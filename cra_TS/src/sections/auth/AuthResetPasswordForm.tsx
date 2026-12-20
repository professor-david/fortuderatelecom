import * as Yup from 'yup';
import { useState } from 'react';
// react
import { useNavigate } from 'react-router-dom';
// form
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
// @mui
import { LoadingButton } from '@mui/lab';
import { Alert, Box } from '@mui/material';
// routes
import { PATH_AUTH } from '../../routes/paths';
// components
import FormProvider, { RHFTextField } from '../../components/hook-form';
// services
import { passwordResetService } from '../../services/auth/passwordReset';

// ----------------------------------------------------------------------

type FormValuesProps = {
  email: string;
};

export default function AuthResetPasswordForm() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const ResetPasswordSchema = Yup.object().shape({
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
  });

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(ResetPasswordSchema),
    defaultValues: { email: '' },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      setError('');
      setSuccess('');

      console.log('🔄 [ResetPassword] Submitting reset request for:', data.email);

      const result = await passwordResetService.sendResetEmail(data.email);

      if (result.success) {
        console.log('✅ [ResetPassword] Reset email sent successfully');
        setSuccess('Password reset link has been sent to your email. Please check your email and click the link to reset your password.');
        sessionStorage.setItem('email-recovery', data.email);

        // Don't redirect - let user check their email for the reset link
      } else {
        console.log('❌ [ResetPassword] Reset email failed:', result.message);
        setError(result.message);
      }
    } catch (error: any) {
      console.error('❌ [ResetPassword] Unexpected error:', error);
      setError('An unexpected error occurred. Please try again.');
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <RHFTextField name="email" label="Email address" />

      {/* Error Message */}
      {error && (
        <Box sx={{ mt: 2 }}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      {/* Success Message */}
      {success && (
        <Box sx={{ mt: 2 }}>
          <Alert severity="success">{success}</Alert>
        </Box>
      )}

      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        sx={{ mt: 3 }}
      >
        Send Request
      </LoadingButton>
    </FormProvider>
  );
}
