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
import { cableSelService, CableSelData, UpdateCableSelRequest } from '../../../../../services/admin/cable-sel';

// ----------------------------------------------------------------------

const API_OPTIONS = [
  { value: 'Vtpass', label: 'VTPASS' },
  { value: 'Adex1', label: 'ADEX 1' },
  { value: 'Adex2', label: 'ADEX 2' },
  { value: 'Adex3', label: 'ADEX 3' },
  { value: 'Adex4', label: 'ADEX 4' },
  { value: 'Adex5', label: 'ADEX 5' },
  { value: 'Email', label: 'EMAIL/MANUAL' },
  { value: 'Msorg1', label: 'MSORG 1' },
  { value: 'Msorg2', label: 'MSORG 2' },
  { value: 'Msorg3', label: 'MSORG 3' },
  { value: 'Msorg4', label: 'MSORG 4' },
  { value: 'Msorg5', label: 'MSORG 5' },
  { value: 'Smeplug', label: 'SMEPLUG' },
  { value: 'Simserver', label: 'SIMSERVER' },
  { value: 'Virus1', label: 'VIRUS 1' },
  { value: 'Virus2', label: 'VIRUS 2' },
  { value: 'Virus3', label: 'VIRUS 3' },
  { value: 'Virus4', label: 'VIRUS 4' },
  { value: 'Virus5', label: 'VIRUS 5' },
  { value: 'Ncwallet', label: 'NCWALLET' },
  { value: 'Ogdamns', label: 'OGDAMNS' },
];

const CABLE_PROVIDERS = [
  { key: 'dstv', label: 'DSTV' },
  { key: 'startime', label: 'Startime' },
  { key: 'gotv', label: 'GOTV' },
];

// ----------------------------------------------------------------------

export default function CableSelManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selData, setSelData] = useState<CableSelData>({});
  const [formData, setFormData] = useState<UpdateCableSelRequest>({});

  // Load cable selection data
  useEffect(() => {
    loadCableSel();
  }, []);

  const loadCableSel = async () => {
    try {
      setLoading(true);
      const data = await cableSelService.getCableSel();
      
      console.log('🔍 [CableSelManagement] Selection data loaded:', data);
      
      setSelData(data);
      setFormData(data);
    } catch (error: any) {
      console.error('❌ [CableSelManagement] Error loading selection data:', error);
      enqueueSnackbar(error.message || 'Error loading cable selection data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleSelectChange = (field: keyof UpdateCableSelRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedData = await cableSelService.updateCableSel(formData);
      
      setSelData(updatedData);
      enqueueSnackbar('Cable selection updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [CableSelManagement] Error updating selection data:', error);
      enqueueSnackbar(error.message || 'Error updating cable selection data', {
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
            {general?.app_name ? `${general.app_name} - Cable Selection Management` : 'Cable Selection Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Cable Selection Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Cable Selection Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Grid container spacing={2}>
                  {[...Array(3)].map((_, index) => (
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
          {general?.app_name ? `${general.app_name} - Cable Selection Management` : 'Cable Selection Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Cable Selection Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Cable Selection Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Cable TV API Selection Configuration
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Configure which API provider to use for each cable TV service. This determines which API will be used when processing cable TV transactions.
            </Alert>

            {/* Cable TV Services */}
            <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
              Cable TV Services
            </Typography>
            
            <Grid container spacing={2}>
              {CABLE_PROVIDERS.map((provider) => (
                <Grid item xs={12} sm={6} md={4} key={provider.key}>
                  <FormControl fullWidth>
                    <InputLabel>{provider.label}</InputLabel>
                    <Select
                      value={formData[provider.key as keyof UpdateCableSelRequest] || ''}
                      label={provider.label}
                      onChange={(e) => handleSelectChange(provider.key as keyof UpdateCableSelRequest, e.target.value)}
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
                Cable TV Service Providers:
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  • <strong>DSTV:</strong> Digital Satellite Television
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • <strong>Startime:</strong> Startimes TV services
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • <strong>GOTV:</strong> GOtv digital terrestrial television
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • <strong>EMAIL/MANUAL:</strong> You will get an email with the transaction details then you can process it or fail it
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
