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
import { dataSelService, DataSelData, UpdateDataSelRequest } from '../../../../../services/admin/data-sel';

// ----------------------------------------------------------------------

const API_OPTIONS = [
  { value: 'Adex1', label: 'ADEX 1' },
  { value: 'Adex2', label: 'ADEX 2' },
  { value: 'Adex3', label: 'ADEX 3' },
  { value: 'Adex4', label: 'ADEX 4' },
  { value: 'Adex5', label: 'ADEX 5' },
  { value: 'Autopilotng', label: 'AUTOPILOTNG' },
  { value: 'Easy', label: 'EASY' },
  { value: 'Email', label: 'EMAIL/MANUAL' },
  { value: 'Free1', label: 'FREE 1' },
  { value: 'Free2', label: 'FREE 2' },
  { value: 'Free3', label: 'FREE 3' },
  { value: 'Free4', label: 'FREE 4' },
  { value: 'Free5', label: 'FREE 5' },
  { value: 'Mega', label: 'MEGA' },
  { value: 'Megasubcloud', label: 'MEGASUBCLOUD' },
  { value: 'Msorg1', label: 'MSORG 1' },
  { value: 'Msorg2', label: 'MSORG 2' },
  { value: 'Msorg3', label: 'MSORG 3' },
  { value: 'Msorg4', label: 'MSORG 4' },
  { value: 'Msorg5', label: 'MSORG 5' },
  { value: 'Msplug', label: 'MSPLUG' },
  { value: 'Ogdamns', label: 'OGDAMNS' },
  { value: 'Simhosting', label: 'SIMHOSTING' },
  { value: 'Simserver', label: 'SIMSERVER' },
  { value: 'Smeplug', label: 'SMEPLUG' },
  { value: 'Virus1', label: 'VIRUS 1' },
  { value: 'Virus2', label: 'VIRUS 2' },
  { value: 'Virus3', label: 'VIRUS 3' },
  { value: 'Virus4', label: 'VIRUS 4' },
  { value: 'Virus5', label: 'VIRUS 5' },
];

const NETWORKS = [
  { key: 'mtn', label: 'MTN' },
  { key: 'airtel', label: 'Airtel' },
  { key: 'glo', label: 'Glo' },
  { key: 'mobile', label: '9mobile' },
];

const DATA_TYPES = [
  { key: 'sme', label: 'SME (Small & Medium Enterprise)' },
  { key: 'cg', label: 'CG (Corporate Gift)' },
  { key: 'g', label: 'G (Gifting)' },
];

// ----------------------------------------------------------------------

export default function DataSelManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selData, setSelData] = useState<DataSelData>({});
  const [formData, setFormData] = useState<UpdateDataSelRequest>({});

  // Load data selection data
  useEffect(() => {
    loadDataSel();
  }, []);

  const loadDataSel = async () => {
    try {
      setLoading(true);
      const data = await dataSelService.getDataSel();
      
      console.log('🔍 [DataSelManagement] Selection data loaded:', data);
      
      setSelData(data);
      setFormData(data);
    } catch (error: any) {
      console.error('❌ [DataSelManagement] Error loading selection data:', error);
      enqueueSnackbar(error.message || 'Error loading data selection data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleSelectChange = (field: keyof UpdateDataSelRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedData = await dataSelService.updateDataSel(formData);
      
      setSelData(updatedData);
      enqueueSnackbar('Data selection updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [DataSelManagement] Error updating selection data:', error);
      enqueueSnackbar(error.message || 'Error updating data selection data', {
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
            {general?.app_name ? `${general.app_name} - Data Selection Management` : 'Data Selection Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Data Selection Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Data Selection Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Grid container spacing={2}>
                  {[...Array(12)].map((_, index) => (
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
          {general?.app_name ? `${general.app_name} - Data Selection Management` : 'Data Selection Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Data Selection Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Selection Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Data API Selection Configuration
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Configure which API provider to use for each data service. This determines which API will be used when processing data transactions.
            </Alert>

            {/* SME Services */}
            <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
              SME (Small & Medium Enterprise) Services
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {NETWORKS.map((network) => (
                <Grid item xs={12} sm={6} key={`${network.key}_sme`}>
                  <FormControl fullWidth>
                    <InputLabel>{network.label} SME</InputLabel>
                    <Select
                      value={formData[`${network.key}_sme` as keyof UpdateDataSelRequest] || ''}
                      label={`${network.label} SME`}
                      onChange={(e) => handleSelectChange(`${network.key}_sme` as keyof UpdateDataSelRequest, e.target.value)}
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

            {/* CG Services */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              CG (Corporate Gift) Services
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {NETWORKS.map((network) => (
                <Grid item xs={12} sm={6} key={`${network.key}_cg`}>
                  <FormControl fullWidth>
                    <InputLabel>{network.label} CG</InputLabel>
                    <Select
                      value={formData[`${network.key}_cg` as keyof UpdateDataSelRequest] || ''}
                      label={`${network.label} CG`}
                      onChange={(e) => handleSelectChange(`${network.key}_cg` as keyof UpdateDataSelRequest, e.target.value)}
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

            {/* G Services */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              G (Gifting) Services
            </Typography>
            
            <Grid container spacing={2}>
              {NETWORKS.map((network) => (
                <Grid item xs={12} sm={6} key={`${network.key}_g`}>
                  <FormControl fullWidth>
                    <InputLabel>{network.label} G</InputLabel>
                    <Select
                      value={formData[`${network.key}_g` as keyof UpdateDataSelRequest] || ''}
                      label={`${network.label} G`}
                      onChange={(e) => handleSelectChange(`${network.key}_g` as keyof UpdateDataSelRequest, e.target.value)}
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
