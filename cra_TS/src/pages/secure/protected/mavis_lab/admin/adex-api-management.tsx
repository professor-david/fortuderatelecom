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

// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// services
import { adexApiService, AdexApiData, UpdateAdexApiRequest } from '../../../../../services/admin/adex-api';

// ----------------------------------------------------------------------

export default function AdexApiManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [formData, setFormData] = useState<UpdateAdexApiRequest>({
    adex1_username: '',
    adex1_password: '',
    adex2_username: '',
    adex2_password: '',
    adex3_username: '',
    adex3_password: '',
    adex4_username: '',
    adex4_password: '',
    adex5_username: '',
    adex5_password: ''
  });

  // Load ADEX API data
  useEffect(() => {
    loadAdexApiData();
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('🔍 [AdexApiManagement] Current form data:', formData);
  }, [formData]);

  const loadAdexApiData = async () => {
    try {
      setInitialLoading(true);
      const data = await adexApiService.getAdexApiData();
      
      console.log('🔍 [AdexApiManagement] Raw API data:', data);
      
      const newFormData = {
        adex1_username: data.adex1_username || '',
        adex1_password: data.adex1_password || '',
        adex2_username: data.adex2_username || '',
        adex2_password: data.adex2_password || '',
        adex3_username: data.adex3_username || '',
        adex3_password: data.adex3_password || '',
        adex4_username: data.adex4_username || '',
        adex4_password: data.adex4_password || '',
        adex5_username: data.adex5_username || '',
        adex5_password: data.adex5_password || ''
      };
      
      console.log('🔍 [AdexApiManagement] Setting form data:', newFormData);
      setFormData(newFormData);
    } catch (error: any) {
      console.error('❌ [AdexApiManagement] Error loading API data:', error);
      enqueueSnackbar(error.message || 'Error loading ADEX API data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setInitialLoading(false);
    }
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateAdexApiRequest, value: string) => {
    console.log('🔍 [AdexApiManagement] Field change:', field, value);
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Toggle password visibility
  const togglePasswordVisibility = (field: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // Filter out empty values
      const submitData = Object.fromEntries(
        Object.entries(formData).filter(([_, value]) => value !== '')
      ) as UpdateAdexApiRequest;

      await adexApiService.updateAdexApiData(submitData);
      
      enqueueSnackbar('ADEX API credentials updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [AdexApiManagement] Error updating API data:', error);
      enqueueSnackbar(error.message || 'Error updating ADEX API credentials', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - ADEX API Management` : 'ADEX API Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="ADEX API Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'ADEX API Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Skeleton variant="rectangular" height={400} />
              </Stack>
            </Box>
          </Card>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - ADEX API Management` : 'ADEX API Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="ADEX API Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'ADEX API Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              ADEX API Credentials
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Manage your ADEX API credentials for transaction processing. These credentials will be used for all ADEX-related transactions.
            </Alert>

            <Grid container spacing={3}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} key={`adex${num}`}>
                  <Card variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                      ADEX {num} API
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label={`ADEX ${num} Username`}
                          value={formData[`adex${num}_username` as keyof UpdateAdexApiRequest] || ''}
                          onChange={(e) => handleFieldChange(`adex${num}_username` as keyof UpdateAdexApiRequest, e.target.value)}
                          placeholder={`Enter ADEX ${num} username`}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                          <InputLabel>{`ADEX ${num} Password`}</InputLabel>
                          <OutlinedInput
                            type={showPasswords[`adex${num}_password`] ? 'text' : 'password'}
                            value={formData[`adex${num}_password` as keyof UpdateAdexApiRequest] || ''}
                            onChange={(e) => handleFieldChange(`adex${num}_password` as keyof UpdateAdexApiRequest, e.target.value)}
                            placeholder={`Enter ADEX ${num} password`}
                            endAdornment={
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => togglePasswordVisibility(`adex${num}_password`)}
                                  edge="end"
                                >
                                  <Iconify 
                                    icon={showPasswords[`adex${num}_password`] ? 'eva:eye-off-fill' : 'eva:eye-fill'} 
                                  />
                                </IconButton>
                              </InputAdornment>
                            }
                            label={`ADEX ${num} Password`}
                          />
                        </FormControl>
                      </Grid>
                    </Grid>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* Action Buttons */}
            <Stack 
              direction={{ xs: 'column', sm: 'row' }} 
              spacing={2} 
              justifyContent="flex-end"
              sx={{ 
                mt: 3,
                '& .MuiButton-root': {
                  minWidth: { xs: '100%', sm: 'auto' }
                }
              }}
            >
              <Button
                variant="outlined"
                onClick={loadAdexApiData}
                disabled={loading}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Refresh
              </Button>
              
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:save-fill" />}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Update Credentials
              </Button>
            </Stack>
          </Box>
        </Card>
      </Container>
    </>
  );
}
