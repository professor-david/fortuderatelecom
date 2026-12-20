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
import rechargeCardFetchApi, {
  RechargeCardPlan,
  Network,
} from '../../services/user/rechargeCardFetch';

// ----------------------------------------------------------------------

type PlanRow = RechargeCardPlan & { network?: string };

const formatAmount = (amount: string | number | null | undefined) => {
  if (amount == null || amount === '') return '0.00';
  if (typeof amount === 'string' && amount.includes('₦')) return amount.replace('₦', '');
  const n = parseFloat(String(amount).replace(/,/g, '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(n)) return '0.00';
  return n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// ----------------------------------------------------------------------

export default function RechargeCardDocumentationPage() {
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
  const endpointUrl = `${baseUrl}/api/recharge_card`;
  const sampleToken = user?.apikey || 'your_api_token_here';
  const sampleCardName = appName.replace(/\s+/g, '').slice(0, 20) || 'API';
  const headerBg = alpha(theme.palette.primary.main, 0.12);
  const rowAltBg = alpha(theme.palette.primary.main, 0.08);
  const rowCardBg = alpha(theme.palette.primary.main, 0.1);

  const [loading, setLoading] = useState(true);
  const [networks, setNetworks] = useState<Network[]>([]);
  const [rechargePlans, setRechargePlans] = useState<PlanRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [networkSearch, setNetworkSearch] = useState('');
  const [plansSearch, setPlansSearch] = useState('');
  const [networkDense, setNetworkDense] = useState(false);
  const [plansDense, setPlansDense] = useState(false);
  const [networkPage, setNetworkPage] = useState(0);
  const [networkRowsPerPage, setNetworkRowsPerPage] = useState(10);
  const [plansPage, setPlansPage] = useState(0);
  const [plansRowsPerPage, setPlansRowsPerPage] = useState(10);

  const paramsJson = `{
  "network": 1,
  "plan_type": 1,
  "quantity": 2,
  "card_name": "${sampleCardName}"
}`;

  const phpSample = `$payload = array(
    'network' => 1,
    'plan_type' => 1,
    'quantity' => 2,
    'card_name' => '${sampleCardName}'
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
  "request-id": "Recharge_card_12345678900",
  "transid": "Recharge_card_12345678900",
  "amount": 200,
  "quantity": 2,
  "status": "success",
  "message": "MTN Recharge Card Printing Successful",
  "card_name": "${sampleCardName}",
  "oldbal": "${user?.bal || '42686'}",
  "newbal": "${user?.bal ? (parseFloat(String(user.bal)) - 200).toFixed(2) : '42486.00'}",
  "system": "API",
  "serial": "856073001_3,348311767_4",
  "pin": "pin1,pin2",
  "load_pin": "*555#",
  "check_balance": "*556#"
}`;

  const filteredNetworks = useMemo(() => {
    const q = networkSearch.trim().toLowerCase();
    if (!q) return networks;
    return networks.filter(
      (n) =>
        String(n.network || '')
          .toLowerCase()
          .includes(q) || String(n.plan_id || '').toLowerCase().includes(q)
    );
  }, [networks, networkSearch]);

  const filteredPlans = useMemo(() => {
    const q = plansSearch.trim().toLowerCase();
    if (!q) return rechargePlans;
    return rechargePlans.filter((p) => {
      const hay = [p.plan_id, p.network, p.name, p.plan_type, p.amount]
        .map((v) => String(v ?? '').toLowerCase())
        .join(' ');
      return hay.includes(q);
    });
  }, [rechargePlans, plansSearch]);

  const pagedNetworks = filteredNetworks.slice(
    networkPage * networkRowsPerPage,
    networkPage * networkRowsPerPage + networkRowsPerPage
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
      const userToken = localStorage.getItem('accessToken') || '';
      const networksData = await rechargeCardFetchApi.getNetworks();
      const networkList = networksData.network || [];
      setNetworks(networkList);

      const planResults = await Promise.all(
        networkList.map(async (network) => {
          try {
            const res = await rechargeCardFetchApi.getRechargeCardPlans(
              userToken,
              String(network.plan_id)
            );
            return (res.plan || []).map((plan) => ({
              ...plan,
              network: plan.network || network.network,
            }));
          } catch {
            return [] as PlanRow[];
          }
        })
      );
      setRechargePlans(planResults.flat());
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
        <title>{`${appName} — Recharge Card API`}</title>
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
          heading="Recharge Card API"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Documentation', href: '/documentation' },
            { name: 'Recharge Card' },
          ]}
          sx={{ mb: 2 }}
        />

        <Typography sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.7, maxWidth: 720 }}>
          This section describes how to integrate Recharge Card (airtime PIN printing) services with
          the <strong>{appName}</strong> RESTful API.
        </Typography>

        <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>
          All requests must be authenticated using your API key. Quantity must be between 1 and 100.
        </Alert>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Iconify icon="eva:globe-outline" width={20} sx={{ color: 'text.secondary' }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Available Parameters
            </Typography>
          </Stack>
          <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
            When purchasing recharge cards, include the following fields:
          </Typography>
          <CodeBlock code={paramsJson} />
        </Box>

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
          <TableToolbar badge="Network Providers" search={networkSearch} onSearch={setNetworkSearch} />

          <Box sx={{ px: { xs: 1.5, sm: 2 }, pt: 2, pb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Network List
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
                    key={network.plan_id}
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
                    <TableCell sx={{ fontWeight: 700 }}>Network ID</TableCell>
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
                        key={network.plan_id}
                        sx={{ bgcolor: idx % 2 === 1 ? rowAltBg : 'transparent' }}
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

        <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
          Recharge Card Plans
        </Typography>

        <Card
          sx={{
            mb: 4,
            borderRadius: 2,
            boxShadow: theme.customShadows?.card || theme.shadows[2],
            overflow: 'hidden',
          }}
        >
          <TableToolbar
            badge="Recharge Card Plans"
            search={plansSearch}
            onSearch={setPlansSearch}
          />

          {isMobile ? (
            <Stack spacing={1.25} sx={{ p: 1.5 }}>
              {pagedPlans.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  No recharge card plans found
                </Typography>
              ) : (
                pagedPlans.map((plan, index) => (
                  <Box
                    key={`${plan.network}-${plan.plan_id}-${index}`}
                    sx={{
                      p: 1.75,
                      borderRadius: 1.5,
                      border: '1px solid',
                      bgcolor: index % 2 === 1 ? rowCardBg : 'background.paper',
                      borderColor:
                        index % 2 === 1 ? alpha(theme.palette.primary.main, 0.28) : 'divider',
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {plan.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {plan.network || '—'} · {plan.plan_type || '—'}
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        ₦{formatAmount(plan.amount)}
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
                    <TableCell sx={{ fontWeight: 700 }}>Network</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Plan Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Plan Type</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Price</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedPlans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Typography variant="body2" color="text.secondary">
                          No recharge card plans found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedPlans.map((plan, index) => (
                      <TableRow
                        key={`${plan.network}-${plan.plan_id}-${index}`}
                        sx={{ bgcolor: index % 2 === 1 ? rowAltBg : 'transparent' }}
                      >
                        <TableCell>
                          <Typography variant="body2">{plan.plan_id}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{plan.network || '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{plan.name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{plan.plan_type || '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">₦{formatAmount(plan.amount)}</Typography>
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

        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
          <Iconify icon="mdi:cart" width={22} sx={{ color: 'text.primary' }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Purchase Recharge Card
          </Typography>
        </Stack>
        <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
          To purchase recharge cards, make a POST request to:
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
