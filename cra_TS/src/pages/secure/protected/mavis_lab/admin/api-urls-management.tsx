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
  Grid,
  TextField,
  Divider,
  CircularProgress,
  Alert,
  Skeleton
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
import { apiUrlsService, ApiUrlsData, UpdateApiUrlsRequest } from '../../../../../services/admin/api-urls';

// ----------------------------------------------------------------------

export default function ApiUrlsManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [urls, setUrls] = useState<ApiUrlsData>({});
  const [formData, setFormData] = useState<UpdateApiUrlsRequest>({});

  // Load API URLs
  useEffect(() => {
    loadApiUrls();
  }, []);

  const loadApiUrls = async () => {
    try {
      setLoading(true);
      const data = await apiUrlsService.getApiUrls();
      
      console.log('🔍 [ApiUrlsManagement] URLs loaded:', data);
      
      setUrls(data);
      // Convert null values to undefined for form data
      const formDataConverted = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, value === null ? undefined : value])
      ) as UpdateApiUrlsRequest;
      setFormData(formDataConverted);
    } catch (error: any) {
      console.error('❌ [ApiUrlsManagement] Error loading URLs:', error);
      enqueueSnackbar(error.message || 'Error loading API URLs', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleInputChange = (field: keyof UpdateApiUrlsRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedData = await apiUrlsService.updateApiUrls(formData);
      
      setUrls(updatedData);
      enqueueSnackbar('API URLs updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [ApiUrlsManagement] Error updating URLs:', error);
      enqueueSnackbar(error.message || 'Error updating API URLs', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = () => {
    return JSON.stringify(formData) !== JSON.stringify(urls);
  };

  if (initialLoading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - API URLs Management` : 'API URLs Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="API URLs Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'API URLs Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Grid container spacing={2}>
                  {[...Array(10)].map((_, index) => (
                    <Grid item xs={12} sm={6} key={index}>
                      <Skeleton variant="rectangular" height={80} />
                    </Grid>
                  ))}
                </Grid>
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
          {general?.app_name ? `${general.app_name} - API URLs Management` : 'API URLs Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="API URLs Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'API URLs Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              API URLs Configuration
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Configure the website URLs for your ADEX, MSORG, Free, and Virus API providers. These URLs are used to fetch balance information and process transactions.
            </Alert>

            {/* ADEX API URLs */}
            <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
              ADEX API URLs
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} key={`adex${num}`}>
                  <TextField
                    fullWidth
                    label={`ADEX ${num} Website URL`}
                    placeholder={`https://adex${num}.example.com`}
                    value={formData[`adex_website${num}` as keyof UpdateApiUrlsRequest] || ''}
                    onChange={(e) => handleInputChange(`adex_website${num}` as keyof UpdateApiUrlsRequest, e.target.value)}
                    helperText={`Enter the base URL for ADEX ${num} API`}
                    disabled={saving}
                  />
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* MSORG API URLs */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              MSORG API URLs
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} key={`msorg${num}`}>
                  <TextField
                    fullWidth
                    label={`MSORG ${num} Website URL`}
                    placeholder={`https://msorg${num}.example.com`}
                    value={formData[`msorg_website${num}` as keyof UpdateApiUrlsRequest] || ''}
                    onChange={(e) => handleInputChange(`msorg_website${num}` as keyof UpdateApiUrlsRequest, e.target.value)}
                    helperText={`Enter the base URL for MSORG ${num} API`}
                    disabled={saving}
                  />
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* Free API URLs */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              Free API URLs
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} key={`free${num}`}>
                  <TextField
                    fullWidth
                    label={`Free ${num} Website URL`}
                    placeholder={`https://free${num}.example.com`}
                    value={formData[`free_website${num}` as keyof UpdateApiUrlsRequest] || ''}
                    onChange={(e) => handleInputChange(`free_website${num}` as keyof UpdateApiUrlsRequest, e.target.value)}
                    helperText={`Enter the base URL for Free ${num} API`}
                    disabled={saving}
                  />
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* Virus API URLs */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              Virus API URLs
            </Typography>
            
            <Grid container spacing={2}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} key={`virus${num}`}>
                  <TextField
                    fullWidth
                    label={`Virus ${num} Website URL`}
                    placeholder={`https://virus${num}.example.com`}
                    value={formData[`virus_website${num}` as keyof UpdateApiUrlsRequest] || ''}
                    onChange={(e) => handleInputChange(`virus_website${num}` as keyof UpdateApiUrlsRequest, e.target.value)}
                    helperText={`Enter the base URL for Virus ${num} API`}
                    disabled={saving}
                  />
                </Grid>
              ))}
            </Grid>

            {/* URL Format Info */}
            <Card variant="outlined" sx={{ mt: 3, p: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                URL Format Guidelines:
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  • Include the full protocol: <code>https://</code> or <code>http://</code>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Don't include trailing slashes: <code>https://example.com</code> (not <code>https://example.com/</code>)
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • The system will automatically append API endpoints like <code>/api/user/</code> for MSORG
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Example: <code>https://www.gladtidingsdata.com</code>
                </Typography>
              </Stack>
            </Card>

            {/* Save Button */}
            <Stack direction="row" justifyContent="center" sx={{ mt: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleSave}
                disabled={saving || !hasChanges()}
                startIcon={saving ? <CircularProgress size={20} /> : <Iconify icon="eva:save-fill" />}
                sx={{ minWidth: 200 }}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </Stack>
          </Box>
        </Card>
      </Container>
    </>
  );
}
