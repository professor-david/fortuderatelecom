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
import pricingFetchApi, { CableService, CableId } from '../../services/user/pricingFetch';

// ----------------------------------------------------------------------

const formatAmount = (amount: string | number | null | undefined) => {
  if (amount == null || amount === '') return '0.00';
  const n = parseFloat(String(amount).replace(/,/g, ''));
  if (!Number.isFinite(n)) return '0.00';
  return n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// ----------------------------------------------------------------------

export default function CableDocumentationPage() {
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
  const endpointUrl = `${baseUrl}/api/cable`;
  const sampleIuc = '1234567890';
  const sampleToken = user?.apikey || 'your_api_token_here';
  const headerBg = alpha(theme.palette.primary.main, 0.12);
  const rowAltBg = alpha(theme.palette.primary.main, 0.08);
  const rowCardBg = alpha(theme.palette.primary.main, 0.1);

  const [loading, setLoading] = useState(true);
  const [cableServices, setCableServices] = useState<CableService[]>([]);
  const [cableIds, setCableIds] = useState<CableId[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [providerSearch, setProviderSearch] = useState('');
  const [plansSearch, setPlansSearch] = useState('');
  const [providerDense, setProviderDense] = useState(false);
  const [plansDense, setPlansDense] = useState(false);
  const [providerPage, setProviderPage] = useState(0);
  const [providerRowsPerPage, setProviderRowsPerPage] = useState(10);
  const [plansPage, setPlansPage] = useState(0);
  const [plansRowsPerPage, setPlansRowsPerPage] = useState(10);

  const paramsJson = `{
  "cable": 1,
  "iuc": "${sampleIuc}",
  "cable_plan": 1,
  "bypass": false,
  "request-id": "Cable_12345678900"
}`;

  const phpSample = `$payload = array(
    'cable' => 1,
    'iuc' => '${sampleIuc}',
    'cable_plan' => 1,
    'bypass' => false,
    'request-id' => 'Cable_12345678900'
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
  "cable_name": "DSTV",
  "request-id": "Cable_12345678900",
  "amount": "12000",
  "charges": 6000,
  "status": "success",
  "message": "successfully purchase DSTV joli joli ₦12000 to ${sampleIuc}",
  "iuc": "${sampleIuc}",
  "oldbal": "${user?.bal || '110128'}",
  "newbal": "${user?.bal ? (parseFloat(String(user.bal)) - 6000).toFixed(2) : '92128.00'}",
  "system": "API",
  "plan_name": "joli joli"
}`;

  const filteredProviders = useMemo(() => {
    const q = providerSearch.trim().toLowerCase();
    if (!q) return cableIds;
    return cableIds.filter(
      (c) =>
        String(c.cable_name || '')
          .toLowerCase()
          .includes(q) || String(c.plan_id || '').toLowerCase().includes(q)
    );
  }, [cableIds, providerSearch]);

  const filteredPlans = useMemo(() => {
    const q = plansSearch.trim().toLowerCase();
    if (!q) return cableServices;
    return cableServices.filter((p) => {
      const hay = [p.plan_id, p.cable_name, p.plan_name, p.plan_price]
        .map((v) => String(v ?? '').toLowerCase())
        .join(' ');
      return hay.includes(q);
    });
  }, [cableServices, plansSearch]);

  const pagedProviders = filteredProviders.slice(
    providerPage * providerRowsPerPage,
    providerPage * providerRowsPerPage + providerRowsPerPage
  );

  const pagedPlans = filteredPlans.slice(
    plansPage * plansRowsPerPage,
    plansPage * plansRowsPerPage + plansRowsPerPage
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
      const [cableServicesData, cableIdsData] = await Promise.all([
        pricingFetchApi.getCableServices(),
        pricingFetchApi.getCableIds(),
      ]);
      setCableServices(cableServicesData.plan || []);
      setCableIds(cableIdsData.plan || []);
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

  useEffect(() => setProviderPage(0), [providerSearch]);
  useEffect(() => setPlansPage(0), [plansSearch]);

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
        <title>{`${appName} — Cable Subscription API`}</title>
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
          heading="Cable Subscription API"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Documentation', href: '/documentation' },
            { name: 'Cable Sub Vending' },
          ]}
          sx={{ mb: 2 }}
        />

        <Typography sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.7, maxWidth: 720 }}>
          This section describes how to integrate Cable Subscription services with the{' '}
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
            When making a cable subscription request, include the following fields:
          </Typography>
          <CodeBlock code={paramsJson} />
        </Box>

        {/* Cable Providers */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <Iconify icon="solar:tv-bold-duotone" width={22} sx={{ color: 'text.secondary' }} />
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Cable Providers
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
            badge="Cable Providers"
            search={providerSearch}
            onSearch={setProviderSearch}
          />

          <Box sx={{ px: { xs: 1.5, sm: 2 }, pt: 2, pb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Provider List
            </Typography>
          </Box>

          {isMobile ? (
            <Stack spacing={1.25} sx={{ px: 1.5, pb: 1 }}>
              {pagedProviders.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  No providers found
                </Typography>
              ) : (
                pagedProviders.map((cable, idx) => (
                  <Box
                    key={cable.plan_id}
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
                        {cable.cable_name}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ fontFamily: 'ui-monospace, monospace', color: 'text.secondary' }}
                      >
                        ID: {cable.plan_id || '—'}
                      </Typography>
                    </Stack>
                  </Box>
                ))
              )}
            </Stack>
          ) : (
            <TableContainer>
              <Table size={providerDense ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Cable Provider</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Provider ID</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedProviders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2}>
                        <Typography variant="body2" color="text.secondary">
                          No providers found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedProviders.map((cable, idx) => (
                      <TableRow
                        key={cable.plan_id}
                        sx={{
                          bgcolor: idx % 2 === 1 ? rowAltBg : 'transparent',
                        }}
                      >
                        <TableCell>
                          <Typography variant="body2">{cable.cable_name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{cable.plan_id || '—'}</Typography>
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
                  checked={providerDense}
                  onChange={(e) => setProviderDense(e.target.checked)}
                  size="small"
                />
              }
              label="Dense padding"
              sx={{ m: 0 }}
            />
            <TablePagination
              component="div"
              count={filteredProviders.length}
              page={providerPage}
              onPageChange={(_e, page) => setProviderPage(page)}
              rowsPerPage={providerRowsPerPage}
              onRowsPerPageChange={(e) => {
                setProviderRowsPerPage(parseInt(e.target.value, 10));
                setProviderPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{ border: 0 }}
            />
          </Stack>
        </Card>

        {/* Cable Plans */}
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
          Cable Plans
        </Typography>

        <Card
          sx={{
            mb: 4,
            borderRadius: 2,
            boxShadow: theme.customShadows?.card || theme.shadows[2],
            overflow: 'hidden',
          }}
        >
          <TableToolbar badge="Cable Plans" search={plansSearch} onSearch={setPlansSearch} />

          {isMobile ? (
            <Stack spacing={1.25} sx={{ p: 1.5 }}>
              {pagedPlans.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  No cable plans found
                </Typography>
              ) : (
                pagedPlans.map((plan, index) => (
                  <Box
                    key={`${plan.cable_name}-${plan.plan_name}-${index}`}
                    sx={{
                      p: 1.75,
                      borderRadius: 1.5,
                      border: '1px solid',
                      bgcolor: index % 2 === 1 ? rowCardBg : 'background.paper',
                      borderColor:
                        index % 2 === 1 ? alpha(theme.palette.primary.main, 0.28) : 'divider',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      spacing={1}
                      sx={{ mb: 1 }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {plan.plan_name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {plan.cable_name}
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        ₦{formatAmount(plan.plan_price)}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Plan ID: <strong>{plan.plan_id}</strong>
                    </Typography>
                  </Box>
                ))
              )}
            </Stack>
          ) : (
            <TableContainer>
              <Table size={plansDense ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Plan ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Cable Provider</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Plan Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Price</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedPlans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary">
                          No cable plans found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedPlans.map((plan, index) => (
                      <TableRow
                        key={`${plan.cable_name}-${plan.plan_name}-${index}`}
                        sx={{
                          bgcolor: index % 2 === 1 ? rowAltBg : 'transparent',
                        }}
                      >
                        <TableCell>
                          <Typography variant="body2">{plan.plan_id}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{plan.cable_name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{plan.plan_name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">₦{formatAmount(plan.plan_price)}</Typography>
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
                  checked={plansDense}
                  onChange={(e) => setPlansDense(e.target.checked)}
                  size="small"
                />
              }
              label="Dense padding"
              sx={{ m: 0 }}
            />
            <TablePagination
              component="div"
              count={filteredPlans.length}
              page={plansPage}
              onPageChange={(_e, page) => setPlansPage(page)}
              rowsPerPage={plansRowsPerPage}
              onRowsPerPageChange={(e) => {
                setPlansRowsPerPage(parseInt(e.target.value, 10));
                setPlansPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25, 50]}
              sx={{ border: 0 }}
            />
          </Stack>
        </Card>

        {/* Purchase */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
          <Iconify icon="mdi:cart" width={22} sx={{ color: 'text.primary' }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Purchase Cable
          </Typography>
        </Stack>
        <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
          To purchase a cable subscription, make a POST request to:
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
