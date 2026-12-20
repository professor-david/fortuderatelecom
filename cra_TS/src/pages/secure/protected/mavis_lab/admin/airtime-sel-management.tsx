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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Skeleton,
  Divider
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
import { airtimeSelService, AirtimeSelData, UpdateAirtimeSelRequest } from '../../../../../services/admin/airtime-sel';

// ----------------------------------------------------------------------

const API_OPTIONS = [
  { value: 'Adex1', label: 'ADEX 1' },
  { value: 'Adex2', label: 'ADEX 2' },
  { value: 'Adex3', label: 'ADEX 3' },
  { value: 'Adex4', label: 'ADEX 4' },
  { value: 'Adex5', label: 'ADEX 5' },
  { value: 'Autopilotng', label: 'AUTOPILOTNG' },
  { value: 'Email', label: 'EMAIL/MANUAL' },
  { value: 'Free1', label: 'FREE 1' },
  { value: 'Free2', label: 'FREE 2' },
  { value: 'Free3', label: 'FREE 3' },
  { value: 'Free4', label: 'FREE 4' },
  { value: 'Free5', label: 'FREE 5' },
  { value: 'Msorg1', label: 'MSORG 1' },
  { value: 'Msorg2', label: 'MSORG 2' },
  { value: 'Msorg3', label: 'MSORG 3' },
  { value: 'Msorg4', label: 'MSORG 4' },
  { value: 'Msorg5', label: 'MSORG 5' },
  { value: 'Msplug', label: 'MSPLUG' },
  { value: 'Ogdamns', label: 'OGDAMNS' },
  { value: 'Simserver', label: 'SIMSERVER' },
  { value: 'Smeplug', label: 'SMEPLUG' },
  { value: 'Virus1', label: 'VIRUS 1' },
  { value: 'Virus2', label: 'VIRUS 2' },
  { value: 'Virus3', label: 'VIRUS 3' },
  { value: 'Virus4', label: 'VIRUS 4' },
  { value: 'Virus5', label: 'VIRUS 5' },
  { value: 'Vtpass', label: 'VTPASS' },
];

const NETWORKS = [
  { key: 'mtn', label: 'MTN' },
  { key: 'airtel', label: 'Airtel' },
  { key: 'glo', label: 'Glo' },
  { key: 'mobile', label: '9mobile' },
];

const SERVICE_TYPES = [
  { key: 'vtu', label: 'VTU (Direct Recharge)' },
  { key: 'share', label: 'Share & Sell' },
];

// ----------------------------------------------------------------------

export default function AirtimeSelManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selData, setSelData] = useState<AirtimeSelData>({});
  const [formData, setFormData] = useState<UpdateAirtimeSelRequest>({});

  // Load airtime selection data
  useEffect(() => {
    loadAirtimeSel();
  }, []);

  const loadAirtimeSel = async () => {
    try {
      setLoading(true);
      const data = await airtimeSelService.getAirtimeSel();
      
      console.log('🔍 [AirtimeSelManagement] Selection data loaded:', data);
      
      setSelData(data);
      // Convert null values to undefined for form data
      const formDataConverted = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, value === null ? undefined : value])
      ) as UpdateAirtimeSelRequest;
      setFormData(formDataConverted);
    } catch (error: any) {
      console.error('❌ [AirtimeSelManagement] Error loading selection data:', error);
      enqueueSnackbar(error.message || 'Error loading airtime selection data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleSelectChange = (field: keyof UpdateAirtimeSelRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedData = await airtimeSelService.updateAirtimeSel(formData);
      
      setSelData(updatedData);
      enqueueSnackbar('Airtime selection updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [AirtimeSelManagement] Error updating selection data:', error);
      enqueueSnackbar(error.message || 'Error updating airtime selection data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = () => {
    return JSON.stringify(formData) !== JSON.stringify(selData);
  };

  if (initialLoading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Airtime Selection Management` : 'Airtime Selection Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Airtime Selection Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Airtime Selection Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Grid container spacing={2}>
                  {[...Array(8)].map((_, index) => (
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
          {general?.app_name ? `${general.app_name} - Airtime Selection Management` : 'Airtime Selection Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Airtime Selection Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Airtime Selection Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Airtime API Selection Configuration
            </Typography>

            

            {/* VTU Services */}
            <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
              VTU (AIRTIME) Services
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {NETWORKS.map((network) => (
                <Grid item xs={12} sm={6} key={`${network.key}_vtu`}>
                  <FormControl fullWidth>
                    <InputLabel>{network.label} VTU</InputLabel>
                    <Select
                      value={formData[`${network.key}_vtu` as keyof UpdateAirtimeSelRequest] || ''}
                      label={`${network.label} VTU`}
                      onChange={(e) => handleSelectChange(`${network.key}_vtu` as keyof UpdateAirtimeSelRequest, e.target.value)}
                      disabled={saving}
                    >
                      {API_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* Share & Sell Services */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              Share & Sell Services
            </Typography>
            
            <Grid container spacing={2}>
              {NETWORKS.map((network) => (
                <Grid item xs={12} sm={6} key={`${network.key}_share`}>
                  <FormControl fullWidth>
                    <InputLabel>{network.label} Share & Sell</InputLabel>
                    <Select
                      value={formData[`${network.key}_share` as keyof UpdateAirtimeSelRequest] || ''}
                      label={`${network.label} Share & Sell`}
                      onChange={(e) => handleSelectChange(`${network.key}_share` as keyof UpdateAirtimeSelRequest, e.target.value)}
                      disabled={saving}
                    >
                      {API_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              ))}
            </Grid>

            {/* API Provider Info */}
            <Card variant="outlined" sx={{ mt: 3, p: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                API Provider Options:
              </Typography>
              <Stack spacing={1}>
               
                <Typography variant="body2" color="text.secondary">
                  • <strong>VTU:</strong> MAIL/MANUAL YOU WILL GET AN EMAIL WITH THE TRANSACTION DETAILS THEN YOU CAN PROCESS IT OR FAIL IT 
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • <strong>Share & Sell:</strong> Airtime sharing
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
