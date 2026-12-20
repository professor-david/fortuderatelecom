import { useState } from 'react';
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
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Grid,
  Paper
} from '@mui/material';

// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// api
import { useAuthContext } from '../../../../../auth/useAuthContext';

// icons
import Iconify from '../../../../../components/iconify';

// services
import { dataPlansService, CreateDataPlanRequest } from '../../../../../services/admin/data-plans';

// ----------------------------------------------------------------------

export default function CreateDataPlanPage() {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [creating, setCreating] = useState(false);
  const [newPlan, setNewPlan] = useState({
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
    { value: 'GIFTING', label: 'GIFTING' }
  ];

  // Plan size options
  const planSizeOptions = [
    { value: 'MB', label: 'MB' },
    { value: 'GB', label: 'GB' },
    { value: 'TB', label: 'TB' }
  ];

  const handleInputChange = (field: string) => (event: any) => {
    setNewPlan(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSwitchChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setNewPlan(prev => ({
      ...prev,
      [field]: event.target.checked
    }));
  };

  const handleCreatePlan = async () => {
    try {
      setCreating(true);
      
      // Validate required fields
      if (!newPlan.network || !newPlan.plan_type || !newPlan.plan_name || !newPlan.plan_day) {
        enqueueSnackbar('Please fill in all required fields', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      // Convert numeric fields and append "days" to plan_day
      const planData = {
        ...newPlan,
        plan_day: `${newPlan.plan_day}days`,
        smart: parseFloat(newPlan.smart) || 0,
        awuf: parseFloat(newPlan.awuf) || 0,
        agent: parseFloat(newPlan.agent) || 0,
        api: parseFloat(newPlan.api) || 0,
        special: parseFloat(newPlan.special) || 0,
        plan_status: newPlan.plan_status ? "1" : "0",
        // Include all API fields
        adex1: newPlan.adex1 || '',
        adex2: newPlan.adex2 || '',
        adex3: newPlan.adex3 || '',
        adex4: newPlan.adex4 || '',
        adex5: newPlan.adex5 || '',
        msorg1: newPlan.msorg1 || '',
        msorg2: newPlan.msorg2 || '',
        msorg3: newPlan.msorg3 || '',
        msorg4: newPlan.msorg4 || '',
        msorg5: newPlan.msorg5 || '',
        virus1: newPlan.virus1 || '',
        virus2: newPlan.virus2 || '',
        virus3: newPlan.virus3 || '',
        virus4: newPlan.virus4 || '',
        virus5: newPlan.virus5 || '',
        autopilotng: newPlan.autopilotng || '',
        free1: newPlan.free1 || '',
        free2: newPlan.free2 || '',
        free3: newPlan.free3 || '',
        free4: newPlan.free4 || '',
        free5: newPlan.free5 || '',
        simserver: newPlan.simserver || '',
        simhosting: newPlan.simhosting || '',
        msplug: newPlan.msplug || '',
        smeplug: newPlan.smeplug || '',
        ogdamns: newPlan.ogdamns || '',
        easyaccess: newPlan.easyaccess || '',
        megasub: newPlan.megasub || '',
        megasubcloud: newPlan.megasubcloud || ''
      };

      await dataPlansService.createDataPlan(planData);
      
      enqueueSnackbar('Data plan created successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      
      // Reset form
      setNewPlan({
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
      
    } catch (error: any) {
      console.error('Error creating data plan:', error);
      enqueueSnackbar(error.message || 'Error creating data plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setCreating(false);
    }
  };

  const handleReset = () => {
    setNewPlan({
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
  };

  const handleCreateAndReset = async () => {
    try {
      setCreating(true);
      
      // Validate required fields
      if (!newPlan.network || !newPlan.plan_type || !newPlan.plan_name || !newPlan.plan_day) {
        enqueueSnackbar('Please fill in all required fields', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      // Convert numeric fields and append "days" to plan_day
      const planData = {
        ...newPlan,
        plan_day: `${newPlan.plan_day}days`,
        smart: parseFloat(newPlan.smart) || 0,
        awuf: parseFloat(newPlan.awuf) || 0,
        agent: parseFloat(newPlan.agent) || 0,
        api: parseFloat(newPlan.api) || 0,
        special: parseFloat(newPlan.special) || 0,
        plan_status: newPlan.plan_status ? "1" : "0",
        // Include all API fields
        adex1: newPlan.adex1 || '',
        adex2: newPlan.adex2 || '',
        adex3: newPlan.adex3 || '',
        adex4: newPlan.adex4 || '',
        adex5: newPlan.adex5 || '',
        msorg1: newPlan.msorg1 || '',
        msorg2: newPlan.msorg2 || '',
        msorg3: newPlan.msorg3 || '',
        msorg4: newPlan.msorg4 || '',
        msorg5: newPlan.msorg5 || '',
        virus1: newPlan.virus1 || '',
        virus2: newPlan.virus2 || '',
        virus3: newPlan.virus3 || '',
        virus4: newPlan.virus4 || '',
        virus5: newPlan.virus5 || '',
        autopilotng: newPlan.autopilotng || '',
        free1: newPlan.free1 || '',
        free2: newPlan.free2 || '',
        free3: newPlan.free3 || '',
        free4: newPlan.free4 || '',
        free5: newPlan.free5 || '',
        simserver: newPlan.simserver || '',
        simhosting: newPlan.simhosting || '',
        msplug: newPlan.msplug || '',
        smeplug: newPlan.smeplug || '',
        ogdamns: newPlan.ogdamns || '',
        easyaccess: newPlan.easyaccess || '',
        megasub: newPlan.megasub || '',
        megasubcloud: newPlan.megasubcloud || ''
      };

      await dataPlansService.createDataPlan(planData);
      
      enqueueSnackbar('Data plan created successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      
      // Reset form after successful creation
      setNewPlan({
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
      
    } catch (error: any) {
      console.error('Error creating data plan:', error);
      enqueueSnackbar(error.message || 'Error creating data plan', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Create Data Plan` : 'Create Data Plan'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Create Data Plan"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Plans', href: PATH_ADMIN.dataPlans },
            { name: 'Create' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          

          <Grid container spacing={3}>
            {/* Network Selection */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Network</InputLabel>
                <Select
                  value={newPlan.network}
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
                  value={newPlan.plan_type}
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
                value={newPlan.plan_name}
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
                  value={newPlan.plan_size}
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
                type="number"
                label="Month Validate"
                value={newPlan.plan_day}
                onChange={handleInputChange('plan_day')}
                placeholder="30"
                helperText="Number of days the plan is valid"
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
                value={newPlan.smart}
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
                value={newPlan.awuf}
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
                value={newPlan.agent}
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
                value={newPlan.api}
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
                value={newPlan.special}
                onChange={handleInputChange('special')}
                placeholder="0.00"
                helperText="Price for special users"
                inputProps={{ step: '0.01', min: '0' }}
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
                value={newPlan.adex1}
                onChange={handleInputChange('adex1')}
                placeholder="ADEX 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 2"
                value={newPlan.adex2}
                onChange={handleInputChange('adex2')}
                placeholder="ADEX 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 3"
                value={newPlan.adex3}
                onChange={handleInputChange('adex3')}
                placeholder="ADEX 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 4"
                value={newPlan.adex4}
                onChange={handleInputChange('adex4')}
                placeholder="ADEX 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ADEX 5"
                value={newPlan.adex5}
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
                value={newPlan.msorg1}
                onChange={handleInputChange('msorg1')}
                placeholder="MSORG 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 2"
                value={newPlan.msorg2}
                onChange={handleInputChange('msorg2')}
                placeholder="MSORG 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 3"
                value={newPlan.msorg3}
                onChange={handleInputChange('msorg3')}
                placeholder="MSORG 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 4"
                value={newPlan.msorg4}
                onChange={handleInputChange('msorg4')}
                placeholder="MSORG 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MSORG 5"
                value={newPlan.msorg5}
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
                value={newPlan.virus1}
                onChange={handleInputChange('virus1')}
                placeholder="Virus 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 2"
                value={newPlan.virus2}
                onChange={handleInputChange('virus2')}
                placeholder="Virus 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 3"
                value={newPlan.virus3}
                onChange={handleInputChange('virus3')}
                placeholder="Virus 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 4"
                value={newPlan.virus4}
                onChange={handleInputChange('virus4')}
                placeholder="Virus 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virus 5"
                value={newPlan.virus5}
                onChange={handleInputChange('virus5')}
                placeholder="Virus 5 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="AutopilotNG"
                value={newPlan.autopilotng}
                onChange={handleInputChange('autopilotng')}
                placeholder="AutopilotNG PLAN ID"
              />
            </Grid>

            {/* Free API */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 1"
                value={newPlan.free1}
                onChange={handleInputChange('free1')}
                placeholder="Free 1 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 2"
                value={newPlan.free2}
                onChange={handleInputChange('free2')}
                placeholder="Free 2 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 3"
                value={newPlan.free3}
                onChange={handleInputChange('free3')}
                placeholder="Free 3 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 4"
                value={newPlan.free4}
                onChange={handleInputChange('free4')}
                placeholder="Free 4 PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Free 5"
                value={newPlan.free5}
                onChange={handleInputChange('free5')}
                placeholder="Free 5 PLAN ID"
              />
            </Grid>

            {/* Additional API Services */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SimServer"
                value={newPlan.simserver}
                onChange={handleInputChange('simserver')}
                placeholder="SimServer PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SimHosting"
                value={newPlan.simhosting}
                onChange={handleInputChange('simhosting')}
                placeholder="SimHosting PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="MS Plug"
                value={newPlan.msplug}
                onChange={handleInputChange('msplug')}
                placeholder="MS Plug PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SME Plug"
                value={newPlan.smeplug}
                onChange={handleInputChange('smeplug')}
                placeholder="SME Plug PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Ogdams"
                value={newPlan.ogdamns}
                onChange={handleInputChange('ogdamns')}
                placeholder="Ogdams PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Easy Access"
                value={newPlan.easyaccess}
                onChange={handleInputChange('easyaccess')}
                placeholder="Easy Access PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mega Sub"
                value={newPlan.megasub}
                onChange={handleInputChange('megasub')}
                placeholder="Mega Sub PLAN ID"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mega Sub Cloud"
                value={newPlan.megasubcloud}
                onChange={handleInputChange('megasubcloud')}
                placeholder="Mega Sub Cloud PLAN ID"
              />
            </Grid>

            {/* Plan Status */}
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={!newPlan.plan_status}
                    onChange={(e) => setNewPlan(prev => ({ ...prev, plan_status: !e.target.checked }))}
                    color="warning"
                  />
                }
                label="DEACTIVATED"
                sx={{ mt: 2 }}
              />
            </Grid>

            {/* Action Buttons */}
            <Grid item xs={12}>
              <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleCreatePlan}
                  disabled={creating}
                  sx={{
                    bgcolor: 'primary.main',
                    '&:hover': {
                      bgcolor: 'primary.dark',
                    },
                    flex: 1
                  }}
                >
                  {creating ? 'Creating...' : 'Create Then Return'}
                </Button>
                
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleCreateAndReset}
                  disabled={creating}
                  sx={{
                    bgcolor: '#F59E0B',
                    '&:hover': {
                      bgcolor: '#D97706',
                    },
                    flex: 1
                  }}
                >
                  Create Then Reset
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </>
  );
}


