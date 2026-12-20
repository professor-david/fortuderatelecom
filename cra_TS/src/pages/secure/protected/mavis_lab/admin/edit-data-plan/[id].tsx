import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Grid,
  Paper,
  CircularProgress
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
import { dataPlansService, DataPlan } from '../../../../../../services/admin/data-plans';
import { isOn } from '../../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

export default function EditDataPlanPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Function to get return URL with preserved query params
  const getReturnUrl = () => {
    const queryString = location.search; // Preserves existing query params
    return `${PATH_ADMIN.dataPlans}${queryString}`;
  };

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [planData, setPlanData] = useState<DataPlan | null>(null);
  const [editPlan, setEditPlan] = useState({
    network: '',
    plan_type: '',
    plan_name: '',
    plan_size: 'GB',
    plan_day: '',
    smart: '',
    awuf: '',
    agent: '',
    api: '',
    special: '',
    plan_status: true,
    adex_plan_id: '',
    // ADEX API fields
    adex1: '',
    adex2: '',
    adex3: '',
    adex4: '',
    adex5: '',
    // MSORG API fields
    msorg1: '',
    msorg2: '',
    msorg3: '',
    msorg4: '',
    msorg5: '',
    // Virus API fields
    virus1: '',
    virus2: '',
    virus3: '',
    virus4: '',
    virus5: '',
    autopilotng: '',
    // Free API fields
    free1: '',
    free2: '',
    free3: '',
    free4: '',
    free5: '',
    // Other API fields
    simserver: '',
    simhosting: '',
    msplug: '',
    smeplug: '',
    ogdamns: '',
    easyaccess: '',
    megasub: '',
    megasubcloud: ''
  });

  // Network options
  const networkOptions = [
    { value: 'MTN', label: 'MTN' },
    { value: 'AIRTEL', label: 'AIRTEL' },
    { value: 'GLO', label: 'GLO' },
    { value: '9MOBILE', label: '9MOBILE' }
  ];

  // Plan type options
  const planTypeOptions = [
    { value: 'SME', label: 'SME' },
    { value: 'COOPERATE GIFTING', label: 'COOPERATE GIFTING' },
    { value: 'GIFTING', label: 'GIFTING' },
    { value: 'DIRECT', label: 'DIRECT' }
  ];

  // Plan size options
  const planSizeOptions = [
    { value: 'MB', label: 'MB' },
    { value: 'GB', label: 'GB' },
    { value: 'TB', label: 'TB' }
  ];

  // Load data plan details
  useEffect(() => {
    const fetchPlanData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const plan = await dataPlansService.getDataPlan(Number(id));
        setPlanData(plan);
        
                 // Pre-fill form with existing data
         setEditPlan({
           network: plan.network || '',
           plan_type: plan.plan_type || '',
           plan_name: plan.plan_name || '',
           plan_size: plan.plan_size || 'GB',
           plan_day: plan.plan_day?.toString() || '',
           smart: plan.smart?.toString() || '',
           awuf: plan.awuf?.toString() || '',
           agent: plan.agent?.toString() || '',
           api: plan.api?.toString() || '',
           special: plan.special?.toString() || '',
            plan_status: isOn(plan.plan_status),
           adex_plan_id: plan.plan_id?.toString() || '',
           // ADEX API fields
           adex1: plan.adex1?.toString() || '',
           adex2: plan.adex2?.toString() || '',
           adex3: plan.adex3?.toString() || '',
           adex4: plan.adex4?.toString() || '',
           adex5: plan.adex5?.toString() || '',
           // MSORG API fields
           msorg1: plan.msorg1?.toString() || '',
           msorg2: plan.msorg2?.toString() || '',
           msorg3: plan.msorg3?.toString() || '',
           msorg4: plan.msorg4?.toString() || '',
           msorg5: plan.msorg5?.toString() || '',
           // Virus API fields
           virus1: plan.virus1?.toString() || '',
           virus2: plan.virus2?.toString() || '',
           virus3: plan.virus3?.toString() || '',
           virus4: plan.virus4?.toString() || '',
           virus5: plan.virus5?.toString() || '',
           autopilotng: plan.autopilotng?.toString() || '',
           // Free API fields
           free1: plan.free1?.toString() || '',
           free2: plan.free2?.toString() || '',
           free3: plan.free3?.toString() || '',
           free4: plan.free4?.toString() || '',
           free5: plan.free5?.toString() || '',
           // Other API fields
           simserver: plan.simserver?.toString() || '',
           simhosting: plan.simhosting?.toString() || '',
           msplug: plan.msplug?.toString() || '',
           smeplug: plan.smeplug?.toString() || '',
           ogdamns: plan.ogdamns?.toString() || '',
           easyaccess: plan.easyaccess?.toString() || '',
           megasub: plan.megasub?.toString() || '',
           megasubcloud: plan.megasubcloud?.toString() || ''
         });
      } catch (error: any) {
        console.error('Error fetching plan data:', error);
        enqueueSnackbar(error.message || 'Error fetching plan data', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        // Navigate back with preserved params if available
        const returnUrl = location.search ? `${PATH_ADMIN.dataPlans}${location.search}` : PATH_ADMIN.dataPlans;
        navigate(returnUrl);
      } finally {
        setLoading(false);
      }
    };

    fetchPlanData();
  }, [id, enqueueSnackbar, navigate]);

  const handleInputChange = (field: string) => (event: any) => {
    setEditPlan(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSwitchChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setEditPlan(prev => ({
      ...prev,
      [field]: event.target.checked
    }));
  };

  const handleUpdatePlan = async (action: 'return' | 'stay') => {
    try {
      setUpdating(true);
      
      // Validate required fields
      if (!editPlan.network || !editPlan.plan_type || !editPlan.plan_name || !editPlan.plan_day) {
        enqueueSnackbar('Please fill in all required fields', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

             // Prepare update data with correct types
       const updateData = {
         id: Number(id),
         network: editPlan.network,
         plan_type: editPlan.plan_type,
         plan_name: editPlan.plan_name,
         plan_size: editPlan.plan_size,
         plan_day: editPlan.plan_day,
         smart: editPlan.smart || '0',
         awuf: editPlan.awuf || '0',
         agent: editPlan.agent || '0',
         api: editPlan.api || '0',
         special: editPlan.special || '0',
         plan_status: editPlan.plan_status ? '1' : '0',
         plan_id: editPlan.adex_plan_id,
         // ADEX API fields
         adex1: editPlan.adex1 || '',
         adex2: editPlan.adex2 || '',
         adex3: editPlan.adex3 || '',
         adex4: editPlan.adex4 || '',
         adex5: editPlan.adex5 || '',
         // MSORG API fields
         msorg1: editPlan.msorg1 || '',
         msorg2: editPlan.msorg2 || '',
         msorg3: editPlan.msorg3 || '',
         msorg4: editPlan.msorg4 || '',
         msorg5: editPlan.msorg5 || '',
         // Virus API fields
         virus1: editPlan.virus1 || '',
         virus2: editPlan.virus2 || '',
         virus3: editPlan.virus3 || '',
         virus4: editPlan.virus4 || '',
         virus5: editPlan.virus5 || '',
         autopilotng: editPlan.autopilotng || '',
         // Free API fields
         free1: editPlan.free1 || '',
         free2: editPlan.free2 || '',
         free3: editPlan.free3 || '',
         free4: editPlan.free4 || '',
         free5: editPlan.free5 || '',
         // Other API fields
         simserver: editPlan.simserver || '',
         simhosting: editPlan.simhosting || '',
         msplug: editPlan.msplug || '',
         smeplug: editPlan.smeplug || '',
         ogdamns: editPlan.ogdamns || '',
         easyaccess: editPlan.easyaccess || '',
         megasub: editPlan.megasub || '',
         megasubcloud: editPlan.megasubcloud || ''
       };

      await dataPlansService.updateDataPlan(updateData);
      
      enqueueSnackbar('Data plan updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      
      if (action === 'return') {
        // Redirect back to data plans list with preserved query params
        navigate(getReturnUrl());
      } else {
        // Stay on the page and refresh the data
        const updatedPlan = await dataPlansService.getDataPlan(Number(id));
        setPlanData(updatedPlan);
        
                 // Update form with fresh data
         setEditPlan({
           network: updatedPlan.network || '',
           plan_type: updatedPlan.plan_type || '',
           plan_name: updatedPlan.plan_name || '',
           plan_size: updatedPlan.plan_size || 'GB',
           plan_day: updatedPlan.plan_day?.toString() || '',
           smart: updatedPlan.smart?.toString() || '',
           awuf: updatedPlan.awuf?.toString() || '',
           agent: updatedPlan.agent?.toString() || '',
           api: updatedPlan.api?.toString() || '',
           special: updatedPlan.special?.toString() || '',
            plan_status: isOn(updatedPlan.plan_status),
           adex_plan_id: updatedPlan.plan_id?.toString() || '',
           // ADEX API fields
           adex1: updatedPlan.adex1?.toString() || '',
           adex2: updatedPlan.adex2?.toString() || '',
           adex3: updatedPlan.adex3?.toString() || '',
           adex4: updatedPlan.adex4?.toString() || '',
           adex5: updatedPlan.adex5?.toString() || '',
           // MSORG API fields
           msorg1: updatedPlan.msorg1?.toString() || '',
           msorg2: updatedPlan.msorg2?.toString() || '',
           msorg3: updatedPlan.msorg3?.toString() || '',
           msorg4: updatedPlan.msorg4?.toString() || '',
           msorg5: updatedPlan.msorg5?.toString() || '',
           // Virus API fields
           virus1: updatedPlan.virus1?.toString() || '',
           virus2: updatedPlan.virus2?.toString() || '',
           virus3: updatedPlan.virus3?.toString() || '',
           virus4: updatedPlan.virus4?.toString() || '',
           virus5: updatedPlan.virus5?.toString() || '',
           autopilotng: updatedPlan.autopilotng?.toString() || '',
           // Free API fields
           free1: updatedPlan.free1?.toString() || '',
           free2: updatedPlan.free2?.toString() || '',
           free3: updatedPlan.free3?.toString() || '',
           free4: updatedPlan.free4?.toString() || '',
           free5: updatedPlan.free5?.toString() || '',
           // Other API fields
           simserver: updatedPlan.simserver?.toString() || '',
           simhosting: updatedPlan.simhosting?.toString() || '',
           msplug: updatedPlan.msplug?.toString() || '',
           smeplug: updatedPlan.smeplug?.toString() || '',
           ogdamns: updatedPlan.ogdamns?.toString() || '',
           easyaccess: updatedPlan.easyaccess?.toString() || '',
           megasub: updatedPlan.megasub?.toString() || '',
           megasubcloud: updatedPlan.megasubcloud?.toString() || ''
         });
      }
      
    } catch (error: any) {
      console.error('Error updating data plan:', error);
      enqueueSnackbar(error.message || 'Error updating data plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    navigate(getReturnUrl());
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Edit Data Plan` : 'Edit Data Plan'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
            <CircularProgress />
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Edit Data Plan` : 'Edit Data Plan'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Edit Data Plan"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Plans', href: PATH_ADMIN.dataPlans },
            { name: 'Edit' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
            <Typography variant="h6">
              Edit Data Plan
            </Typography>
            {planData && (
              <Typography variant="body2" color="text.secondary">
                ID: {planData.plan_id} • {planData.network} {planData.plan_name}{planData.plan_size}
              </Typography>
            )}
          </Stack>

          <Grid container spacing={3}>
            {/* Network Selection */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Network</InputLabel>
                <Select
                  value={editPlan.network}
                  onChange={handleInputChange('network')}
                  label="Network"
                >
                  {networkOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Plan Type Selection */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Plan Type</InputLabel>
                <Select
                  value={editPlan.plan_type}
                  onChange={handleInputChange('plan_type')}
                  label="Plan Type"
                >
                  {planTypeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Plan Name */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Plan Name"
                value={editPlan.plan_name}
                onChange={handleInputChange('plan_name')}
                placeholder="e.g., 1.0, 2.5, 500"
                helperText="Enter the data amount (e.g., 1.0 for 1GB, 500 for 500MB)"
              />
            </Grid>

            {/* Plan Size Selection */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Plan Size</InputLabel>
                <Select
                  value={editPlan.plan_size}
                  onChange={handleInputChange('plan_size')}
                  label="Plan Size"
                >
                  {planSizeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Month Validate (Plan Days) */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="text"
                label="Month Validate"
                value={editPlan.plan_day}
                onChange={handleInputChange('plan_day')}
                placeholder="30"
                helperText="Number of days the plan is valid"
              />
            </Grid>

            {/* ADEX Plan ID */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="YOUR PLAN ID"
                disabled={true}
                value={editPlan.adex_plan_id}
                onChange={handleInputChange('adex_plan_id')}
                placeholder="Enter ADEX plan ID"
              />
            </Grid>

            {/* Pricing Section */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mt: 2, mb: 2 }}>
                Pricing Configuration
              </Typography>
            </Grid>

            {/* Smart Price */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Smart Price"
                value={editPlan.smart}
                onChange={handleInputChange('smart')}
                placeholder="0.00"
                helperText="Price for smart users"
                inputProps={{ step: '0.01', min: '0' }}
              />
            </Grid>

            {/* Awuf Price */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Awuf Price"
                value={editPlan.awuf}
                onChange={handleInputChange('awuf')}
                placeholder="0.00"
                helperText="Price for awuf users"
                inputProps={{ step: '0.01', min: '0' }}
              />
            </Grid>

            {/* Agent Price */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Agent Price"
                value={editPlan.agent}
                onChange={handleInputChange('agent')}
                placeholder="0.00"
                helperText="Price for agent users"
                inputProps={{ step: '0.01', min: '0' }}
              />
            </Grid>

            {/* API Price */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Api Price"
                value={editPlan.api}
                onChange={handleInputChange('api')}
                placeholder="0.00"
                helperText="Price for API users"
                inputProps={{ step: '0.01', min: '0' }}
              />
            </Grid>

            {/* Special Price */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Special Price"
                value={editPlan.special}
                onChange={handleInputChange('special')}
                placeholder="0.00"
                helperText="Price for special users"
                inputProps={{ step: '0.01', min: '0' }}
              />
            </Grid>

            {/* Plan Status */}
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={!editPlan.plan_status}
                    onChange={(e) => setEditPlan(prev => ({ ...prev, plan_status: !e.target.checked }))}
                    color="warning"
                  />
                }
                label="DEACTIVATED"
                sx={{ mt: 2 }}
              />
            </Grid>

            {/* API Configuration Section */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
                API Configuration (Optional)
              </Typography>
            </Grid>

            {/* ADEX API Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 1, color: 'text.secondary' }}>
                ADEX API Configuration
              </Typography>
            </Grid>

            {/* ADEX 1-5 */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 1"
                value={editPlan.adex1}
                onChange={handleInputChange('adex1')}
                placeholder="ADEX 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 2"
                value={editPlan.adex2}
                onChange={handleInputChange('adex2')}
                placeholder="ADEX 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 3"
                value={editPlan.adex3}
                onChange={handleInputChange('adex3')}
                placeholder="ADEX 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 4"
                value={editPlan.adex4}
                onChange={handleInputChange('adex4')}
                placeholder="ADEX 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 5"
                value={editPlan.adex5}
                onChange={handleInputChange('adex5')}
                placeholder="ADEX 5 PLAN ID"
              />
            </Grid>

            {/* MSORG API Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, color: 'text.secondary' }}>
                MSORG API Configuration
              </Typography>
            </Grid>

            {/* MSORG 1-5 */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 1"
                value={editPlan.msorg1}
                onChange={handleInputChange('msorg1')}
                placeholder="MSORG 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 2"
                value={editPlan.msorg2}
                onChange={handleInputChange('msorg2')}
                placeholder="MSORG 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 3"
                value={editPlan.msorg3}
                onChange={handleInputChange('msorg3')}
                placeholder="MSORG 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 4"
                value={editPlan.msorg4}
                onChange={handleInputChange('msorg4')}
                placeholder="MSORG 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 5"
                value={editPlan.msorg5}
                onChange={handleInputChange('msorg5')}
                placeholder="MSORG 5 PLAN ID"
              />
            </Grid>

            {/* Other API Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, color: 'text.secondary' }}>
                Other API Configuration
              </Typography>
            </Grid>

            {/* Virus API */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 1"
                value={editPlan.virus1}
                onChange={handleInputChange('virus1')}
                placeholder="Virus 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 2"
                value={editPlan.virus2}
                onChange={handleInputChange('virus2')}
                placeholder="Virus 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 3"
                value={editPlan.virus3}
                onChange={handleInputChange('virus3')}
                placeholder="Virus 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 4"
                value={editPlan.virus4}
                onChange={handleInputChange('virus4')}
                placeholder="Virus 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 5"
                value={editPlan.virus5}
                onChange={handleInputChange('virus5')}
                placeholder="Virus 5 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="AutopilotNG"
                value={editPlan.autopilotng}
                onChange={handleInputChange('autopilotng')}
                placeholder="AutopilotNG PLAN ID"
              />
            </Grid>

            {/* Free API */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 1"
                value={editPlan.free1}
                onChange={handleInputChange('free1')}
                placeholder="Free 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 2"
                value={editPlan.free2}
                onChange={handleInputChange('free2')}
                placeholder="Free 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 3"
                value={editPlan.free3}
                onChange={handleInputChange('free3')}
                placeholder="Free 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 4"
                value={editPlan.free4}
                onChange={handleInputChange('free4')}
                placeholder="Free 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 5"
                value={editPlan.free5}
                onChange={handleInputChange('free5')}
                placeholder="Free 5 PLAN ID"
              />
            </Grid>

            {/* Additional API Services */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SimServer"
                value={editPlan.simserver}
                onChange={handleInputChange('simserver')}
                placeholder="SimServer PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SimHosting"
                value={editPlan.simhosting}
                onChange={handleInputChange('simhosting')}
                placeholder="SimHosting PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MS Plug"
                value={editPlan.msplug}
                onChange={handleInputChange('msplug')}
                placeholder="MS Plug PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SME Plug"
                value={editPlan.smeplug}
                onChange={handleInputChange('smeplug')}
                placeholder="SME Plug PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Ogdams"
                value={editPlan.ogdamns}
                onChange={handleInputChange('ogdamns')}
                placeholder="Ogdams PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Easy Access"
                value={editPlan.easyaccess}
                onChange={handleInputChange('easyaccess')}
                placeholder="Easy Access PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mega Sub"
                value={editPlan.megasub}
                onChange={handleInputChange('megasub')}
                placeholder="Mega Sub PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mega Sub Cloud"
                value={editPlan.megasubcloud}
                onChange={handleInputChange('megasubcloud')}
                placeholder="Mega Sub Cloud PLAN ID"
              />
            </Grid>

            {/* Action Buttons */}
            <Grid item xs={12}>
              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={{ xs: 1, sm: 2 }} 
                sx={{ mt: 3 }}
              >
                <Button
                  variant="contained"
                  size="medium"
                  onClick={() => handleUpdatePlan('return')}
                  disabled={updating}
                  startIcon={updating ? <CircularProgress size={16} /> : <Iconify icon="eva:save-fill" />}
                  sx={{
                    bgcolor: 'primary.main',
                    '&:hover': {
                      bgcolor: 'primary.dark',
                    },
                    flex: { xs: 1, sm: 1 },
                    minHeight: { xs: '40px', sm: '48px' },
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  {updating ? 'Updating...' : 'Edit & Return'}
                </Button>
                
                <Button
                  variant="contained"
                  size="medium"
                  onClick={() => handleUpdatePlan('stay')}
                  disabled={updating}
                  startIcon={updating ? <CircularProgress size={16} /> : <Iconify icon="eva:refresh-fill" />}
                  sx={{
                    bgcolor: '#F59E0B',
                    '&:hover': {
                      bgcolor: '#D97706',
                    },
                    flex: { xs: 1, sm: 1 },
                    minHeight: { xs: '40px', sm: '48px' },
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  {updating ? 'Updating...' : 'Edit & Stay'}
                </Button>
                
                <Button
                  variant="outlined"
                  size="medium"
                  onClick={handleCancel}
                  disabled={updating}
                  startIcon={<Iconify icon="eva:arrow-back-fill" />}
                  sx={{ 
                    flex: { xs: 1, sm: 1 },
                    minHeight: { xs: '40px', sm: '48px' },
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  Cancel
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </>
  );
}
