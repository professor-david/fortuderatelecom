import { Helmet } from 'react-helmet-async';
import { useMemo, useState, useEffect } from 'react';
// @mui
import {
  Typography,
  Box,
  Card,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Alert,
  IconButton,
  Tooltip,
  Stack,
  Divider,
  TextField,
  InputAdornment,
  FormControlLabel,
  Switch,
  Chip,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
// hooks
import { useSettings } from '../../hooks/useSettings';
import useResponsive from '../../hooks/useResponsive';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// settings
import { useSettingsContext } from '../../components/settings';
// components
import { useSnackbar } from '../../components/snackbar';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// services
import pricingFetchApi, { NetworkPlan } from '../../services/user/pricingFetch';

// ----------------------------------------------------------------------

export default function AirtimeDocumentationPage() {
  const theme = useTheme();
  const { general } = useSettings();
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useResponsive('down', 'md');
  const isSmallMobile = useResponsive('down', 'sm');
  const isExtraSmall = useResponsive('down', 480);

  const appName = general?.app_name || 'API';
  const baseUrl = process.env.REACT_APP_HOST_API_KEY || '';
  const endpointUrl = `${baseUrl}/api/topup`;
  const samplePhone = user?.phone || '08012345678';
  const sampleToken = user?.apikey || 'your_api_token_here';
  const headerBg = alpha(theme.palette.primary.main, 0.12);
  const rowAltBg = alpha(theme.palette.primary.main, 0.08);
  const rowCardBg = alpha(theme.palette.primary.main, 0.1);

  const [loading, setLoading] = useState(true);
  const [networkPlans, setNetworkPlans] = useState<NetworkPlan[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [networkSearch, setNetworkSearch] = useState('');
  const [networkDense, setNetworkDense] = useState(false);
  const [networkPage, setNetworkPage] = useState(0);
  const [networkRowsPerPage, setNetworkRowsPerPage] = useState(10);

  const paramsJson = `{
  "network": 1,
  "phone": "${samplePhone}",
  "plan_type": "VTU",
  "amount": 100,
  "bypass": false,
  "request-id": "Airtime_12345678900"
}`;

  const phpSample = `$payload = array(
    'network' => 1,
    'phone' => '${samplePhone}',
    'plan_type' => 'VTU',
    'bypass' => false,
    'amount' => 100,
    'request-id' => 'Airtime_12345678900'
);
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, '${endpointUrl}');
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$headers = [
    "Authorization: Token ${sampleToken}",
    'Content-Type: application/json'
];
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
$response = curl_exec($ch);
curl_close($ch);`;

  const responseSample = `{
  "network": "MTN",
  "request-id": "Airtime_12345678900",
  "amount": 100,
  "discount": 97,
  "status": "success",
  "message": "successfully purchase MTN VTU to ${samplePhone} , ₦100",
  "response": "successfully purchase MTN VTU to ${samplePhone} , ₦100",
  "phone_number": "${samplePhone}",
  "oldbal": "${user?.bal || '110225'}",
  "newbal": "${user?.bal ? (parseFloat(String(user.bal)) - 97).toFixed(2) : '110128'}",
  "system": "API",
  "plan_type": "VTU"
}`;

  const filteredNetworks = useMemo(() => {
    const q = networkSearch.trim().toLowerCase();
    if (!q) return networkPlans;
    return networkPlans.filter(
      (n) =>
        String(n.network || '')
          .toLowerCase()
          .includes(q) || String(n.plan_id || '').toLowerCase().includes(q)
    );
  }, [networkPlans, networkSearch]);

  const pagedNetworks = filteredNetworks.slice(
    networkPage * networkRowsPerPage,
    networkPage * networkRowsPerPage + networkRowsPerPage
  );

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      enqueueSnackbar('Copied to clipboard', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to copy', { variant: 'error' });
    }
  };

  const fetchData = async () => {
    if (!user?.apikey) {
      setError('API key not available. Please login again.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const pricingData = await pricingFetchApi.getAllPricingData();
      setNetworkPlans(pricingData.network_plans || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      enqueueSnackbar('Failed to load data', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => setNetworkPage(0), [networkSearch]);

  const CodeBlock = ({ code, label }: { code: string; label?: string }) => (
    <Box
      sx={{
        position: 'relative',
        bgcolor: '#1e2430',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      {label && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <Typography variant="caption" sx={{ color: 'grey.400' }}>
            {label}
          </Typography>
          <Tooltip title="Copy">
            <IconButton size="small" onClick={() => handleCopyCode(code)} sx={{ color: 'grey.300' }}>
              <Iconify icon="eva:copy-outline" width={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      )}
      {!label && (
        <Tooltip title="Copy">
          <IconButton
            size="small"
            onClick={() => handleCopyCode(code)}
            sx={{ position: 'absolute', top: 8, right: 8, color: 'grey.300', zIndex: 1 }}
          >
            <Iconify icon="eva:copy-outline" width={16} />
          </IconButton>
        </Tooltip>
      )}
      <Box
        sx={{
          p: isSmallMobile ? 1.5 : 2.5,
          color: '#e8eaed',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
          overflowX: 'auto',
        }}
      >
        <pre style={{ margin: 0, whiteSpace: 'pre' }}>{code}</pre>
      </Box>
    </Box>
  );

  const TableToolbar = ({
    badge,
    search,
    onSearch,
  }: {
    badge: string;
    search: string;
    onSearch: (v: string) => void;
  }) => (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      justifyContent="space-between"
      sx={{
        px: { xs: 1.5, sm: 2 },
        py: 1.5,
        bgcolor: headerBg,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Chip
        icon={<Iconify icon="eva:checkmark-circle-2-fill" width={16} />}
        label={badge}
        size="small"
        sx={{
          alignSelf: { xs: 'flex-start', sm: 'center' },
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          fontWeight: 600,
          '& .MuiChip-icon': { color: 'inherit' },
        }}
      />
      <TextField
        size="small"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search..."
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="eva:search-fill" width={18} sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        }}
        sx={{
          width: { xs: 1, sm: 240 },
          bgcolor: 'background.paper',
          borderRadius: 1,
          '& .MuiOutlinedInput-root': {
            borderRadius: 1.5,
          },
        }}
      />
    </Stack>
  );

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>{`${appName} — Airtime Purchase API`}</title>
      </Helmet>

      <Container
        disableGutters={isMobile}
        maxWidth={themeStretch ? false : isMobile ? false : 'lg'}
        sx={{
          px: isExtraSmall ? 1.5 : isSmallMobile ? 2 : 3,
          py: isExtraSmall ? 1.5 : 3,
          width: '100%',
        }}
      >
        <CustomBreadcrumbs
          heading="Airtime Purchase API"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Documentation', href: '/documentation' },
            { name: 'Airtime Vending' },
          ]}
          sx={{ mb: 2 }}
        />

        <Typography sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.7, maxWidth: 720 }}>
          This section describes how to integrate Airtime Purchase services with the{' '}
          <strong>{appName}</strong> RESTful API.
        </Typography>

        <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>
          All requests must be authenticated using your API key.
        </Alert>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Available Parameters */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Iconify icon="eva:globe-outline" width={20} sx={{ color: 'text.secondary' }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Available Parameters
            </Typography>
          </Stack>
          <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
            When making an airtime purchase request, include the following fields:
          </Typography>
          <CodeBlock code={paramsJson} />
        </Box>

        {/* Networks */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <Iconify icon="eva:smartphone-outline" width={22} sx={{ color: 'text.secondary' }} />
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Networks
          </Typography>
        </Stack>

        <Card
          sx={{
            mb: 4,
            borderRadius: 2,
            boxShadow: theme.customShadows?.card || theme.shadows[2],
            overflow: 'hidden',
          }}
        >
          <TableToolbar
            badge="Network Plans"
            search={networkSearch}
            onSearch={setNetworkSearch}
          />

          <Box sx={{ px: { xs: 1.5, sm: 2 }, pt: 2, pb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Network Plan
            </Typography>
          </Box>

          {isMobile ? (
            <Stack spacing={1.25} sx={{ px: 1.5, pb: 1 }}>
              {pagedNetworks.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  No networks found
                </Typography>
              ) : (
                pagedNetworks.map((network, idx) => (
                  <Box
                    key={network.id}
                    sx={{
                      p: 1.75,
                      borderRadius: 1.5,
                      bgcolor: idx % 2 === 0 ? 'background.paper' : rowCardBg,
                      border: '1px solid',
                      borderColor: idx % 2 === 0 ? 'divider' : alpha(theme.palette.primary.main, 0.28),
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {network.network}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ fontFamily: 'ui-monospace, monospace', color: 'text.secondary' }}
                      >
                        ID: {network.plan_id || '—'}
                      </Typography>
                    </Stack>
                  </Box>
                ))
              )}
            </Stack>
          ) : (
            <TableContainer>
              <Table size={networkDense ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Network</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Plan ID</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedNetworks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2}>
                        <Typography variant="body2" color="text.secondary">
                          No networks found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedNetworks.map((network, idx) => (
                      <TableRow
                        key={network.id}
                        sx={{
                          bgcolor: idx % 2 === 1 ? rowAltBg : 'transparent',
                        }}
                      >
                        <TableCell>
                          <Typography variant="body2">{network.network}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{network.plan_id || '—'}</Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            sx={{ px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}
          >
            <FormControlLabel
              control={
                <Switch
                  checked={networkDense}
                  onChange={(e) => setNetworkDense(e.target.checked)}
                  size="small"
                />
              }
              label="Dense padding"
              sx={{ m: 0 }}
            />
            <TablePagination
              component="div"
              count={filteredNetworks.length}
              page={networkPage}
              onPageChange={(_e, page) => setNetworkPage(page)}
              rowsPerPage={networkRowsPerPage}
              onRowsPerPageChange={(e) => {
                setNetworkRowsPerPage(parseInt(e.target.value, 10));
                setNetworkPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{ border: 0 }}
            />
          </Stack>
        </Card>

        {/* Purchase */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
          <Iconify icon="mdi:cart" width={22} sx={{ color: 'text.primary' }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Purchase Airtime
          </Typography>
        </Stack>
        <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
          To purchase airtime, make a POST request to:
        </Typography>

        <Box
          sx={{
            p: 1.75,
            mb: 2.5,
            borderRadius: 1.5,
            bgcolor: '#1e2430',
            color: '#e8eaed',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
            overflowX: 'auto',
          }}
        >
          {endpointUrl}
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Code Sample
        </Typography>
        <Box sx={{ mb: 2.5 }}>
          <CodeBlock code={phpSample} label="PHP · cURL" />
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Expected Response
        </Typography>
        <Box sx={{ mb: 2 }}>
          <CodeBlock code={responseSample} label="JSON" />
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
          For assistance with API integration, please contact support
          {general?.app_email ? (
            <>
              {' '}
              at{' '}
              <Box
                component="a"
                href={`mailto:${general.app_email}`}
                sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}
              >
                {general.app_email}
              </Box>
            </>
          ) : (
            '.'
          )}
        </Typography>
      </Container>
    </>
  );
}
