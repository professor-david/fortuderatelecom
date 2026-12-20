import { useState, useEffect } from 'react';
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
  Grid,
  Divider,
  CircularProgress,
  Alert,
  Skeleton,
  Chip,
  IconButton,
  Tooltip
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
import { apiBalanceService, ApiBalanceData } from '../../../../../services/admin/api-balance';

// ----------------------------------------------------------------------

export default function ApiBalanceManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [balances, setBalances] = useState<ApiBalanceData>({});
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Load API balances
  useEffect(() => {
    loadApiBalances();
  }, []);

  const loadApiBalances = async () => {
    try {
      setLoading(true);
      const data = await apiBalanceService.getAllApiBalances();
      
      console.log('🔍 [ApiBalanceManagement] All balances loaded:', data);
      
      setBalances(data);
      setLastUpdated(new Date());
    } catch (error: any) {
      console.error('❌ [ApiBalanceManagement] Error loading balances:', error);
      enqueueSnackbar(error.message || 'Error loading API balances', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // Format balance display
  const formatBalance = (balance: string | undefined) => {
    if (!balance || balance === 'Error' || balance === '0') {
      return 'Not Configured';
    }
    
    // Remove commas and parse as number
    const cleanBalance = balance.replace(/,/g, '');
    const num = parseFloat(cleanBalance);
    if (isNaN(num)) {
      return balance;
    }
    
    return num.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Get balance status color
  const getBalanceStatus = (balance: string | undefined) => {
    if (!balance || balance === 'Error' || balance === '0') {
      return 'default';
    }
    
    // Remove commas and parse as number
    const cleanBalance = balance.replace(/,/g, '');
    const num = parseFloat(cleanBalance);
    if (isNaN(num)) {
      return 'default';
    }
    
    if (num >= 20000) {
      return 'success';
    } else if (num >= 5000) {
      return 'warning';
    } else {
      return 'error';
    }
  };

  // Get balance status text
  const getBalanceStatusText = (balance: string | undefined) => {
    if (!balance || balance === 'Error' || balance === '0') {
      return 'Not Configured';
    }
    
    // Remove commas and parse as number
    const cleanBalance = balance.replace(/,/g, '');
    const num = parseFloat(cleanBalance);
    if (isNaN(num)) {
      return 'Unknown';
    }
    
    if (num >= 20000) {
      return 'High';
    } else if (num >= 5000) {
      return 'Medium';
    } else {
      return 'Low';
    }
  };

  // Calculate total balance from all APIs
  const calculateTotalBalance = () => {
    let total = 0;
    
    // Sum all ADEX balances
    for (let i = 1; i <= 5; i++) {
      const balance = balances[`adex${i}_balance` as keyof ApiBalanceData];
      if (balance && balance !== '0' && balance !== 'Error') {
        const cleanBalance = balance.replace(/,/g, '');
        const num = parseFloat(cleanBalance);
        if (!isNaN(num)) {
          total += num;
        }
      }
    }
    
    // Sum all MSORG balances
    for (let i = 1; i <= 5; i++) {
      const balance = balances[`msorg${i}_balance` as keyof ApiBalanceData];
      if (balance && balance !== '0' && balance !== 'Error') {
        const cleanBalance = balance.replace(/,/g, '');
        const num = parseFloat(cleanBalance);
        if (!isNaN(num)) {
          total += num;
        }
      }
    }
    
    return total.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  if (initialLoading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - API Balance Management` : 'API Balance Management'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="API Balance Management"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'API Balance Management' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Skeleton variant="text" width="60%" height={32} />
                <Grid container spacing={2}>
                  {[...Array(10)].map((_, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Skeleton variant="rectangular" height={120} />
                    </Grid>
                  ))}
                </Grid>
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
          {general?.app_name ? `${general.app_name} - API Balance Management` : 'API Balance Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="API Balance Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'API Balance Management' },
            {name: 'mavislab-SYSTEM'}

          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
              <Typography variant="h6">
                API Balances
              </Typography>
              
              <Stack direction="row" spacing={2} alignItems="center">
                {lastUpdated && (
                  <Typography variant="caption" color="text.secondary">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </Typography>
                )}
                
                <Button
                  variant="outlined"
                  onClick={loadApiBalances}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={16} /> : <Iconify icon="eva:refresh-fill" />}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  {loading ? 'Refreshing..wait....' : 'Refresh All'}
                </Button>
              </Stack>
            </Stack>

            <Alert severity="info" sx={{ mb: 3 }}>
              Monitor the balance of all your API providers. Balances are automatically refreshed and show real-time status.
            </Alert>

            {/* ADEX API Balances */}
            <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
              ADEX API Balances
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} md={4} key={`adex${num}`}>
                  <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                    <Stack spacing={2}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle1" fontWeight="bold">
                          ADEX {num}
                        </Typography>
                        <Chip 
                          label={getBalanceStatusText(balances[`adex${num}_balance` as keyof ApiBalanceData])}
                          color={getBalanceStatus(balances[`adex${num}_balance` as keyof ApiBalanceData]) as any}
                          size="small"
                        />
                      </Stack>
                      
                      <Typography variant="h4" color="primary" fontWeight="bold">
                        {formatBalance(balances[`adex${num}_balance` as keyof ApiBalanceData]) === 'Not Configured' 
                          ? 'Not Configured' 
                          : `₦${formatBalance(balances[`adex${num}_balance` as keyof ApiBalanceData])}`
                        }
                      </Typography>
                      
                      <Typography variant="caption" color="text.secondary">
                        Available Balance
                      </Typography>
                    </Stack>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* MSORG API Balances */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              MSORG API Balances
            </Typography>
            
            <Grid container spacing={2}>
              {[1, 2, 3, 4, 5].map((num) => (
                <Grid item xs={12} sm={6} md={4} key={`msorg${num}`}>
                  <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                    <Stack spacing={2}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle1" fontWeight="bold">
                          MSORG {num}
                        </Typography>
                        <Chip 
                          label={getBalanceStatusText(balances[`msorg${num}_balance` as keyof ApiBalanceData])}
                          color={getBalanceStatus(balances[`msorg${num}_balance` as keyof ApiBalanceData]) as any}
                          size="small"
                        />
                      </Stack>
                      
                      <Typography variant="h4" color="primary" fontWeight="bold">
                        {formatBalance(balances[`msorg${num}_balance` as keyof ApiBalanceData]) === 'Not Configured' 
                          ? 'Not Configured' 
                          : `₦${formatBalance(balances[`msorg${num}_balance` as keyof ApiBalanceData])}`
                        }
                      </Typography>
                      
                      <Typography variant="caption" color="text.secondary">
                        Available Balance
                      </Typography>
                    </Stack>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Balance Status Legend */}
            <Card variant="outlined" sx={{ mt: 3, p: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="subtitle2">
                  Balance Status Legend:
                </Typography>
                <Typography variant="h6" color="primary" fontWeight="bold">
                  Total: ₦{calculateTotalBalance()}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={2} flexWrap="wrap">
                <Chip label="High (₦20k+)" color="success" size="small" />
                <Chip label="Medium (₦5k-₦19k)" color="warning" size="small" />
                <Chip label="Low (<₦5k)" color="error" size="small" />
                <Chip label="Not Configured" color="default" size="small" />
              </Stack>
            </Card>
          </Box>
        </Card>
      </Container>
    </>
  );
}
