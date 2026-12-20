import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate } from 'react-router-dom';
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
import { dataCardPlansService, UpdateDataCardPlanRequest } from '../../../../../../services/admin/data-card-plans';
import { isOn } from '../../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function EditDataCardPlanPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [formData, setFormData] = useState<UpdateDataCardPlanRequest>({
    plan_id: '',
    network: '',
    load_pin: '',
    name: '',
    plan_type: '',
    plan_size: '',
    plan_day: '',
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

  // Plan type options
  const planTypeOptions = [
    { value: 'GIFTING', label: 'GIFTING' },
    { value: 'SME', label: 'SME' },
    { value: 'COOPERATE GIFTING', label: 'COOPERATE GIFTING' },
    { value: 'DIRECT', label: 'DIRECT' }
  ];

  // Plan size options
  const planSizeOptions = [
    { value: 'MB', label: 'MB' },
    { value: 'GB', label: 'GB' },
    { value: 'TB', label: 'TB' }
  ];

  // Load plan data
  useEffect(() => {
    if (id && typeof id === 'string') {
      loadPlanData(parseInt(id, 10));
    }
  }, [id]);

  const loadPlanData = async (planId: number) => {
    try {
      setInitialLoading(true);
      const plan = await dataCardPlansService.getDataCardPlan(planId);
      
      setFormData({
        plan_id: plan.plan_id,
        network: plan.network,
        load_pin: plan.load_pin,
        name: plan.name,
        plan_type: plan.plan_type,
        plan_size: plan.plan_size,
        plan_day: plan.plan_day,
        smart: plan.smart,
        agent: plan.agent,
        awuf: plan.awuf,
        special: plan.special,
        api: plan.api,
        check_balance: plan.check_balance,
        plan_status: isOn(plan.plan_status),
        // Optional API fields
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
      console.error('❌ [EditDataCardPlan] Error loading plan:', error);
      enqueueSnackbar(error.message || 'Error loading data card plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      navigate(PATH_ADMIN.dataCardPlans);
    } finally {
      setInitialLoading(false);
    }
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof UpdateDataCardPlanRequest, value: any) => {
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
    if (!formData.plan_type) newErrors.plan_type = 'Plan type is required';
    if (!formData.plan_size) newErrors.plan_size = 'Plan size is required';
    if (!formData.plan_day) newErrors.plan_day = 'Plan day is required';
    if (!formData.smart) newErrors.smart = 'Smart price is required';
    if (!formData.agent) newErrors.agent = 'Agent price is required';
    if (!formData.awuf) newErrors.awuf = 'AWUF price is required';
    if (!formData.special) newErrors.special = 'Special price is required';
    if (!formData.api) newErrors.api = 'API price is required';
    if (!formData.check_balance) newErrors.check_balance = 'Check balance is required';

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
      const submitData = {
        ...formData,
        smart: parseFloat(formData.smart || '0').toString(),
        agent: parseFloat(formData.agent || '0').toString(),
        awuf: parseFloat(formData.awuf || '0').toString(),
        special: parseFloat(formData.special || '0').toString(),
        api: parseFloat(formData.api || '0').toString(),
        check_balance: formData.check_balance || '', // Keep as string (USSD code like *556#)
        plan_status: formData.plan_status
      };

      await dataCardPlansService.updateDataCardPlan(submitData);
      
      enqueueSnackbar('Data card plan updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      if (!stayOnPage) {
        // Go back to list
        navigate(PATH_ADMIN.dataCardPlans);
      }
    } catch (error: any) {
      console.error('❌ [EditDataCardPlan] Error updating plan:', error);
      enqueueSnackbar(error.message || 'Error updating data card plan', {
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
            {general?.app_name ? `${general.app_name} - Edit Data Card Plan` : 'Edit Data Card Plan'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Edit Data Card Plan"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Data Card Plans', href: PATH_ADMIN.dataCardPlans },
              { name: 'Edit' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Skeleton variant="rectangular" height={400} />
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
          {general?.app_name ? `${general.app_name} - Edit Data Card Plan` : 'Edit Data Card Plan'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Edit Data Card Plan"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Card Plans', href: PATH_ADMIN.dataCardPlans },
            { name: 'Edit' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Plan Information
            </Typography>

            <Grid container spacing={3}>
              {/* Network */}
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth error={!!errors.network}>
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

              {/* Plan Type */}
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth error={!!errors.plan_type}>
                  <InputLabel>Plan Type</InputLabel>
                  <Select
                    value={formData.plan_type}
                    label="Plan Type"
                    onChange={(e) => handleFieldChange('plan_type', e.target.value)}
                  >
                    {planTypeOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.plan_type && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                      {errors.plan_type}
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              {/* Plan Size */}
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth error={!!errors.plan_size}>
                  <InputLabel>Plan Size</InputLabel>
                  <Select
                    value={formData.plan_size}
                    label="Plan Size"
                    onChange={(e) => handleFieldChange('plan_size', e.target.value)}
                  >
                    {planSizeOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.plan_size && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                      {errors.plan_size}
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              {/* Plan Day */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Plan Day"
                  value={formData.plan_day}
                  onChange={(e) => handleFieldChange('plan_day', e.target.value)}
                  error={!!errors.plan_day}
                  helperText={errors.plan_day}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 3 }}>
              Pricing Information
            </Typography>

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

              {/* Check Balance */}
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  label="Check Balance"
                  value={formData.check_balance}
                  onChange={(e) => handleFieldChange('check_balance', e.target.value)}
                  error={!!errors.check_balance}
                  helperText={errors.check_balance || 'e.g., *556#'}
                  placeholder="e.g., *556#"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 3 }}>
              API Configuration (Optional)
            </Typography>

            <Grid container spacing={3}>
              {/* ADEX API Fields */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  ADEX API
                </Typography>
              </Grid>
              
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} md={4} key={`adex${num}`}>
                  <TextField
                    fullWidth
                    label={`ADEX ${num}`}
                    value={formData[`adex${num}` as keyof UpdateDataCardPlanRequest] || ''}
                    onChange={(e) => handleFieldChange(`adex${num}` as keyof UpdateDataCardPlanRequest, e.target.value)}
                  />
                </Grid>
              ))}

              {/* MSORG API Fields */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mb: 2, mt: 2 }}>
                  MSORG API
                </Typography>
              </Grid>
              
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} md={4} key={`msorg${num}`}>
                  <TextField
                    fullWidth
                    label={`MSORG ${num}`}
                    value={formData[`msorg${num}` as keyof UpdateDataCardPlanRequest] || ''}
                    onChange={(e) => handleFieldChange(`msorg${num}` as keyof UpdateDataCardPlanRequest, e.target.value)}
                  />
                </Grid>
              ))}

              {/* Free API Fields */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mb: 2, mt: 2 }}>
                  Free API
                </Typography>
              </Grid>
              
              {[1, 2, 3].map((num) => (
                <Grid item xs={12} sm={6} md={4} key={`free${num}`}>
                  <TextField
                    fullWidth
                    label={`Free ${num}`}
                    value={formData[`free${num}` as keyof UpdateDataCardPlanRequest] || ''}
                    onChange={(e) => handleFieldChange(`free${num}` as keyof UpdateDataCardPlanRequest, e.target.value)}
                  />
                </Grid>
              ))}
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
                onClick={() => navigate(PATH_ADMIN.dataCardPlans)}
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
        </Card>
      </Container>
    </>
  );
}
