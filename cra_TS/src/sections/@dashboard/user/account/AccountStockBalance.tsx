import { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
// @mui
import { useTheme, alpha } from '@mui/material/styles';
import {
  Box,
  Card,
  Stack,
  Typography,
  Alert,
  Chip,
  Grid,
  Button,
  IconButton,
  Tooltip,
  Skeleton,
  Divider,
} from '@mui/material';
// hooks
import { useSnackbar } from '../../../../components/snackbar';
// components
import Iconify from '../../../../components/iconify';
// services
import userAccountApi, { UserStockBalanceData } from '../../../../services/user/userAccount';
import { isOn } from '../../../../constants/statusFlags';
// routes
import { PATH_DASHBOARD } from '../../../../routes/paths';

// ----------------------------------------------------------------------

const fNaira = (number: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(number || 0);

type NetworkKey = 'mtn' | 'airtel' | 'glo' | 'mobile';

interface NetworkConfig {
  network: string;
  key: NetworkKey;
  logo: string;
  brand: string;
}

const NETWORKS: NetworkConfig[] = [
  { network: 'MTN', key: 'mtn', logo: '/img/mtn.png', brand: '#FFCC02' },
  { network: 'Airtel', key: 'airtel', logo: '/img/airtel.png', brand: '#E60012' },
  { network: 'Glo', key: 'glo', logo: '/img/glo.png', brand: '#00A651' },
  { network: '9Mobile', key: 'mobile', logo: '/img/9mobile.png', brand: '#006F3C' },
];

const TYPES: { label: string; short: string; field: 'sme' | 'cg' | 'g' }[] = [
  { label: 'SME', short: 'SME', field: 'sme' },
  { label: 'Corporate Gifting', short: 'CG', field: 'cg' },
  { label: 'Gifting', short: 'G', field: 'g' },
];

// ----------------------------------------------------------------------

function parseBal(value?: string | number) {
  const n = typeof value === 'string' ? parseFloat(value) : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function AccountStockBalance() {
  const theme = useTheme();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stockData, setStockData] = useState<UserStockBalanceData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStockBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadStockBalance = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        setError('Authentication required. Please login again.');
        return;
      }

      const response = await userAccountApi.getStockBalance(userToken);

      if (response.stock_balance && response.stock_balance.length > 0) {
        setStockData(response.stock_balance[0]);
      } else {
        setError('No stock balance data found');
        setStockData(null);
      }
    } catch (err: any) {
      const errorMessage = userAccountApi.formatErrorMessage(err);
      setError(errorMessage);

      if (errorMessage.toLowerCase().includes('authentication')) {
        enqueueSnackbar(errorMessage, { variant: 'error' });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const networkRows = NETWORKS.map((config) => {
    const sme = parseBal(stockData?.[`${config.key}_sme_bal`]);
    const cg = parseBal(stockData?.[`${config.key}_cg_bal`]);
    const g = parseBal(stockData?.[`${config.key}_g_bal`]);

    return {
      ...config,
      sme,
      cg,
      g,
      total: sme + cg + g,
      enabled: {
        sme: isOn(stockData?.[`${config.key}_sme`]),
        cg: isOn(stockData?.[`${config.key}_cg`]),
        g: isOn(stockData?.[`${config.key}_g`]),
      },
    };
  });

  const grandTotal = networkRows.reduce((sum, row) => sum + row.total, 0);
  const enabledCount = networkRows.reduce(
    (sum, row) =>
      sum + (row.enabled.sme ? 1 : 0) + (row.enabled.cg ? 1 : 0) + (row.enabled.g ? 1 : 0),
    0
  );

  if (loading) {
    return (
      <Stack spacing={3}>
        <Skeleton variant="rounded" height={140} />
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Skeleton variant="rounded" height={260} />
            </Grid>
          ))}
        </Grid>
      </Stack>
    );
  }

  if (error && !stockData) {
    return (
      <Card sx={{ p: 4, textAlign: 'center' }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            bgcolor: alpha(theme.palette.error.main, 0.08),
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2,
          }}
        >
          <Iconify icon="eva:alert-triangle-fill" width={32} sx={{ color: 'error.main' }} />
        </Box>
        <Typography variant="h6" gutterBottom>
          Unable to load stock balance
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {error}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Iconify icon="eva:refresh-fill" />}
          onClick={() => loadStockBalance()}
        >
          Try again
        </Button>
      </Card>
    );
  }

  return (
    <Stack spacing={3}>
      {error && (
        <Alert severity="warning" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Summary */}
      <Card
        sx={{
          p: { xs: 2.5, md: 3 },
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.92)} 0%, ${alpha(
            theme.palette.primary.dark,
            0.98
          )} 100%)`,
          color: 'primary.contrastText',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            right: -40,
            top: -40,
            width: 180,
            height: 180,
            borderRadius: '50%',
            bgcolor: alpha('#fff', 0.08),
          }}
        />
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
        >
          <Box>
            <Typography variant="overline" sx={{ opacity: 0.8 }}>
              Total stock balance
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, mt: 0.5, mb: 1 }}>
              {fNaira(grandTotal)}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {stockData?.username && (
                <Chip
                  size="small"
                  label={stockData.username}
                  sx={{ bgcolor: alpha('#fff', 0.16), color: 'inherit' }}
                />
              )}
              <Chip
                size="small"
                label={`${enabledCount} services enabled`}
                sx={{ bgcolor: alpha('#fff', 0.16), color: 'inherit' }}
              />
            </Box>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              component={RouterLink}
              to={PATH_DASHBOARD.stock.history}
              variant="contained"
              color="inherit"
              sx={{
                bgcolor: alpha('#fff', 0.16),
                color: 'inherit',
                '&:hover': { bgcolor: alpha('#fff', 0.24) },
              }}
              startIcon={<Iconify icon="eva:list-fill" />}
            >
              History
            </Button>
            <Tooltip title="Refresh">
              <IconButton
                onClick={() => loadStockBalance(true)}
                disabled={refreshing}
                sx={{
                  bgcolor: alpha('#fff', 0.16),
                  color: 'inherit',
                  '&:hover': { bgcolor: alpha('#fff', 0.24) },
                }}
              >
                <Iconify
                  icon="eva:refresh-fill"
                  sx={{
                    animation: refreshing ? 'spin 1s linear infinite' : 'none',
                    '@keyframes spin': {
                      from: { transform: 'rotate(0deg)' },
                      to: { transform: 'rotate(360deg)' },
                    },
                  }}
                />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Card>

      {/* Network cards */}
      <Grid container spacing={2.5}>
        {networkRows.map((network) => (
          <Grid item xs={12} sm={6} lg={3} key={network.key}>
            <Card
              sx={{
                height: '100%',
                borderTop: `3px solid ${network.brand}`,
                transition: 'box-shadow 0.2s',
                '&:hover': {
                  boxShadow: theme.customShadows?.z8 || theme.shadows[8],
                },
              }}
            >
              <Box sx={{ p: 2.5 }}>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 1.5,
                      bgcolor: alpha(network.brand, 0.14),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      flexShrink: 0,
                    }}
                  >
                    <Box
                      component="img"
                      src={network.logo}
                      alt={network.network}
                      onError={(e: any) => {
                        e.currentTarget.style.display = 'none';
                        const sibling = e.currentTarget.nextElementSibling;
                        if (sibling) sibling.style.display = 'flex';
                      }}
                      sx={{ width: 32, height: 32, objectFit: 'contain' }}
                    />
                    <Typography
                      sx={{
                        display: 'none',
                        fontWeight: 800,
                        fontSize: 14,
                        color: network.brand,
                      }}
                    >
                      {network.network.slice(0, 2).toUpperCase()}
                    </Typography>
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                      {network.network}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Network stock
                    </Typography>
                  </Box>
                </Stack>

                <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                  {fNaira(network.total)}
                </Typography>

                <Divider sx={{ mb: 1.5 }} />

                <Stack spacing={1.25}>
                  {TYPES.map((type) => {
                    const amount = network[type.field];
                    const enabled = network.enabled[type.field];

                    return (
                      <Stack
                        key={type.field}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                      >
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: enabled ? 'success.main' : 'grey.400',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {type.short}
                          </Typography>
                          <Chip
                            label={enabled ? 'On' : 'Off'}
                            size="small"
                            color={enabled ? 'success' : 'default'}
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.65rem' }}
                          />
                        </Stack>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 600,
                            color: amount > 0 ? 'text.primary' : 'text.disabled',
                          }}
                        >
                          {fNaira(amount)}
                        </Typography>
                      </Stack>
                    );
                  })}
                </Stack>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="caption" color="text.secondary">
        SME = SME · CG = Corporate Gifting · G = Gifting. “On/Off” shows whether that stock type is
        enabled for your account.
      </Typography>
    </Stack>
  );
}
