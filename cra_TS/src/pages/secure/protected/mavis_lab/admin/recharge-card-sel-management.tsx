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
import { rechargeCardSelService, RechargeCardSelData, UpdateRechargeCardSelRequest } from '../../../../../services/admin/recharge-card-sel';

// ----------------------------------------------------------------------

const API_OPTIONS = [
  { value: 'Adex1', label: 'ADEX 1' },
  { value: 'Adex2', label: 'ADEX 2' },
  { value: 'Adex3', label: 'ADEX 3' },
  { value: 'Adex4', label: 'ADEX 4' },
  { value: 'Adex5', label: 'ADEX 5' },
  { value: 'Free1', label: 'FREE 1' },
  { value: 'Free2', label: 'FREE 2' },
  { value: 'Free3', label: 'FREE 3' },
  { value: 'Msorg1', label: 'MSORG 1' },
  { value: 'Msorg2', label: 'MSORG 2' },
  { value: 'Msorg3', label: 'MSORG 3' },
  { value: 'Msorg4', label: 'MSORG 4' },
  { value: 'Msorg5', label: 'MSORG 5' },
  { value: 'Self', label: 'SELF/MANUAL' },
];

const NETWORKS = [
  { key: 'mtn', label: 'MTN' },
  { key: 'airtel', label: 'Airtel' },
  { key: 'glo', label: 'Glo' },
  { key: 'mobile', label: '9mobile' },
];

// ----------------------------------------------------------------------

export default function RechargeCardSelManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selData, setSelData] = useState<RechargeCardSelData>({});
  const [formData, setFormData] = useState<UpdateRechargeCardSelRequest>({});

  // Load recharge card selection data
  useEffect(() => {
    loadRechargeCardSel();
  }, []);

  const loadRechargeCardSel = async () => {
    try {
      setLoading(true);
      const data = await rechargeCardSelService.getRechargeCardSel();
      
      console.log('🔍 [RechargeCardSelManagement] Selection data loaded:', data);
      
      setSelData(data);
      setFormData(data);
    } catch (error: any) {
      console.error('❌ [RechargeCardSelManagement] Error loading selection data:', error);
      enqueueSnackbar(error.message || 'Error loading recharge card selection data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleSelectChange = (field: keyof UpdateRechargeCardSelRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedData = await rechargeCardSelService.updateRechargeCardSel(formData);
      
      setSelData(updatedData);
      enqueueSnackbar('Recharge card selection updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [RechargeCardSelManagement] Error updating selection data:', error);
      enqueueSnackbar(error.message || 'Error updating recharge card selection data', {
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
            {general?.app_name ? `${general.app_name} - Recharge Card Selection Management` : 'Recharge Card Selection Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Recharge Card Selection Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Recharge Card Selection Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Grid container spacing={2}>
                  {[...Array(4)].map((_, index) => (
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
          {general?.app_name ? `${general.app_name} - Recharge Card Selection Management` : 'Recharge Card Selection Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Recharge Card Selection Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Recharge Card Selection Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Recharge Card API Selection Configuration
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Configure which API provider to use for each network's recharge card service. This determines which API will be used when processing recharge card transactions.
            </Alert>

            {/* Network API Selection */}
            <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
              Network API Selection
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {NETWORKS.map((network) => (
                <Grid item xs={12} sm={6} key={network.key}>
                  <FormControl fullWidth>
                    <InputLabel>{network.label}</InputLabel>
                    <Select
                      value={formData[network.key as keyof UpdateRechargeCardSelRequest] || ''}
                      label={network.label}
                      onChange={(e) => handleSelectChange(network.key as keyof UpdateRechargeCardSelRequest, e.target.value)}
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
                Recharge Card Service Information:
              </Typography>
              <Stack spacing={1}>
                
                <Typography variant="body2" color="text.secondary">
                  • <strong>Network Selection:</strong> Choose which API provider to use for each network's recharge card service
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • <strong>Self:</strong> Take the pin and serial from the database and send it to the user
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

