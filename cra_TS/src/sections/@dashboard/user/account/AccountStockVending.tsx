import { useState } from 'react';
// @mui
import {
  Box,
  Card,
  Stack,
  Switch,
  Typography,
  FormControlLabel,
  Alert,
  Divider,
  Chip,
  Grid,
  Paper,
  CircularProgress
} from '@mui/material';
// hooks
import { useSnackbar } from '../../../../components/snackbar';
import { useStockVendingData } from '../../../../hooks/useUserAccountData';
// components
import LoadingScreen from '../../../../components/loading-screen';
// services
import userAccountApi, { StockVendingSettings } from '../../../../services/user/userAccount';

// ----------------------------------------------------------------------

interface VendingOption {
  key: keyof StockVendingSettings;
  label: string;
  description: string;
  color: 'primary' | 'secondary' | 'warning' | 'info';
}

const vendingOptions: VendingOption[] = [
  // SME Options
  { key: 'mtn_sme', label: 'MTN SME VENDING', description: 'Enable MTN SME data vending', color: 'warning' },
  { key: 'airtel_sme', label: 'AIRTEL SME VENDING', description: 'Enable Airtel SME data vending', color: 'info' },
  { key: 'glo_sme', label: 'GLO SME VENDING', description: 'Enable Glo SME data vending', color: 'secondary' },
  { key: 'mobile_sme', label: '9MOBILE SME VENDING', description: 'Enable 9Mobile SME data vending', color: 'primary' },
  
  // Corporate Gifting Options
  { key: 'mtn_cg', label: 'MTN CG VENDING', description: 'Enable MTN Corporate Gifting', color: 'warning' },
  { key: 'airtel_cg', label: 'AIRTEL CG VENDING', description: 'Enable Airtel Corporate Gifting', color: 'info' },
  { key: 'glo_cg', label: 'GLO CG VENDING', description: 'Enable Glo Corporate Gifting', color: 'secondary' },
  { key: 'mobile_cg', label: '9MOBILE CG VENDING', description: 'Enable 9Mobile Corporate Gifting', color: 'primary' },
  
  // Gifting Options
  { key: 'mtn_g', label: 'MTN G VENDING', description: 'Enable MTN Gifting data vending', color: 'warning' },
  { key: 'airtel_g', label: 'AIRTEL G VENDING', description: 'Enable Airtel Gifting data vending', color: 'info' },
  { key: 'glo_g', label: 'GLO G VENDING', description: 'Enable Glo Gifting data vending', color: 'secondary' },
  { key: 'mobile_g', label: '9MOBILE G VENDING', description: 'Enable 9Mobile Gifting data vending', color: 'primary' },
];

export default function AccountStockVending() {
  const { enqueueSnackbar } = useSnackbar();
  const { stockData, loading, error, updateStockData } = useStockVendingData();

  const [updating, setUpdating] = useState(false);

  // Convert stock data to settings format
  const settings: StockVendingSettings = stockData ? {
    mtn_sme: stockData.mtn_sme === "1",
    mtn_cg: stockData.mtn_cg === "1",
    mtn_g: stockData.mtn_g === "1",
    airtel_sme: stockData.airtel_sme === "1",
    airtel_cg: stockData.airtel_cg === "1",
    airtel_g: stockData.airtel_g === "1",
    glo_sme: stockData.glo_sme === "1",
    glo_cg: stockData.glo_cg === "1",
    glo_g: stockData.glo_g === "1",
    mobile_sme: stockData.mobile_sme === "1",
    mobile_cg: stockData.mobile_cg === "1",
    mobile_g: stockData.mobile_g === "1",
  } : {
    mtn_sme: false, mtn_cg: false, mtn_g: false,
    airtel_sme: false, airtel_cg: false, airtel_g: false,
    glo_sme: false, glo_cg: false, glo_g: false,
    mobile_sme: false, mobile_cg: false, mobile_g: false,
  };

  const handleToggle = async (key: keyof StockVendingSettings) => {
    try {
      setUpdating(true);
      
      const newSettings = {
        ...settings,
        [key]: !settings[key]
      };

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        enqueueSnackbar('Authentication required. Please login again.', { variant: 'error' });
        return;
      }

      const response = await userAccountApi.updateStockVendingSettings(userToken, newSettings);

      if (response.status === 'success') {
        
        // Update local state optimistically
        updateStockData({ [key]: newSettings[key] ? "1" : "0" });

        enqueueSnackbar(`${vendingOptions.find(opt => opt.key === key)?.label} ${newSettings[key] ? 'enabled' : 'disabled'}`, {
          variant: 'success'
        });
        console.log('✅ [StockVending] Setting updated:', { [key]: newSettings[key] });
      } else {
        enqueueSnackbar(response.message || 'Failed to update setting', { variant: 'error' });
      }
    } catch (error: any) {
      console.error('❌ [StockVending] Failed to update setting:', error);
      const errorMessage = userAccountApi.formatErrorMessage(error);
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Card sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Stock Vending Settings
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        Configure which data vending services you want to enable for your account. 
        These settings control which networks and vending types are available to you.
      </Alert>

      <Stack spacing={3}>
        {/* SME Section */}
        <Box>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            SME
          </Typography>
          <Grid container spacing={2}>
            {vendingOptions.filter(opt => opt.key.includes('sme')).map((option) => (
              <Grid item xs={12} sm={6} key={option.key}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Chip 
                          label={option.label.split(' ')[0]} 
                          size="small" 
                          color={option.color}
                          variant="outlined"
                        />
                        <Typography variant="body2" fontWeight="medium">
                          {option.label.replace(option.label.split(' ')[0] + ' ', '')}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {option.description}
                      </Typography>
                    </Box>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings[option.key]}
                          onChange={() => handleToggle(option.key)}
                          disabled={updating}
                          color={option.color}
                        />
                      }
                      label=""
                      sx={{ m: 0 }}
                    />
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Divider />

        {/* Corporate Gifting Section */}
        <Box>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            CORPORATE GIFTING
          </Typography>
          <Grid container spacing={2}>
            {vendingOptions.filter(opt => opt.key.includes('cg')).map((option) => (
              <Grid item xs={12} sm={6} key={option.key}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Chip 
                          label={option.label.split(' ')[0]} 
                          size="small" 
                          color={option.color}
                          variant="outlined"
                        />
                        <Typography variant="body2" fontWeight="medium">
                          {option.label.replace(option.label.split(' ')[0] + ' ', '')}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {option.description}
                      </Typography>
                    </Box>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings[option.key]}
                          onChange={() => handleToggle(option.key)}
                          disabled={updating}
                          color={option.color}
                        />
                      }
                      label=""
                      sx={{ m: 0 }}
                    />
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Divider />

        {/* Gifting Section */}
        <Box>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            GIFTING
          </Typography>
          <Grid container spacing={2}>
            {vendingOptions.filter(opt => opt.key.includes('_g') && !opt.key.includes('cg')).map((option) => (
              <Grid item xs={12} sm={6} key={option.key}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Chip 
                          label={option.label.split(' ')[0]} 
                          size="small" 
                          color={option.color}
                          variant="outlined"
                        />
                        <Typography variant="body2" fontWeight="medium">
                          {option.label.replace(option.label.split(' ')[0] + ' ', '')}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {option.description}
                      </Typography>
                    </Box>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings[option.key]}
                          onChange={() => handleToggle(option.key)}
                          disabled={updating}
                          color={option.color}
                        />
                      }
                      label=""
                      sx={{ m: 0 }}
                    />
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Stack>
    </Card>
  );
}
