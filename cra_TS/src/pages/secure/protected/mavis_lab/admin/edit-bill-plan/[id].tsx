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
  Skeleton,
  RadioGroup,
  Radio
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
import { billPlansService, BillPlan } from '../../../../../../services/admin/bill-plans';
import { isOn } from '../../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function EditBillPlanPage() {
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
      console.log('🔙 [EditBillPlan] ReturnTo URL:', returnTo);
      console.log('🔙 [EditBillPlan] Decoded:', decodeURIComponent(returnTo));
    }
  }, [returnTo]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [billPlan, setBillPlan] = useState<BillPlan | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    disco_name: '',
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
  const [discoInputType, setDiscoInputType] = useState<'dropdown' | 'custom'>('dropdown');

  // Disco providers
  const discoProviders = [
    { value: 'Ikeja Electric (IKEDC)', label: 'Ikeja Electric (IKEDC)' },
    { value: 'Eko Electricity (EKEDC)', label: 'Eko Electricity (EKEDC)' },
    { value: 'Abuja Electricity (AEDC)', label: 'Abuja Electricity (AEDC)' },
    { value: 'Kano Electricity (KEDCO)', label: 'Kano Electricity (KEDCO)' },
    { value: 'Port Harcourt Electricity (PHED)', label: 'Port Harcourt Electricity (PHED)' },
    { value: 'Enugu Electricity (EEDC)', label: 'Enugu Electricity (EEDC)' },
    { value: 'Jos Electricity (JEDC)', label: 'Jos Electricity (JEDC)' },
    { value: 'Kaduna Electricity (KAEDCO)', label: 'Kaduna Electricity (KAEDCO)' },
    { value: 'Ibadan Electricity (IBEDC)', label: 'Ibadan Electricity (IBEDC)' },
    { value: 'Benin Electricity (BEDC)', label: 'Benin Electricity (BEDC)' }
  ];

  // Fetch bill plan data
  useEffect(() => {
    const fetchBillPlan = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const planId = parseInt(id as string, 10);
        const response = await billPlansService.getBillPlan(planId);
        console.log('📊 [EditBillPlan] Fetched plan:', response);
        
        setBillPlan(response);
        
        // Populate form data
        setFormData({
          disco_name: response.disco_name || '',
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

        // Determine input type based on whether the disco name is in the predefined list
        const isPredefinedProvider = discoProviders.some(provider => provider.value === response.disco_name);
        setDiscoInputType(isPredefinedProvider ? 'dropdown' : 'custom');
      } catch (error: any) {
        console.error('Error fetching bill plan:', error);
        enqueueSnackbar(error.message || 'Error fetching bill plan', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        navigate(returnTo || PATH_ADMIN.billPlans);
      } finally {
        setLoading(false);
      }
    };

    fetchBillPlan();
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

    if (!formData.disco_name.trim()) {
      newErrors.disco_name = 'Disco provider is required';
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
        ...formData,
        plan_status: formData.plan_status ? "1" : "0"
      };

      console.log('🔍 [EditBillPlan] Updating bill plan:', planData);

      await billPlansService.updateBillPlan(planData);

      enqueueSnackbar('Bill plan updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Redirect to bill plans list with preserved state
      if (returnTo) {
        navigate(decodeURIComponent(returnTo));
      } else {
        navigate(PATH_ADMIN.billPlans);
      }

    } catch (error: any) {
      console.error('Error updating bill plan:', error);
      enqueueSnackbar(error.message || 'Error updating bill plan', {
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
        ...formData,
        plan_status: formData.plan_status ? "1" : "0"
      };

      console.log('🔍 [EditBillPlan] Updating bill plan and staying:', planData);

      await billPlansService.updateBillPlan(planData);

      enqueueSnackbar('Bill plan updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Refresh the data
      const response = await billPlansService.getBillPlan(parseInt(id as string, 10));
      setBillPlan(response);
      
      setFormData({
        disco_name: response.disco_name || '',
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
      console.error('Error updating bill plan:', error);
      enqueueSnackbar(error.message || 'Error updating bill plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Use returnTo if available, otherwise go to default bill plans page
    if (returnTo) {
      const decodedUrl = decodeURIComponent(returnTo);
      console.log('🔙 [EditBillPlan] Canceling - Navigating to:', decodedUrl);
      navigate(decodedUrl);
    } else {
      console.log('🔙 [EditBillPlan] No returnTo - Navigating to default');
      navigate(PATH_ADMIN.billPlans);
    }
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Edit Bill Plan` : 'Edit Bill Plan'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Edit Bill Plan"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Bill Plans', href: PATH_ADMIN.billPlans },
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
          {general?.app_name ? `${general.app_name} - Edit Bill Plan` : 'Edit Bill Plan'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Edit Bill Plan"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Bill Plans', href: PATH_ADMIN.billPlans },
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
            Bill Plan Information
          </Typography>

          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, color: 'text.secondary' }}>
                Basic Information
              </Typography>
            </Grid>

            {/* Disco Provider Input Type Selection */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
                Disco Provider Input Method
              </Typography>
              <RadioGroup
                row
                value={discoInputType}
                onChange={(e) => setDiscoInputType(e.target.value as 'dropdown' | 'custom')}
              >
                <FormControlLabel
                  value="dropdown"
                  control={<Radio />}
                  label="Select from List"
                />
                <FormControlLabel
                  value="custom"
                  control={<Radio />}
                  label="Custom Provider"
                />
              </RadioGroup>
            </Grid>

            {/* Disco Provider Input */}
            <Grid item xs={12} md={6}>
              {discoInputType === 'dropdown' ? (
                <FormControl fullWidth error={!!errors.disco_name}>
                  <InputLabel>Disco Provider *</InputLabel>
                  <Select
                    value={formData.disco_name}
                    onChange={(e) => handleInputChange('disco_name', e.target.value)}
                    label="Disco Provider *"
                  >
                    {discoProviders.map((provider) => (
                      <MenuItem key={provider.value} value={provider.value}>
                        {provider.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.disco_name && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                      {errors.disco_name}
                    </Typography>
                  )}
                </FormControl>
              ) : (
                <TextField
                  fullWidth
                  label="Custom Disco Provider *"
                  value={formData.disco_name}
                  onChange={(e) => handleInputChange('disco_name', e.target.value)}
                  error={!!errors.disco_name}
                  helperText={errors.disco_name || "Enter custom disco provider name"}
                  placeholder="e.g., Custom Electric Company"
                />
              )}
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Plan ID *"
                value={formData.plan_id}
                onChange={(e) => handleInputChange('plan_id', e.target.value)}
                error={!!errors.plan_id}
                helperText={errors.plan_id}
                placeholder="e.g., 1, 2, 3, etc."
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
