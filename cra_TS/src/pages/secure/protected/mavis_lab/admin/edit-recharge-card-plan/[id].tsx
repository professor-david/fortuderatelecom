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
  FormControl,
  InputLabel,
  Select,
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
import { rechargeCardPlansService, UpdateRechargeCardPlanRequest } from '../../../../../../services/admin/recharge-card-plans';

// ----------------------------------------------------------------------

export default function EditRechargeCardPlanPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Function to get return URL with preserved query params
  const getReturnUrl = () => {
    const queryString = location.search; // Preserves existing query params
    return `${PATH_ADMIN.rechargeCardPlans}${queryString}`;
  };

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [formData, setFormData] = useState<UpdateRechargeCardPlanRequest>({
    plan_id: '',
    network: '',
    load_pin: '',
    name: '',
    smart: '',
    agent: '',
    awuf: '',
    special: '',
    api: '',
    check_balance: '',
    plan_status: true,
    // Optional API fields
    adex1: '',
    adex2: '',
    adex3: '',
    adex4: '',
    adex5: '',
    msorg1: '',
    msorg2: '',
    msorg3: '',
    msorg4: '',
    msorg5: '',
    free1: '',
    free2: '',
    free3: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Plan type options
  const planTypeOptions = [
    { value: 'GIFTING', label: 'GIFTING' },
    { value: 'SME', label: 'SME' },
    { value: 'COOPERATE GIFTING', label: 'COOPERATE GIFTING' },
    { value: 'DIRECT', label: 'DIRECT' }
  ];

  // Load plan data
  useEffect(() => {
    if (id) {
      loadPlanData(id);
    }
  }, [id]);

  const loadPlanData = async (planId: string) => {
    try {
      setInitialLoading(true);
      const plan = await rechargeCardPlansService.getRechargeCardPlan(planId);

      setFormData({
        plan_id: plan.plan_id,
        network: plan.network,
        load_pin: plan.load_pin,
        name: plan.name,
        smart: plan.smart,
        agent: plan.agent,
        awuf: plan.awuf,
        special: plan.special,
        api: plan.api,
        check_balance: plan.check_balance || '',
        plan_status: String(plan.plan_status) === "1" || Number(plan.plan_status) === 1,
        adex1: plan.adex1 || '',
        adex2: plan.adex2 || '',
        adex3: plan.adex3 || '',
        adex4: plan.adex4 || '',
        adex5: plan.adex5 || '',
        msorg1: plan.msorg1 || '',
        msorg2: plan.msorg2 || '',
        msorg3: plan.msorg3 || '',
        msorg4: plan.msorg4 || '',
        msorg5: plan.msorg5 || '',
        free1: plan.free1 || '',
        free2: plan.free2 || '',
        free3: plan.free3 || ''
      });
    } catch (error: any) {
      console.error('❌ [EditRechargeCardPlan] Error loading plan:', error);
      enqueueSnackbar(error.message || 'Error loading recharge card plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      navigate(getReturnUrl());
    } finally {
      setInitialLoading(false);
    }
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateRechargeCardPlanRequest, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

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
    if (!formData.load_pin) newErrors.load_pin = 'Load PIN is required';
    if (!formData.name) newErrors.name = 'Plan name is required';
    if (!formData.smart) newErrors.smart = 'Smart price is required';
    if (!formData.agent) newErrors.agent = 'Agent price is required';
    if (!formData.awuf) newErrors.awuf = 'AWUF price is required';
    if (!formData.special) newErrors.special = 'Special price is required';
    if (!formData.api) newErrors.api = 'API price is required';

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

      // Convert string numbers to proper format
      // plan_status: backend accepts boolean or 1/0, converts to 1 (active) or 0 (inactive)
      // Ensure plan_status is preserved as boolean (true = active, false = inactive)
      const submitData = {
        ...formData,
        smart: parseFloat(formData.smart || '0').toString(),
        agent: parseFloat(formData.agent || '0').toString(),
        awuf: parseFloat(formData.awuf || '0').toString(),
        special: parseFloat(formData.special || '0').toString(),
        api: parseFloat(formData.api || '0').toString(),
        plan_status: Boolean(formData.plan_status) // Ensure it's a boolean
      };

      await rechargeCardPlansService.updateRechargeCardPlan(submitData);

      enqueueSnackbar('Recharge card plan updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      if (!stayOnPage) {
        // Go back to list with preserved params
        navigate(getReturnUrl());
      }
    } catch (error: any) {
      console.error('❌ [EditRechargeCardPlan] Error updating plan:', error);
      enqueueSnackbar(error.message || 'Error updating recharge card plan', {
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
            {general?.app_name ? `${general.app_name} - Edit Recharge Card Plan` : 'Edit Recharge Card Plan'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Edit Recharge Card Plan"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Recharge Card Plans', href: PATH_ADMIN.rechargeCardPlans },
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
          {general?.app_name ? `${general.app_name} - Edit Recharge Card Plan` : 'Edit Recharge Card Plan'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Edit Recharge Card Plan"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Recharge Card Plans', href: PATH_ADMIN.rechargeCardPlans },
            { name: 'Edit' },
          ]}
        />

        <Box sx={{ mt: 3 }}>
          <Grid container spacing={3}>
              {/* Network */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Network"
                  value={formData.network}
                  onChange={(e) => handleFieldChange('network', e.target.value)}
                  error={!!errors.network}
                  helperText={errors.network}
                />
              </Grid>

              {/* Load PIN */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Load PIN"
                  value={formData.load_pin}
                  onChange={(e) => handleFieldChange('load_pin', e.target.value)}
                  error={!!errors.load_pin}
                  helperText={errors.load_pin}
                />
              </Grid>

              {/* Plan Name */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Plan Name"
                  value={formData.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  error={!!errors.name}
                  helperText={errors.name}
                />
              </Grid>

            </Grid>

            <Divider sx={{ my: 3 }} />

            <Grid container spacing={3}>
              {/* Smart Price */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Smart Price (₦)"
                  type="number"
                  value={formData.smart}
                  onChange={(e) => handleFieldChange('smart', e.target.value)}
                  error={!!errors.smart}
                  helperText={errors.smart}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>₦</Typography>
                  }}
                />
              </Grid>

              {/* Agent Price */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Agent Price (₦)"
                  type="number"
                  value={formData.agent}
                  onChange={(e) => handleFieldChange('agent', e.target.value)}
                  error={!!errors.agent}
                  helperText={errors.agent}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>₦</Typography>
                  }}
                />
              </Grid>

              {/* AWUF Price */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="AWUF Price (₦)"
                  type="number"
                  value={formData.awuf}
                  onChange={(e) => handleFieldChange('awuf', e.target.value)}
                  error={!!errors.awuf}
                  helperText={errors.awuf}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>₦</Typography>
                  }}
                />
              </Grid>

              {/* Special Price */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Special Price (₦)"
                  type="number"
                  value={formData.special}
                  onChange={(e) => handleFieldChange('special', e.target.value)}
                  error={!!errors.special}
                  helperText={errors.special}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>₦</Typography>
                  }}
                />
              </Grid>

              {/* API Price */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="API Price (₦)"
                  type="number"
                  value={formData.api}
                  onChange={(e) => handleFieldChange('api', e.target.value)}
                  error={!!errors.api}
                  helperText={errors.api}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>₦</Typography>
                  }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* API Fields */}
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                  API Fields
                </Typography>
                <Divider sx={{ mb: 3 }} />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 1"
                  value={formData.adex1 || ''}
                  onChange={(e) => handleFieldChange('adex1', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 2"
                  value={formData.adex2 || ''}
                  onChange={(e) => handleFieldChange('adex2', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 3"
                  value={formData.adex3 || ''}
                  onChange={(e) => handleFieldChange('adex3', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 4"
                  value={formData.adex4 || ''}
                  onChange={(e) => handleFieldChange('adex4', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 5"
                  value={formData.adex5 || ''}
                  onChange={(e) => handleFieldChange('adex5', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 1"
                  value={formData.msorg1 || ''}
                  onChange={(e) => handleFieldChange('msorg1', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 2"
                  value={formData.msorg2 || ''}
                  onChange={(e) => handleFieldChange('msorg2', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 3"
                  value={formData.msorg3 || ''}
                  onChange={(e) => handleFieldChange('msorg3', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 4"
                  value={formData.msorg4 || ''}
                  onChange={(e) => handleFieldChange('msorg4', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 5"
                  value={formData.msorg5 || ''}
                  onChange={(e) => handleFieldChange('msorg5', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="FREE 1"
                  value={formData.free1 || ''}
                  onChange={(e) => handleFieldChange('free1', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="FREE 2"
                  value={formData.free2 || ''}
                  onChange={(e) => handleFieldChange('free2', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="FREE 3"
                  value={formData.free3 || ''}
                  onChange={(e) => handleFieldChange('free3', e.target.value)}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* Plan Status */}
            <Box sx={{ mb: 3 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.plan_status}
                    onChange={(e) => handleFieldChange('plan_status', e.target.checked)}
                  />
                }
                label="Plan Status (Active)"
              />
            </Box>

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
                onClick={() => navigate(getReturnUrl())}
                disabled={loading}
                sx={{
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                onClick={() => handleSubmit(true)}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:edit-fill" />}
                sx={{
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                Update & Stay
              </Button>

              <Button
                variant="contained"
                onClick={() => handleSubmit(false)}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:edit-fill" />}
                sx={{
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                Update & Return
              </Button>
            </Stack>
        </Box>
      </Container>
    </>
  );
}
