// react-helmet-async
import { Helmet } from 'react-helmet-async';
// react-router-dom
import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
// @mui
import { Typography, Box, Alert } from '@mui/material';
// layouts
import CompactLayout from '../../../../../layouts/compact';
// components
import LoadingScreen from '../../../../../components/loading-screen';
// sections
import AuthResetPasswordVerifyForm from '../../../../../sections/auth/AuthResetPasswordVerifyForm';
// assets
import { PasswordIcon } from '../../../../../assets/icons';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// ----------------------------------------------------------------------

export default function ResetPasswordPage() {
  const { general } = useSettings();
  const { otp: otpParam } = useParams<{ otp: string }>();
  const [otp, setOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (otpParam) {
      setOtp(otpParam);
      setLoading(false);
    } else {
      setError('Invalid or expired reset link');
      setLoading(false);
    }
  }, [otpParam]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !otp) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Reset Password` : 'Reset Password'}
          </title>
        </Helmet>

        <PasswordIcon sx={{ mb: 5, height: 96 }} />

        <Typography variant="h3" paragraph>
          Invalid Reset Link
        </Typography>

        <Box sx={{ mb: 5 }}>
          <Alert severity="error">
            {error || 'The reset link is invalid or has expired. Please request a new password reset.'}
          </Alert>
        </Box>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Reset Password` : 'Reset Password'}
        </title>
      </Helmet>

      <PasswordIcon sx={{ mb: 5, height: 96 }} />

      <Typography variant="h3" paragraph>
        Reset Your Password
      </Typography>

      <Typography sx={{ color: 'text.secondary', mb: 5 }}>
        Please enter your new password below.
      </Typography>

      <AuthResetPasswordVerifyForm otp={otp} />
    </>
  );
}

// Dynamic routing handled client-side for static export compatibility
