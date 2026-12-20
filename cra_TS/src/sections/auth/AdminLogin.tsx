// react-router-dom
import { Link as RouterLink } from 'react-router-dom';
// @mui
import { Alert, Tooltip, Stack, Typography, Link, Box } from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// layouts
import LoginLayout from '../../layouts/login';

// hooks
import useSettings from '../../hooks/useSettings';

// routes
import { PATH_AUTH } from '../../routes/paths';
//
import AuthLoginForm from './AuthLoginForm';

// ----------------------------------------------------------------------

export default function AdminLogin() {
  const { method } = useAuthContext();
  const { general } = useSettings();

  return (
    <LoginLayout>
      <Stack spacing={2} sx={{ mb: 5, position: 'relative' }}>
        <Typography variant="h4">
          {general?.app_name ? `Admin Login - ${general.app_name}` : 'Admin Login'}
        </Typography>

        <Stack direction="row" spacing={0.5}>
          <Typography variant="body2">Admin access required</Typography>
        </Stack>

        <Alert severity="info" sx={{ mt: 2 }}>
          Your session has expired. Please login with your admin credentials to continue accessing the admin panel.
        </Alert>
      </Stack>

      <AuthLoginForm />
    </LoginLayout>
  );
}
