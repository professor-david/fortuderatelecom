// react
import { Link as RouterLink } from 'react-router-dom';
// @mui
import { Stack, Typography, Link, Box } from '@mui/material';
// layouts
import LoginLayout from '../../layouts/login';
// hooks
import useSettings from '../../hooks/useSettings';
// routes
import { PATH_AUTH } from '../../routes/paths';
//
import AuthLoginForm from './AuthLoginForm';

// ----------------------------------------------------------------------

export default function Login() {
  const { general } = useSettings();

  return (
    <LoginLayout>
      <Box sx={{ mb: 3, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          {`Sign In to ${general?.app_name || 'fortuderatelecom'}`}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Log into your account to continue with the experience.
        </Typography>
      </Box>

      <AuthLoginForm />

      <Stack direction="row" spacing={0.5} justifyContent="center" sx={{ mt: 3 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Don&apos;t have an account?
        </Typography>
        <Link
          component={RouterLink}
          to={PATH_AUTH.register}
          variant="subtitle2"
          sx={{ color: 'primary.main', fontWeight: 700 }}
        >
          Sign Up
        </Link>
      </Stack>
    </LoginLayout>
  );
}
