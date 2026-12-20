import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
// hooks
import { useSettings } from '../../../../../../hooks/useSettings';

// @mui
import { 
  Container, 
  Typography, 
  Stack, 
  Card, 
  Box, 
  Button, 
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Grid,
  Divider,
  Alert,
  CircularProgress,
  Skeleton
} from '@mui/material';

// components
import { useSettingsContext } from '../../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../../components/snackbar';

// routes
import { PATH_ADMIN } from '../../../../../../routes/paths';

// api
import { useAuthContext } from '../../../../../../auth/useAuthContext';

// icons
import Iconify from '../../../../../../components/iconify';

// services
import { cablePlansService, CablePlan } from '../../../../../../services/admin/cable-plans';
import { isOn } from '../../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function EditCablePlanPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Get return URL from search params for state preservation
  const returnTo = searchParams.get('returnTo');

  // Debug: Log returnTo value
  useEffect(() => {
    if (returnTo) {
      console.log('🔙 [EditCablePlan] ReturnTo URL:', returnTo);
      console.log('🔙 [EditCablePlan] Decoded:', decodeURIComponent(returnTo));
    }
  }, [returnTo]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cablePlan, setCablePlan] = useState<CablePlan | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    cable_name: '',
    plan_name: '',
    plan_price: '',
    plan_id: '',
    plan_status: true, // true = active, false = inactive
    // API fields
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
    vtpass: '',
    ncwallet: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Cable providers
  const cableProviders = [
    { value: 'DSTV', label: 'DSTV' },
    { value: 'GOTV', label: 'GOTV' },
    { value: 'STARTIME', label: 'STARTIME' }
  ];

  // Fetch cable plan data
  useEffect(() => {
    const fetchCablePlan = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const planId = parseInt(id as string, 10);
        const response = await cablePlansService.getCablePlan(planId);
        console.log('📊 [EditCablePlan] Fetched plan:', response);
        
        setCablePlan(response);
        
        // Populate form data
        setFormData({
          cable_name: response.cable_name || '',
          plan_name: response.plan_name || '',
          plan_price: response.plan_price || '',
          plan_id: response.plan_id?.toString() || '',
          plan_status: isOn(response.plan_status),
          // API fields
          adex1: response.adex1 || '',
          adex2: response.adex2 || '',
          adex3: response.adex3 || '',
          adex4: response.adex4 || '',
          adex5: response.adex5 || '',
          msorg1: response.msorg1 || '',
          msorg2: response.msorg2 || '',
          msorg3: response.msorg3 || '',
          msorg4: response.msorg4 || '',
          msorg5: response.msorg5 || '',
          vtpass: response.vtpass || '',
          ncwallet: response.ncwallet || ''
        });
      } catch (error: any) {
        console.error('Error fetching cable plan:', error);
        enqueueSnackbar(error.message || 'Error fetching cable plan', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        navigate(returnTo || PATH_ADMIN.cablePlans);
      } finally {
        setLoading(false);
      }
    };

    fetchCablePlan();
  }, [id, enqueueSnackbar, navigate]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.cable_name.trim()) {
      newErrors.cable_name = 'Cable provider is required';
    }

    if (!formData.plan_name.trim()) {
      newErrors.plan_name = 'Plan name is required';
    }

    if (!formData.plan_price.trim()) {
      newErrors.plan_price = 'Plan price is required';
    } else if (isNaN(Number(formData.plan_price)) || Number(formData.plan_price) <= 0) {
      newErrors.plan_price = 'Plan price must be a valid positive number';
    }

    if (!formData.plan_id.trim()) {
      newErrors.plan_id = 'Plan ID is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdatePlan = async () => {
    if (!validateForm()) {
      enqueueSnackbar('Please fix the errors in the form', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setSubmitting(true);

      const planData = {
        id: parseInt(id as string, 10),
        ...formData,
        plan_status: formData.plan_status ? 1 : 0,
        plan_price: formData.plan_price.toString()
      };

      console.log('🔍 [EditCablePlan] Updating cable plan:', planData);

      await cablePlansService.updateCablePlan(planData);

      enqueueSnackbar('Cable plan updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Redirect to cable plans list with preserved state
      if (returnTo) {
        navigate(decodeURIComponent(returnTo));
      } else {
        navigate(PATH_ADMIN.cablePlans);
      }

    } catch (error: any) {
      console.error('Error updating cable plan:', error);
      enqueueSnackbar(error.message || 'Error updating cable plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateAndStay = async () => {
    if (!validateForm()) {
      enqueueSnackbar('Please fix the errors in the form', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setSubmitting(true);

      const planData = {
        id: parseInt(id as string, 10),
        ...formData,
        plan_status: formData.plan_status ? 1 : 0,
        plan_price: formData.plan_price.toString()
      };

      console.log('🔍 [EditCablePlan] Updating cable plan and staying:', planData);

      await cablePlansService.updateCablePlan(planData);

      enqueueSnackbar('Cable plan updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Refresh the data
      const response = await cablePlansService.getCablePlan(parseInt(id as string, 10));
      setCablePlan(response);
      
      setFormData({
        cable_name: response.cable_name || '',
        plan_name: response.plan_name || '',
        plan_price: response.plan_price || '',
        plan_id: response.plan_id?.toString() || '',
        plan_status: isOn(response.plan_status),
        // API fields
        adex1: response.adex1 || '',
        adex2: response.adex2 || '',
        adex3: response.adex3 || '',
        adex4: response.adex4 || '',
        adex5: response.adex5 || '',
        msorg1: response.msorg1 || '',
        msorg2: response.msorg2 || '',
        msorg3: response.msorg3 || '',
        msorg4: response.msorg4 || '',
        msorg5: response.msorg5 || '',
        vtpass: response.vtpass || '',
        ncwallet: response.ncwallet || ''
      });

    } catch (error: any) {
      console.error('Error updating cable plan:', error);
      enqueueSnackbar(error.message || 'Error updating cable plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Use returnTo if available, otherwise go to default cable plans page
    if (returnTo) {
      const decodedUrl = decodeURIComponent(returnTo);
      console.log('🔙 [EditCablePlan] Canceling - Navigating to:', decodedUrl);
      navigate(decodedUrl);
    } else {
      console.log('🔙 [EditCablePlan] No returnTo - Navigating to default');
      navigate(PATH_ADMIN.cablePlans);
    }
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Edit Cable Plan` : 'Edit Cable Plan'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Edit Cable Plan"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Cable Plans', href: PATH_ADMIN.cablePlans },
              { name: 'Edit' },
            ]}
          />

          <Card sx={{ p: 3, mt: 3 }}>
            <Stack spacing={3}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="rectangular" height={400} />
            </Stack>
          </Card>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Edit Cable Plan` : 'Edit Cable Plan'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Edit Cable Plan"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Cable Plans', href: PATH_ADMIN.cablePlans },
            { name: 'Edit' },
          ]}
          action={
            <Button
              variant="outlined"
              onClick={handleCancel}
              startIcon={<Iconify icon="eva:arrow-back-fill" />}
            >
              Back to List
            </Button>
          }
        />

        <Card sx={{ p: 3, mt: 3 }}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Cable Plan Information
          </Typography>

          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, color: 'text.secondary' }}>
                Basic Information
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.cable_name}>
                <InputLabel>Cable Provider *</InputLabel>
                <Select
                  value={formData.cable_name}
                  onChange={(e) => handleInputChange('cable_name', e.target.value)}
                  label="Cable Provider *"
                >
                  {cableProviders.map((provider) => (
                    <MenuItem key={provider.value} value={provider.value}>
                      {provider.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.cable_name && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                    {errors.cable_name}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Plan Name *"
                value={formData.plan_name}
                onChange={(e) => handleInputChange('plan_name', e.target.value)}
                error={!!errors.plan_name}
                helperText={errors.plan_name}
                placeholder="e.g., Premium, Compact, etc."
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Plan Price (₦) *"
                value={formData.plan_price}
                onChange={(e) => handleInputChange('plan_price', e.target.value)}
                error={!!errors.plan_price}
                helperText={errors.plan_price}
                placeholder="e.g., 24500"
                type="number"
                inputProps={{ min: 0 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Plan ID *"
                value={formData.plan_id}
                onChange={(e) => handleInputChange('plan_id', e.target.value)}
                error={!!errors.plan_id}
                helperText={errors.plan_id}
                placeholder="e.g., DSTV1, GOTV2, etc."
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.plan_status}
                    onChange={(e) => handleInputChange('plan_status', e.target.checked)}
                  />
                }
                label="Plan Status (Active)"
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" sx={{ mb: 2, color: 'text.secondary' }}>
                API Configuration (Optional)
              </Typography>
            </Grid>

            {/* ADEX API Fields */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
                ADEX API
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 1"
                value={formData.adex1}
                onChange={(e) => handleInputChange('adex1', e.target.value)}
                placeholder="ADEX 1 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 2"
                value={formData.adex2}
                onChange={(e) => handleInputChange('adex2', e.target.value)}
                placeholder="ADEX 2 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 3"
                value={formData.adex3}
                onChange={(e) => handleInputChange('adex3', e.target.value)}
                placeholder="ADEX 3 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 4"
                value={formData.adex4}
                onChange={(e) => handleInputChange('adex4', e.target.value)}
                placeholder="ADEX 4 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 5"
                value={formData.adex5}
                onChange={(e) => handleInputChange('adex5', e.target.value)}
                placeholder="ADEX 5 API ID"
              />
            </Grid>

            {/* MSORG API Fields */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ mb: 1, mt: 2, color: 'text.secondary' }}>
                MSORG API
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 1"
                value={formData.msorg1}
                onChange={(e) => handleInputChange('msorg1', e.target.value)}
                placeholder="MSORG 1 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 2"
                value={formData.msorg2}
                onChange={(e) => handleInputChange('msorg2', e.target.value)}
                placeholder="MSORG 2 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 3"
                value={formData.msorg3}
                onChange={(e) => handleInputChange('msorg3', e.target.value)}
                placeholder="MSORG 3 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 4"
                value={formData.msorg4}
                onChange={(e) => handleInputChange('msorg4', e.target.value)}
                placeholder="MSORG 4 API ID"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 5"
                value={formData.msorg5}
                onChange={(e) => handleInputChange('msorg5', e.target.value)}
                placeholder="MSORG 5 API ID"
              />
            </Grid>

            {/* VTPASS API */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="VTPASS"
                value={formData.vtpass}
                onChange={(e) => handleInputChange('vtpass', e.target.value)}
                placeholder="VTPASS API ID"
              />
            </Grid>

            {/* NCWallet API */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="NCWallet"
                value={formData.ncwallet}
                onChange={(e) => handleInputChange('ncwallet', e.target.value)}
                placeholder="NCWallet API ID"
              />
            </Grid>
          </Grid>

          {/* Action Buttons */}
          <Box sx={{ 
            mt: 4, 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2, 
            justifyContent: 'flex-end',
            alignItems: { xs: 'stretch', sm: 'center' }
          }}>
            <Button
              variant="outlined"
              onClick={handleCancel}
              disabled={submitting}
              size="large"
              sx={{ 
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              Cancel
            </Button>
            <Button
              variant="outlined"
              onClick={handleUpdateAndStay}
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={20} /> : <Iconify icon="eva:edit-fill" />}
              size="large"
              sx={{ 
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              {submitting ? 'Updating...' : 'Update & Stay'}
            </Button>
            <Button
              variant="contained"
              onClick={handleUpdatePlan}
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={20} /> : <Iconify icon="eva:edit-fill" />}
              size="large"
              sx={{ 
                width: { xs: '100%', sm: 'auto' },
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              }}
            >
              {submitting ? 'Updating...' : 'Update & Return'}
            </Button>
          </Box>
        </Card>
      </Container>
    </>
  );
}
