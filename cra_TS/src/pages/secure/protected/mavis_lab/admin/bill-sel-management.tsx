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
import { billSelService, BillSelData, UpdateBillSelRequest } from '../../../../../services/admin/bill-sel';

// ----------------------------------------------------------------------

const API_OPTIONS = [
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
  { value: 'Vtpass', label: 'VTPASS' },
];

// ----------------------------------------------------------------------

export default function BillSelManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selData, setSelData] = useState<BillSelData>({});
  const [formData, setFormData] = useState<UpdateBillSelRequest>({});

  // Load bill selection data
  useEffect(() => {
    loadBillSel();
  }, []);

  const loadBillSel = async () => {
    try {
      setLoading(true);
      const data = await billSelService.getBillSel();
      
      console.log('🔍 [BillSelManagement] Selection data loaded:', data);
      
      setSelData(data);
      setFormData(data);
    } catch (error: any) {
      console.error('❌ [BillSelManagement] Error loading selection data:', error);
      enqueueSnackbar(error.message || 'Error loading bill selection data', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleSelectChange = (field: keyof UpdateBillSelRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedData = await billSelService.updateBillSel(formData);
      
      setSelData(updatedData);
      enqueueSnackbar('Bill selection updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('❌ [BillSelManagement] Error updating selection data:', error);
      enqueueSnackbar(error.message || 'Error updating bill selection data', {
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
            {general?.app_name ? `${general.app_name} - Bill Selection Management` : 'Bill Selection Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Bill Selection Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Bill Selection Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={4}>
                    <Skeleton variant="rectangular" height={80} />
                  </Grid>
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
          {general?.app_name ? `${general.app_name} - Bill Selection Management` : 'Bill Selection Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Bill Selection Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Bill Selection Management' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Bill/Electricity API Selection Configuration
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Configure which API provider to use for bill and electricity payments. This determines which API will be used when processing bill transactions.
            </Alert>

            {/* Bill/Electricity Services */}
            <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
              Bill & Electricity Services
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Bill/Electricity Provider</InputLabel>
                  <Select
                    value={formData.bill || ''}
                    label="Bill/Electricity Provider"
                    onChange={(e) => handleSelectChange('bill', e.target.value)}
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
            </Grid>

            {/* API Provider Info */}
            <Card variant="outlined" sx={{ mt: 3, p: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Bill & Electricity Services:
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  • <strong>Electricity Bills:</strong> Power distribution company payments
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • <strong>Utility Bills:</strong> Water, gas, and other utility payments
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • <strong>Other Bills:</strong> Various bill payment services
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
