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
  InputAdornment
} from '@mui/material';

// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// services
import { virusApiService, VirusApiData, UpdateVirusApiRequest } from '../../../../../services/admin/virus-api';

// ----------------------------------------------------------------------

export default function VirusApiManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [formData, setFormData] = useState<UpdateVirusApiRequest>({
    virus1: '',
    virus2: '',
    virus3: '',
    virus4: '',
    virus5: ''
  });

  // Load Virus API data
  useEffect(() => {
    loadVirusApiData();
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('🔍 [VirusApiManagement] Current form data:', formData);
  }, [formData]);

  const loadVirusApiData = async () => {
    try {
      setInitialLoading(true);
      const data = await virusApiService.getVirusApiData();
      
      console.log('🔍 [VirusApiManagement] Raw API data:', data);
      
      const newFormData = {
        virus1: data.virus1 || '',
        virus2: data.virus2 || '',
        virus3: data.virus3 || '',
        virus4: data.virus4 || '',
        virus5: data.virus5 || ''
      };
      
      console.log('🔍 [VirusApiManagement] Setting form data:', newFormData);
      setFormData(newFormData);
    } catch (error: any) {
      console.error('❌ [VirusApiManagement] Error loading API data:', error);
      enqueueSnackbar(error.message || 'Error loading Virus API data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setInitialLoading(false);
    }
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateVirusApiRequest, value: string) => {
    console.log('🔍 [VirusApiManagement] Field change:', field, value);
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      console.log('🔍 [VirusApiManagement] Submitting form data:', formData);
      
      await virusApiService.updateVirusApiData(formData);
      
      enqueueSnackbar('Virus API configuration updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [VirusApiManagement] Error updating API data:', error);
      enqueueSnackbar(error.message || 'Error updating Virus API configuration', {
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
            {general?.app_name ? `${general.app_name} - Virus API Management` : 'Virus API Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Virus API Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Virus API Management' },
            ]}
          />

          <Card sx={{ p: 3, mt: 3 }}>
            <Stack spacing={3}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="rectangular" height={300} />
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
          {general?.app_name ? `${general.app_name} - Virus API Management` : 'Virus API Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Virus API Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Virus API Management' },
          ]}
        />

        <Card sx={{ p: 3, mt: 3 }}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Virus API Configuration
          </Typography>

          <Alert severity="info" sx={{ mb: 3 }}>
            Configure your Virus API keys. These will be used for specific VTU services that route through Virus API.
          </Alert>

          <Grid container spacing={3}>
            {/* Virus API Keys */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, color: 'primary.main', fontWeight: 600 }}>
                Virus API Keys
              </Typography>
            </Grid>

            {[1, 2, 3, 4, 5].map((num) => (
              <Grid item xs={12} md={6} key={num}>
                <TextField
                  fullWidth
                  label={`Virus ${num} API Key`}
                  value={formData[`virus${num}` as keyof UpdateVirusApiRequest]}
                  onChange={(e) => handleFieldChange(`virus${num}` as keyof UpdateVirusApiRequest, e.target.value)}
                  placeholder={`Enter Virus ${num} API key`}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Iconify icon="eva:shield-fill" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            ))}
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
              onClick={loadVirusApiData}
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
              {loading ? 'Updating...' : 'Update Configuration'}
            </Button>
          </Box>
        </Card>
      </Container>
    </>
  );
}
