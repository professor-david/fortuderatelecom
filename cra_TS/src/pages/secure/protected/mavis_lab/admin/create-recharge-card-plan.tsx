import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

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
  Switch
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
import { rechargeCardPlansService, CreateRechargeCardPlanRequest } from '../../../../../services/admin/recharge-card-plans';

// ----------------------------------------------------------------------

export default function CreateRechargeCardPlanPage() {
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateRechargeCardPlanRequest>({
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

  // Network options
  const networkOptions = [
    { value: 'MTN', label: 'MTN' },
    { value: 'AIRTEL', label: 'AIRTEL' },
    { value: 'GLO', label: 'GLO' },
    { value: '9MOBILE', label: '9MOBILE' }
  ];

  // Load pin options
  const loadPinOptions = [
    { value: '*311*', label: '*311*' },
    { value: '*311#', label: '*311#' },
    { value: '*311*PIN#', label: '*311*PIN#' },
    { value: '*311*PIN*AMOUNT#', label: '*311*PIN*AMOUNT#' },
    { value: '*123*PIN#', label: '*123*PIN#' },
    { value: '*123*PIN*AMOUNT#', label: '*123*PIN*AMOUNT#' },
    { value: '*456*PIN#', label: '*456*PIN#' },
    { value: '*456*PIN*AMOUNT#', label: '*456*PIN*AMOUNT#' },
    { value: '*789*PIN#', label: '*789*PIN#' },
    { value: '*789*PIN*AMOUNT#', label: '*789*PIN*AMOUNT#' }
  ];

  // Handle input changes
  const handleInputChange = (field: keyof CreateRechargeCardPlanRequest, value: any) => {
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
    if (!formData.check_balance) newErrors.check_balance = 'Check balance is required';

    // Validate numeric fields
    const numericFields = ['smart', 'agent', 'awuf', 'special', 'api'];
    numericFields.forEach(field => {
      const value = formData[field as keyof CreateRechargeCardPlanRequest];
      if (value && isNaN(Number(value))) {
        newErrors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} must be a number`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      enqueueSnackbar('Please fill in all required fields correctly', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setLoading(true);
      console.log('📝 [CreateRechargeCardPlan] Creating plan:', formData);

      await rechargeCardPlansService.createRechargeCardPlan(formData);

      enqueueSnackbar('Recharge card plan created successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      navigate(PATH_ADMIN.rechargeCardPlans);
    } catch (error: any) {
      console.error('❌ [CreateRechargeCardPlan] Error creating plan:', error);

      let errorMessage = 'Failed to create recharge card plan';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      enqueueSnackbar(errorMessage, {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Create Recharge Card Plan` : 'Create Recharge Card Plan'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Create Recharge Card Plan"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Recharge Card Plans', href: PATH_ADMIN.rechargeCardPlans },
            { name: 'Create' },
          ]}
        />

        <Box sx={{ mt: 3 }}>
          <Grid container spacing={3}>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Network"
                  select
                  value={formData.network}
                  onChange={(e) => handleInputChange('network', e.target.value)}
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

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Plan Name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  error={!!errors.name}
                  helperText={errors.name}
                  placeholder="e.g., MTN Recharge Card N100"
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Load PIN"
                  select
                  value={formData.load_pin}
                  onChange={(e) => handleInputChange('load_pin', e.target.value)}
                  error={!!errors.load_pin}
                  helperText={errors.load_pin}
                  required
                >
                  {loadPinOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Check Balance"
                  value={formData.check_balance}
                  onChange={(e) => handleInputChange('check_balance', e.target.value)}
                  error={!!errors.check_balance}
                  helperText={errors.check_balance}
                  placeholder="e.g., *556#"
                  required
                />
              </Grid>

              {/* Pricing Information */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mb: 2, mt: 2, fontWeight: 'bold' }}>
                  Pricing Information (₦)
                </Typography>
                <Divider sx={{ mb: 3 }} />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Smart Price"
                  type="number"
                  value={formData.smart}
                  onChange={(e) => handleInputChange('smart', e.target.value)}
                  error={!!errors.smart}
                  helperText={errors.smart}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="AWUF Price"
                  type="number"
                  value={formData.awuf}
                  onChange={(e) => handleInputChange('awuf', e.target.value)}
                  error={!!errors.awuf}
                  helperText={errors.awuf}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Agent Price"
                  type="number"
                  value={formData.agent}
                  onChange={(e) => handleInputChange('agent', e.target.value)}
                  error={!!errors.agent}
                  helperText={errors.agent}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Special Price"
                  type="number"
                  value={formData.special}
                  onChange={(e) => handleInputChange('special', e.target.value)}
                  error={!!errors.special}
                  helperText={errors.special}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="API Price"
                  type="number"
                  value={formData.api}
                  onChange={(e) => handleInputChange('api', e.target.value)}
                  error={!!errors.api}
                  helperText={errors.api}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.plan_status}
                      onChange={(e) => handleInputChange('plan_status', e.target.checked)}
                    />
                  }
                  label="Active Plan"
                />
              </Grid>

              {/* Optional API Fields */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mb: 2, mt: 2, fontWeight: 'bold' }}>
                  API Fields
                </Typography>
                <Divider sx={{ mb: 3 }} />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 1"
                  value={formData.adex1}
                  onChange={(e) => handleInputChange('adex1', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 2"
                  value={formData.adex2}
                  onChange={(e) => handleInputChange('adex2', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 3"
                  value={formData.adex3}
                  onChange={(e) => handleInputChange('adex3', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 4"
                  value={formData.adex4}
                  onChange={(e) => handleInputChange('adex4', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ADEX 5"
                  value={formData.adex5}
                  onChange={(e) => handleInputChange('adex5', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 1"
                  value={formData.msorg1}
                  onChange={(e) => handleInputChange('msorg1', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 2"
                  value={formData.msorg2}
                  onChange={(e) => handleInputChange('msorg2', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 3"
                  value={formData.msorg3}
                  onChange={(e) => handleInputChange('msorg3', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 4"
                  value={formData.msorg4}
                  onChange={(e) => handleInputChange('msorg4', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="MSORG 5"
                  value={formData.msorg5}
                  onChange={(e) => handleInputChange('msorg5', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="FREE 1"
                  value={formData.free1}
                  onChange={(e) => handleInputChange('free1', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="FREE 2"
                  value={formData.free2}
                  onChange={(e) => handleInputChange('free2', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="FREE 3"
                  value={formData.free3}
                  onChange={(e) => handleInputChange('free3', e.target.value)}
                />
              </Grid>
            </Grid>

            {/* Submit Buttons */}
            <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
              <Button
                variant="outlined"
                onClick={() => navigate(PATH_ADMIN.rechargeCardPlans)}
                disabled={loading}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:plus-fill" />}
              >
                {loading ? 'Creating...' : 'Create Plan'}
              </Button>
            </Stack>
        </Box>
      </Container>
    </>
  );
}
