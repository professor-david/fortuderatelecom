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
import { msorgApiService, MsorgApiData, UpdateMsorgApiRequest } from '../../../../../services/admin/msorg-api';

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function MsorgApiManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  const [formData, setFormData] = useState<UpdateMsorgApiRequest>({
    msorg1: '',
    msorg2: '',
    msorg3: '',
    msorg4: '',
    msorg5: ''
  });

  // Load MSORG API data
  useEffect(() => {
    loadMsorgApiData();
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('🔍 [MsorgApiManagement] Current form data:', formData);
  }, [formData]);

  const loadMsorgApiData = async () => {
    try {
      setInitialLoading(true);
      const data = await msorgApiService.getMsorgApiData();
      
      console.log('🔍 [MsorgApiManagement] Raw API data:', data);
      
      const newFormData = {
        msorg1: data.msorg1 || '',
        msorg2: data.msorg2 || '',
        msorg3: data.msorg3 || '',
        msorg4: data.msorg4 || '',
        msorg5: data.msorg5 || ''
      };
      
      console.log('🔍 [MsorgApiManagement] Setting form data:', newFormData);
      setFormData(newFormData);
    } catch (error: any) {
      console.error('❌ [MsorgApiManagement] Error loading API data:', error);
      enqueueSnackbar(error.message || 'Error loading MSORG API data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setInitialLoading(false);
    }
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateMsorgApiRequest, value: string) => {
    console.log('🔍 [MsorgApiManagement] Field change:', field, value);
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
      ) as UpdateMsorgApiRequest;

      await msorgApiService.updateMsorgApiData(submitData);
      
      enqueueSnackbar('MSORG API keys updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [MsorgApiManagement] Error updating API data:', error);
      enqueueSnackbar(error.message || 'Error updating MSORG API keys', {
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
            {general?.app_name ? `${general.app_name} - MSORG API Management` : 'MSORG API Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="MSORG API Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'MSORG API Management' },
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
          {general?.app_name ? `${general.app_name} - MSORG API Management` : 'MSORG API Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="MSORG API Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'MSORG API Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              MSORG API Keys
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Manage your MSORG API keys for transaction processing. These API keys will be used for all MSORG-related transactions.
            </Alert>

            <Grid container spacing={3}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} key={`msorg${num}`}>
                  <Card variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                      MSORG {num} API Key
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <FormControl fullWidth>
                          <InputLabel>{`MSORG ${num} API Key`}</InputLabel>
                          <OutlinedInput
                            type={showApiKeys[`msorg${num}`] ? 'text' : 'password'}
                            value={formData[`msorg${num}` as keyof UpdateMsorgApiRequest] || ''}
                            onChange={(e) => handleFieldChange(`msorg${num}` as keyof UpdateMsorgApiRequest, e.target.value)}
                            placeholder={`Enter MSORG ${num} API key`}
                            endAdornment={
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => toggleApiKeyVisibility(`msorg${num}`)}
                                  edge="end"
                                >
                                  <Iconify 
                                    icon={showApiKeys[`msorg${num}`] ? 'eva:eye-off-fill' : 'eva:eye-fill'} 
                                  />
                                </IconButton>
                              </InputAdornment>
                            }
                            label={`MSORG ${num} API Key`}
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
                onClick={loadMsorgApiData}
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
