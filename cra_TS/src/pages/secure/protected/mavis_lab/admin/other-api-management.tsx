import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// @mui
import { 
  Container, 
  Typography, 
  Stack, 
  Card, 
  Box, 
  Button, 
  TextField,
  Grid,
  Divider,
  CircularProgress,
  Alert,
  Skeleton,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment,
  IconButton
} from '@mui/material';

// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// services
import { otherApiService, OtherApiData, UpdateOtherApiRequest } from '../../../../../services/admin/other-api';

// ----------------------------------------------------------------------

export default function OtherApiManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [formData, setFormData] = useState<UpdateOtherApiRequest>({
    simserver: '',
    smeplug: '',
    msplug: '',
    ncwallet: '',
    ogdamns: '',
    autopilotng: '',
    simhosting: '',
    vtpass_username: '',
    vtpass_password: '',
    hollatag_username: '',
    hollatag_password: '',
    easy_access: ''
  });

  // Load Other API data
  useEffect(() => {
    loadOtherApiData();
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('🔍 [OtherApiManagement] Current form data:', formData);
  }, [formData]);

  const loadOtherApiData = async () => {
    try {
      setInitialLoading(true);
      const data = await otherApiService.getOtherApiData();
      
      console.log('🔍 [OtherApiManagement] Raw API data:', data);
      
      const newFormData = {
        simserver: data.simserver || '',
        smeplug: data.smeplug || '',
        msplug: data.msplug || '',
        ncwallet: data.ncwallet || '',
        ogdamns: data.ogdamns || '',
        autopilotng: data.autopilotng || '',
        simhosting: data.simhosting || '',
        vtpass_username: data.vtpass_username || '',
        vtpass_password: data.vtpass_password || '',
        hollatag_username: data.hollatag_username || '',
        hollatag_password: data.hollatag_password || '',
        easy_access: data.easy_access || ''
      };
      
      console.log('🔍 [OtherApiManagement] Setting form data:', newFormData);
      setFormData(newFormData);
    } catch (error: any) {
      console.error('❌ [OtherApiManagement] Error loading API data:', error);
      enqueueSnackbar(error.message || 'Error loading Other API data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setInitialLoading(false);
    }
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateOtherApiRequest, value: string) => {
    console.log('🔍 [OtherApiManagement] Field change:', field, value);
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      console.log('🔍 [OtherApiManagement] Submitting form data:', formData);
      
      await otherApiService.updateOtherApiData(formData);
      
      enqueueSnackbar('Other API configurations updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [OtherApiManagement] Error updating API data:', error);
      enqueueSnackbar(error.message || 'Error updating Other API configurations', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  // Toggle password visibility
  const handleTogglePasswordVisibility = (field: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  if (initialLoading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Other API Management` : 'Other API Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Other API Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Other API Management' },
            ]}
          />

          <Card sx={{ p: 3, mt: 3 }}>
            <Stack spacing={3}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="rectangular" height={400} />
              <Skeleton variant="rectangular" height={56} />
            </Stack>
          </Card>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Other API Management` : 'Other API Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Other API Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Other API Management' },
          ]}
        />

        <Card sx={{ p: 3, mt: 3 }}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Other API Configurations
          </Typography>

          <Alert severity="info" sx={{ mb: 3 }}>
            Configure various API providers and their credentials. These will be used for different VTU services.
          </Alert>

          <Grid container spacing={3}>
            {/* VTPass API Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, color: 'primary.main', fontWeight: 600 }}>
                VTPass API
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="VTPass Username"
                value={formData.vtpass_username}
                onChange={(e) => handleFieldChange('vtpass_username', e.target.value)}
                placeholder="Enter VTPass username"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:person-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>VTPass Password</InputLabel>
                <OutlinedInput
                  type={showPasswords.vtpass_password ? 'text' : 'password'}
                  value={formData.vtpass_password}
                  onChange={(e) => handleFieldChange('vtpass_password', e.target.value)}
                  placeholder="Enter VTPass password"
                  startAdornment={
                    <InputAdornment position="start">
                      <Iconify icon="eva:lock-fill" />
                    </InputAdornment>
                  }
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton onClick={() => handleTogglePasswordVisibility('vtpass_password')} edge="end">
                        <Iconify icon={showPasswords.vtpass_password ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                      </IconButton>
                    </InputAdornment>
                  }
                  label="VTPass Password"
                />
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>

            {/* HollaTag API Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, color: 'primary.main', fontWeight: 600 }}>
                HollaTag API
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="HollaTag Username"
                value={formData.hollatag_username}
                onChange={(e) => handleFieldChange('hollatag_username', e.target.value)}
                placeholder="Enter HollaTag username"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:person-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>HollaTag Password</InputLabel>
                <OutlinedInput
                  type={showPasswords.hollatag_password ? 'text' : 'password'}
                  value={formData.hollatag_password}
                  onChange={(e) => handleFieldChange('hollatag_password', e.target.value)}
                  placeholder="Enter HollaTag password"
                  startAdornment={
                    <InputAdornment position="start">
                      <Iconify icon="eva:lock-fill" />
                    </InputAdornment>
                  }
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton onClick={() => handleTogglePasswordVisibility('hollatag_password')} edge="end">
                        <Iconify icon={showPasswords.hollatag_password ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                      </IconButton>
                    </InputAdornment>
                  }
                  label="HollaTag Password"
                />
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>

            {/* Other API Keys Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, color: 'primary.main', fontWeight: 600 }}>
                Other API Keys
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="NCWallet API"
                value={formData.ncwallet}
                onChange={(e) => handleFieldChange('ncwallet', e.target.value)}
                placeholder="Enter NCWallet API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:credit-card-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SimServer API"
                value={formData.simserver}
                onChange={(e) => handleFieldChange('simserver', e.target.value)}
                placeholder="Enter SimServer API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:smartphone-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SMEPlug API"
                value={formData.smeplug}
                onChange={(e) => handleFieldChange('smeplug', e.target.value)}
                placeholder="Enter SMEPlug API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:flash-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSPlug API"
                value={formData.msplug}
                onChange={(e) => handleFieldChange('msplug', e.target.value)}
                placeholder="Enter MSPlug API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:plug-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="OGDamns API"
                value={formData.ogdamns}
                onChange={(e) => handleFieldChange('ogdamns', e.target.value)}
                placeholder="Enter OGDamns API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:globe-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="AutoPilotNG API"
                value={formData.autopilotng}
                onChange={(e) => handleFieldChange('autopilotng', e.target.value)}
                placeholder="Enter AutoPilotNG API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:navigation-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SimHosting API"
                value={formData.simhosting}
                onChange={(e) => handleFieldChange('simhosting', e.target.value)}
                placeholder="Enter SimHosting API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:server-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Easy Access API"
                value={formData.easy_access}
                onChange={(e) => handleFieldChange('easy_access', e.target.value)}
                placeholder="Enter Easy Access API key"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:unlock-fill" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* Action Buttons */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'flex-end',
            gap: 2
          }}>
            <Button
              variant="outlined"
              onClick={loadOtherApiData}
              disabled={loading}
              startIcon={<Iconify icon="eva:refresh-fill" />}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:save-fill" />}
              sx={{
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              }}
            >
              {loading ? 'Updating...' : 'Update All Configurations'}
            </Button>
          </Box>
        </Card>
      </Container>
    </>
  );
}
