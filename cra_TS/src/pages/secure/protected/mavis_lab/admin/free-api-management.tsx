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
import { freeApiService, FreeApiData, UpdateFreeApiRequest } from '../../../../../services/admin/free-api';

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function FreeApiManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  const [formData, setFormData] = useState<UpdateFreeApiRequest>({
    free1: '',
    free2: '',
    free3: '',
    free4: '',
    free5: ''
  });

  // Load Free API data
  useEffect(() => {
    loadFreeApiData();
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('🔍 [FreeApiManagement] Current form data:', formData);
  }, [formData]);

  const loadFreeApiData = async () => {
    try {
      setInitialLoading(true);
      const data = await freeApiService.getFreeApiData();
      
      console.log('🔍 [FreeApiManagement] Raw API data:', data);
      
      const newFormData = {
        free1: data.free1 || '',
        free2: data.free2 || '',
        free3: data.free3 || '',
        free4: data.free4 || '',
        free5: data.free5 || ''
      };
      
      console.log('🔍 [FreeApiManagement] Setting form data:', newFormData);
      setFormData(newFormData);
    } catch (error: any) {
      console.error('❌ [FreeApiManagement] Error loading API data:', error);
      enqueueSnackbar(error.message || 'Error loading Free API data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setInitialLoading(false);
    }
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateFreeApiRequest, value: string) => {
    console.log('🔍 [FreeApiManagement] Field change:', field, value);
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Toggle API key visibility
  const toggleApiKeyVisibility = (field: string) => {
    setShowApiKeys(prev => ({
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
      ) as UpdateFreeApiRequest;

      await freeApiService.updateFreeApiData(submitData);
      
      enqueueSnackbar('Free API keys updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [FreeApiManagement] Error updating API data:', error);
      enqueueSnackbar(error.message || 'Error updating Free API keys', {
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
            {general?.app_name ? `${general.app_name} - Free API Management` : 'Free API Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Free API Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Free API Management' },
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
          {general?.app_name ? `${general.app_name} - Free API Management` : 'Free API Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Free API Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Free API Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Free API Keys
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Manage your Free API keys for transaction processing. These API keys will be used for all Free API-related transactions.
            </Alert>

            <Grid container spacing={3}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} key={`free${num}`}>
                  <Card variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                      Free {num} API Key
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <FormControl fullWidth>
                          <InputLabel>{`Free ${num} API Key`}</InputLabel>
                          <OutlinedInput
                            type={showApiKeys[`free${num}`] ? 'text' : 'password'}
                            value={formData[`free${num}` as keyof UpdateFreeApiRequest] || ''}
                            onChange={(e) => handleFieldChange(`free${num}` as keyof UpdateFreeApiRequest, e.target.value)}
                            placeholder={`Enter Free ${num} API key`}
                            endAdornment={
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => toggleApiKeyVisibility(`free${num}`)}
                                  edge="end"
                                >
                                  <Iconify 
                                    icon={showApiKeys[`free${num}`] ? 'eva:eye-off-fill' : 'eva:eye-fill'} 
                                  />
                                </IconButton>
                              </InputAdornment>
                            }
                            label={`Free ${num} API Key`}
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
                onClick={loadFreeApiData}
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
                Update API Keys
              </Button>
            </Stack>
          </Box>
        </Card>
      </Container>
    </>
  );
}

