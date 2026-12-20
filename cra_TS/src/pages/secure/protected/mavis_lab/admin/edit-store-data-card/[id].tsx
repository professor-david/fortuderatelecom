import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
// hooks
import { useSettings } from '../../../../../../hooks/useSettings';

// @mui
import { 
  Container, 
  Typography, 
  Stack, 
  Box, 
  Button, 
  TextField,
  MenuItem,
  Grid,
  Divider,
  Alert,
  CircularProgress,
  FormControlLabel,
  Switch,
  Skeleton
} from '@mui/material';

// components
import { useSettingsContext } from '../../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../../components/snackbar';
import Iconify from '../../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../../routes/paths';

// services
import { dataCardDumpsService, UpdateDataCardDumpRequest } from '../../../../../../services/admin/store-data-card';
import { dataCardPlansService } from '../../../../../../services/admin/data-card-plans';
import { isOn } from '../../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

export default function EditStoreDataCardPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Get return URL from search params for state preservation
  const getReturnUrl = () => {
    const queryString = location.search; // Preserves existing query params
    return `${PATH_ADMIN.storeDataCard}${queryString}`;
  };

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [dataCardPlans, setDataCardPlans] = useState<any[]>([]);
  const [formData, setFormData] = useState<UpdateDataCardDumpRequest>({
    plan_id: 0,
    network: '',
    pin: '',
    serial: '',
    data_card_id: '',
    plan_status: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Network options
  const networkOptions = [
    { value: 'MTN', label: 'MTN' },
    { value: 'AIRTEL', label: 'AIRTEL' },
    { value: 'GLO', label: 'GLO' },
    { value: '9MOBILE', label: '9MOBILE' }
  ];

  // Load data card plans for dropdown
  useEffect(() => {
    const loadPlans = async () => {
      try {
        const plans = await dataCardPlansService.getDataCardPlans();
        console.log('📋 [EditStoreDataCard] Loaded plans:', plans);
        setDataCardPlans(plans);
      } catch (error: any) {
        console.error('❌ [EditStoreDataCard] Error loading plans:', error);
        enqueueSnackbar(error.message || 'Error loading data card plans', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
      }
    };
    loadPlans();
  }, [enqueueSnackbar]);

  // Load store data card data
  useEffect(() => {
    if (id && typeof id === 'string') {
      loadCardData(parseInt(id, 10));
    }
  }, [id]);

  const loadCardData = async (cardId: number) => {
    try {
      setInitialLoading(true);
      const card = await dataCardDumpsService.getDataCardDump(cardId);
      
      setFormData({
        plan_id: card.id,
        network: card.network || card.plan_network || '',
        pin: card.pin || '',
        serial: card.serial || '',
        data_card_id: card.data_card_id || '',
        plan_status: isOn(card.plan_status),
      });
    } catch (error: any) {
      console.error('❌ [EditStoreDataCard] Error loading card:', error);
      enqueueSnackbar(error.message || 'Error loading store data card', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      navigate(getReturnUrl());
    } finally {
      setInitialLoading(false);
    }
  };

  // Filter plans by selected network
  const filteredPlans = formData.network
    ? dataCardPlans.filter(plan => plan.network?.toUpperCase() === formData.network.toUpperCase())
    : dataCardPlans;

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateDataCardDumpRequest, value: any) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      
      // If network changes, clear data_card_id if it doesn't match the new network
      if (field === 'network') {
        const selectedPlan = dataCardPlans.find(p => p.plan_id === newData.data_card_id);
        if (selectedPlan && selectedPlan.network?.toUpperCase() !== value.toUpperCase()) {
          newData.data_card_id = '';
        }
      }
      
      return newData;
    });
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.network) newErrors.network = 'Network is required';
    if (!formData.pin) newErrors.pin = 'PIN is required';
    if (!formData.serial) newErrors.serial = 'Serial is required';
    if (!formData.data_card_id) newErrors.data_card_id = 'Data Card Plan is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (stayOnPage: boolean = false) => {
    if (!validateForm()) {
      enqueueSnackbar('Please fix the errors in the form', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setLoading(true);
      
      const submitData: UpdateDataCardDumpRequest = {
        ...formData,
        plan_status: formData.plan_status
      };

      await dataCardDumpsService.updateDataCardDump(submitData);
      
      enqueueSnackbar('Store data card updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      if (!stayOnPage) {
        // Go back to list with preserved params
        navigate(getReturnUrl());
      }
    } catch (error: any) {
      console.error('❌ [EditStoreDataCard] Error updating card:', error);
      enqueueSnackbar(error.message || 'Error updating store data card', {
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
            {general?.app_name ? `${general.app_name} - Edit Store Data Card` : 'Edit Store Data Card'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Edit Store Data Card"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Store Data Card', href: PATH_ADMIN.storeDataCard },
              { name: 'Edit' },
            ]}
          />

          <Box sx={{ mt: 3 }}>
            <Stack spacing={3}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="rectangular" height={400} />
            </Stack>
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Edit Store Data Card` : 'Edit Store Data Card'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Edit Store Data Card"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Store Data Card', href: PATH_ADMIN.storeDataCard },
            { name: 'Edit' },
          ]}
        />

        <Box sx={{ mt: 3 }}>
          <Stack spacing={3}>
            <Grid container spacing={3}>
                {/* Network */}
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    fullWidth
                    label="Network"
                    select
                    value={formData.network}
                    onChange={(e) => handleFieldChange('network', e.target.value)}
                    error={!!errors.network}
                    helperText={errors.network}
                    required
                  >
                    {networkOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                {/* Data Card Plan - Filtered by Network */}
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    fullWidth
                    label="Data Card Plan"
                    select
                    value={formData.data_card_id}
                    onChange={(e) => handleFieldChange('data_card_id', e.target.value)}
                    error={!!errors.data_card_id}
                    helperText={errors.data_card_id || (!formData.network ? 'Select a network first' : filteredPlans.length === 0 ? 'No plans available for this network' : dataCardPlans.length === 0 ? 'No plans available. Please add data card plans first.' : '')}
                    required
                    disabled={!formData.network || filteredPlans.length === 0}
                  >
                    {filteredPlans.length === 0 ? (
                      <MenuItem disabled>
                        {!formData.network ? 'Select a network first' : 'No plans available for this network'}
                      </MenuItem>
                    ) : (
                      filteredPlans.map((plan) => (
                        <MenuItem key={plan.plan_id} value={plan.plan_id}>
                          {plan.name} {plan.plan_size} ({plan.network}) - {plan.plan_type}
                        </MenuItem>
                      ))
                    )}
                  </TextField>
                </Grid>

                {/* PIN */}
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    fullWidth
                    label="PIN"
                    value={formData.pin}
                    onChange={(e) => handleFieldChange('pin', e.target.value)}
                    error={!!errors.pin}
                    helperText={errors.pin}
                    required
                    sx={{ fontFamily: 'monospace' }}
                  />
                </Grid>

                {/* Serial */}
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    fullWidth
                    label="Serial Number"
                    value={formData.serial}
                    onChange={(e) => handleFieldChange('serial', e.target.value)}
                    error={!!errors.serial}
                    helperText={errors.serial}
                    required
                    sx={{ fontFamily: 'monospace' }}
                  />
                </Grid>

                {/* Plan Status */}
                <Grid item xs={12} sm={6} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.plan_status}
                        onChange={(e) => handleFieldChange('plan_status', e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Plan Status (Active)"
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    Active = bought/unavailable, Inactive = not bought/available
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Action Buttons */}
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={() => navigate(getReturnUrl())}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={() => handleSubmit(false)}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:checkmark-fill" />}
                >
                  {loading ? 'Updating...' : 'Update Store Data Card'}
                </Button>
              </Stack>
          </Stack>
        </Box>
      </Container>
    </>
  );
}

