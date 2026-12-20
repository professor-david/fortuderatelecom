import { useState } from 'react';
// react
import { Helmet } from 'react-helmet-async';
// @mui
import {
  Box,
  Card,
  Container,
  Typography,
  CardHeader,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  Button,
  Stack,
  Divider
} from '@mui/material';
// react-icons
import { HiOutlineShieldExclamation, HiOutlineArrowLeft } from 'react-icons/hi2';
// layouts
import DashboardLayout from '../../layouts/dashboard';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// components
import { useSettingsContext } from '../../components/settings';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
// auth
import RoleBasedGuard from '../../auth/RoleBasedGuard';
import { useAuthContext } from '../../auth/useAuthContext';
// hooks
import { useSettings } from '../../hooks/useSettings';
// ----------------------------------------------------------------------

// Layout will be handled by routing

// ----------------------------------------------------------------------

// Icon wrapper component
const IconWrapper = ({ icon: Icon, size = 24, color }: { icon: any; size?: number; color?: string }) => (
  <Icon size={size} color={color} />
);

export default function PermissionDeniedPage() {
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { user } = useAuthContext();
  const [role, setRole] = useState('admin');

  const handleChangeRole = (event: React.MouseEvent<HTMLElement>, newRole: string | null) => {
    if (newRole !== null) {
      setRole(newRole);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - No Access` : 'Denial'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Access Denied"
          links={[
            {
              name: 'Dashboard',
              href: PATH_DASHBOARD.root,
            },
            {
              name: 'Access Denied',
            },
          ]}
          action={
            <Button
              variant="outlined"
              startIcon={<IconWrapper icon={HiOutlineArrowLeft} size={20} />}
              href={PATH_DASHBOARD.root}
            >
              Back to Dashboard
            </Button>
          }
        />

        {/* Admin Access Denied Section */}
        <Card sx={{ p: 4, textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: 'error.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3
            }}
          >
            <IconWrapper icon={HiOutlineShieldExclamation} size={40} color="#d32f2f" />
          </Box>

          <Typography variant="h4" gutterBottom>
            Access Denied
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 500, mx: 'auto' }}>
      
            This area is restricted BY mavislab DEVELOPERS.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button
              variant="contained"
              href={PATH_DASHBOARD.root}
              size="large"
            >
              Return to Dashboard
            </Button>
     
          </Stack>
        </Card>

        <Divider sx={{ my: 4 }} />

        {/* Role-based Demo Section (Optional) */}
        <Card sx={{ p: 3 }}>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
           YOU DO NOT HAVE THE <strong>AUTHORITY</strong> TO BE HERE
          </Typography>

          <ToggleButtonGroup
            exclusive
            value={role}
            onChange={handleChangeRole}
            color="primary"
            sx={{ mb: 3 }}
           />

          <RoleBasedGuard hasContent roles={[role]}>
            <Box gap={2} display="grid" gridTemplateColumns={{ xs: '1fr', md: 'repeat(2, 1fr)' }}>
              {[...Array(4)].map((_, index) => (
                <Card key={index} variant="outlined">
                  <CardHeader
                    title={`${role === 'admin' ? 'Admin' : 'User'} Content ${index + 1}`}
                    subheader={`Visible to ${role} role only`}
                  />
                  <Typography sx={{ p: 2, color: 'text.secondary', fontSize: '0.875rem' }}>
                    ACCESS BLOCK PRODUCT OF mavislab GROUP
                  </Typography>
                </Card>
              ))}
            </Box>
          </RoleBasedGuard>
        </Card>
      </Container>
    </>
  );
}
