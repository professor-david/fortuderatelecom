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
  Skeleton,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';

// components
import { useSettingsContext } from '../../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../../components/snackbar';
import Iconify from '../../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../../routes/paths';

// services
import { rechargeCardDumpsService, UpdateRechargeCardDumpRequest } from '../../../../../../services/admin/store-recharge-card';
import { rechargeCardPlansService } from '../../../../../../services/admin/recharge-card-plans';
import { isOn } from '../../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

export default function EditStoreRechargeCardPage() {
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
    return `${PATH_ADMIN.storeRechargeCard}${queryString}`;
  };

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [rechargeCardPlans, setRechargeCardPlans] = useState<any[]>([]);
  const [formData, setFormData] = useState<UpdateRechargeCardDumpRequest>({
    plan_id: 0,
    network: '',
    pin: '',
    serial: '',
    recharge_card_id: '',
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

  // Load recharge card plans for dropdown
  useEffect(() => {
    const loadPlans = async () => {
      try {
        const plans = await rechargeCardPlansService.getRechargeCardPlans();
        console.log('📋 [EditStoreRechargeCard] Loaded plans:', plans);
        setRechargeCardPlans(plans || []);
      } catch (error: any) {
        console.error('❌ [EditStoreRechargeCard] Error loading plans:', error);
        enqueueSnackbar(error.message || 'Error loading recharge card plans', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
      }
    };
    loadPlans();
  }, [enqueueSnackbar]);

  // Load store recharge card data
  useEffect(() => {
    if (id && typeof id === 'string') {
      loadCardData(parseInt(id, 10));
    }
  }, [id]);

  const loadCardData = async (cardId: number) => {
    try {
      setInitialLoading(true);
      const card = await rechargeCardDumpsService.getRechargeCardDump(cardId);
      
      setFormData({
        plan_id: card.id,
        network: card.network || card.plan_network || '',
        pin: card.pin || '',
        serial: card.serial || '',
        recharge_card_id: card.recharge_card_id || '',
        plan_status: isOn(card.plan_status),
      });
    } catch (error: any) {
      console.error('❌ [EditStoreRechargeCard] Error loading card:', error);
      enqueueSnackbar(error.message || 'Error loading store recharge card', {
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
    ? rechargeCardPlans.filter(plan => plan.network?.toUpperCase() === formData.network.toUpperCase())
    : rechargeCardPlans;

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateRechargeCardDumpRequest, value: any) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      
      // If network changes, clear recharge_card_id if it doesn't match the new network
      if (field === 'network') {
        const selectedPlan = rechargeCardPlans.find(p => p.plan_id === newData.recharge_card_id);
        if (selectedPlan && selectedPlan.network?.toUpperCase() !== value.toUpperCase()) {
          newData.recharge_card_id = '';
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
    if (!formData.recharge_card_id) newErrors.recharge_card_id = 'Recharge Card Plan is required';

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
      
      const submitData: UpdateRechargeCardDumpRequest = {
        ...formData,
        plan_status: formData.plan_status
      };

      await rechargeCardDumpsService.updateRechargeCardDump(submitData);
      
      enqueueSnackbar('Store recharge card updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      if (!stayOnPage) {
        // Go back to list with preserved params
        navigate(getReturnUrl());
      }
    } catch (error: any) {
      console.error('❌ [EditStoreRechargeCard] Error updating card:', error);
      enqueueSnackbar(error.message || 'Error updating store recharge card', {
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
            {general?.app_name ? `${general.app_name} - Edit Store Recharge Card` : 'Edit Store Recharge Card'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Edit Store Recharge Card"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Store Recharge Card', href: PATH_ADMIN.storeRechargeCard },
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
          {general?.app_name ? `${general.app_name} - Edit Store Recharge Card` : 'Edit Store Recharge Card'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Edit Store Recharge Card"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Store Recharge Card', href: PATH_ADMIN.storeRechargeCard },
            { name: 'Edit' },
          ]}
        />

        <Box sx={{ mt: 3 }}>
          <Stack spacing={3}>
            <Grid container spacing={3}>
                {/* Network */}
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth error={!!errors.network} required>
                    <InputLabel>Network</InputLabel>
                    <Select
                      value={formData.network}
                      label="Network"
                      onChange={(e) => handleFieldChange('network', e.target.value)}
                    >
                      {networkOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.network && (
                      <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                        {errors.network}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>

                {/* Recharge Card Plan - Filtered by Network */}
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth error={!!errors.recharge_card_id} required disabled={!formData.network || filteredPlans.length === 0}>
                    <InputLabel>Recharge Card Plan</InputLabel>
                    <Select
                      value={formData.recharge_card_id}
                      label="Recharge Card Plan"
                      onChange={(e) => handleFieldChange('recharge_card_id', e.target.value)}
                    >
                      {filteredPlans.length === 0 ? (
                        <MenuItem disabled>
                          {!formData.network ? 'Select a network first' : 'No plans available for this network'}
                        </MenuItem>
                      ) : (
                        filteredPlans.map((plan) => (
                          <MenuItem key={plan.plan_id} value={plan.plan_id}>
                            {plan.name} ({plan.network})
                          </MenuItem>
                        ))
                      )}
                    </Select>
                    {(errors.recharge_card_id || (!formData.network || filteredPlans.length === 0)) && (
                      <Typography variant="caption" color={errors.recharge_card_id ? "error" : "text.secondary"} sx={{ mt: 0.5 }}>
                        {errors.recharge_card_id || (!formData.network ? 'Select a network first' : filteredPlans.length === 0 ? 'No plans available for this network' : rechargeCardPlans.length === 0 ? 'No plans available. Please add recharge card plans first.' : '')}
                      </Typography>
                    )}
                  </FormControl>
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
                  {loading ? 'Updating...' : 'Update Store Recharge Card'}
                </Button>
              </Stack>
          </Stack>
        </Box>
      </Container>
    </>
  );
}

