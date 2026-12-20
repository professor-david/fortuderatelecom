// react
import { Link as RouterLink } from 'react-router-dom';
// @mui
import { Stack, Typography, Link, Box } from '@mui/material';
// hooks
import useSettings from '../../hooks/useSettings';
// layouts
import LoginLayout from '../../layouts/login';
// routes
import { PATH_AUTH, PATH_PAGE } from '../../routes/paths';
//
import AuthRegisterForm from './AuthRegisterForm';

// ----------------------------------------------------------------------

export default function Register() {
  const { general } = useSettings();

  return (
    <LoginLayout title="Get Started" wide>
      <Box sx={{ mb: 2, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 0.5 }}>
          Create Account
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {general?.app_name
            ? `Get started with your free ${general.app_name} account today`
            : 'Get started with your free account today'}
        </Typography>
      </Box>

      <AuthRegisterForm />

      <Typography
        component="div"
        sx={{ color: 'text.secondary', mt: 2, typography: 'caption', textAlign: 'center', lineHeight: 1.6 }}
      >
        {'By registering, I agree to '}
        <Link
          component={RouterLink}
          to={PATH_PAGE.termsConditions}
          underline="always"
          color="text.primary"
          sx={{ fontWeight: 600 }}
        >
          Terms of Service
        </Link>
        {' and '}
        <Link
          component={RouterLink}
          to={PATH_PAGE.privacyPolicy}
          underline="always"
          color="text.primary"
          sx={{ fontWeight: 600 }}
        >
          Privacy Policy
        </Link>
        .
      </Typography>

      <Stack direction="row" spacing={0.5} justifyContent="center" sx={{ mt: 1.25 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Already have an account?
        </Typography>
        <Link
          component={RouterLink}
          to={PATH_AUTH.login}
          variant="subtitle2"
          sx={{ color: 'primary.main', fontWeight: 700 }}
        >
          Sign In
        </Link>
      </Stack>
    </LoginLayout>
  );
}
