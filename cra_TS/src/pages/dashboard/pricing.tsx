// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useCallback, useMemo, ReactNode, Children } from 'react';
// @mui
import { alpha } from '@mui/material/styles';
import {
  Container,
  Typography,
  Card,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Chip,
  Stack,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  IconButton,
  FormControl,
  FormControlLabel,
  Switch,
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import useResponsive from '../../hooks/useResponsive';
// components
import { useSnackbar } from '../../components/snackbar';
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// services
import pricingFetchApi, {
  NetworkPlan,
  DataPlan,
  CableId,
} from '../../services/user/pricingFetch';

// ----------------------------------------------------------------------

function matchesSearch(haystack: Array<string | number | null | undefined>, query: string) {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return haystack.some((v) => String(v ?? '').toLowerCase().includes(q));
}

type SectionProps = {
  title: string;
  search: string;
  onSearch: (value: string) => void;
  searchPlaceholder?: string;
  filterChips?: ReactNode;
  dense: boolean;
  onDense: (checked: boolean) => void;
  page: number;
  rowsPerPage: number;
  count: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
  tableHead: ReactNode;
  tableBody: ReactNode;
  mobileList: ReactNode;
  emptyLabel: string;
};

function PricingSection({
  title,
  search,
  onSearch,
  searchPlaceholder = 'Search…',
  filterChips,
  dense,
  onDense,
  page,
  rowsPerPage,
  count,
  onPageChange,
  onRowsPerPageChange,
  tableHead,
  tableBody,
  mobileList,
  emptyLabel,
}: SectionProps) {
  const isMobile = useResponsive('down', 'md');
  const rowsOptions = isMobile ? [5, 10] : [5, 10, 25];
  const from = count === 0 ? 0 : page * rowsPerPage + 1;
  const to = Math.min(count, (page + 1) * rowsPerPage);
  const lastPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1);

  return (
    <Card
      sx={{
        overflow: 'hidden',
        border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
        boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.primary.main, 0.06)}`,
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          pt: 2.5,
          pb: 2,
          background: (theme) =>
            `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(
              theme.palette.secondary.main,
              0.06
            )} 55%, transparent 100%)`,
          borderBottom: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        }}
      >
        <Stack spacing={1.5}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.dark' }}>
            {title}
          </Typography>

          <TextField
            fullWidth
            size="small"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={searchPlaceholder}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'primary.light' }} width={18} />
                </InputAdornment>
              ),
            }}
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 1,
              '& .MuiOutlinedInput-root': {
                '&.Mui-focused fieldset': {
                  borderColor: 'primary.main',
                },
              },
            }}
          />

          {filterChips}
        </Stack>
      </Box>

      {count === 0 ? (
        <Box sx={{ px: 3, py: 5, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            {emptyLabel}
          </Typography>
        </Box>
      ) : isMobile ? (
        <Box sx={{ px: 2, pb: 2, pt: 1.5 }}>
          <Stack spacing={1.25}>
            {Children.map(mobileList, (child, index) => (
              <Box
                key={index}
                sx={{
                  px: 1.75,
                  py: 1.5,
                  borderRadius: 1.5,
                  bgcolor: (theme) =>
                    index % 2 === 0
                      ? alpha(theme.palette.primary.main, 0.05)
                      : alpha(theme.palette.primary.main, 0.02),
                  border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
                }}
              >
                {child}
              </Box>
            ))}
          </Stack>
        </Box>
      ) : (
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size={dense ? 'small' : 'medium'}>
            <TableHead>
              <TableRow
                sx={{
                  '& .MuiTableCell-head': {
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                    color: 'primary.dark',
                    fontWeight: 700,
                  },
                }}
              >
                {tableHead}
              </TableRow>
            </TableHead>
            <TableBody
              sx={{
                '& .MuiTableRow-root:nth-of-type(odd)': {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                },
                '& .MuiTableRow-root:nth-of-type(even)': {
                  bgcolor: 'background.paper',
                },
                '& .MuiTableRow-root:hover': {
                  bgcolor: (theme) => `${alpha(theme.palette.primary.main, 0.08)} !important`,
                },
              }}
            >
              {tableBody}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Compact brand pagination — works on mobile */}
      <Box
        sx={{
          px: { xs: 1.5, sm: 2.5 },
          py: 1.5,
          borderTop: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.02),
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.25}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
            {!isMobile && (
              <FormControlLabel
                label="Dense"
                control={
                  <Switch
                    size="small"
                    checked={dense}
                    onChange={(e) => onDense(e.target.checked)}
                    color="primary"
                  />
                }
                sx={{
                  m: 0,
                  mr: 1,
                  '& .MuiFormControlLabel-label': { typography: 'caption', color: 'text.secondary' },
                }}
              />
            )}

            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                Rows
              </Typography>
              <FormControl size="small">
                <Select
                  value={rowsPerPage}
                  onChange={(e) => {
                    onRowsPerPageChange(Number(e.target.value));
                    onPageChange(0);
                  }}
                  sx={{
                    minWidth: 64,
                    height: 32,
                    typography: 'caption',
                    fontWeight: 700,
                    bgcolor: 'background.paper',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: (theme) => alpha(theme.palette.primary.main, 0.24),
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  {rowsOptions.map((n) => (
                    <MenuItem key={n} value={n}>
                      {n}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              {from}–{to} of {count}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5}>
            <IconButton
              size="small"
              disabled={page <= 0}
              onClick={() => onPageChange(page - 1)}
              sx={{
                border: '1px solid',
                borderColor: (theme) => alpha(theme.palette.primary.main, 0.2),
                color: 'primary.main',
                '&.Mui-disabled': { borderColor: 'divider', color: 'text.disabled' },
              }}
            >
              <Iconify icon="eva:arrow-ios-back-fill" width={18} />
            </IconButton>
            <Typography
              variant="caption"
              sx={{
                px: 1,
                minWidth: 52,
                textAlign: 'center',
                fontWeight: 700,
                color: 'primary.main',
              }}
            >
              {count === 0 ? 0 : page + 1}/{lastPage + 1}
            </Typography>
            <IconButton
              size="small"
              disabled={page >= lastPage}
              onClick={() => onPageChange(page + 1)}
              sx={{
                border: '1px solid',
                borderColor: (theme) => alpha(theme.palette.primary.main, 0.2),
                color: 'primary.main',
                bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.12),
                '&.Mui-disabled': { borderColor: 'divider', color: 'text.disabled', bgcolor: 'transparent' },
              }}
            >
              <Iconify icon="eva:arrow-ios-forward-fill" width={18} />
            </IconButton>
          </Stack>
        </Stack>
      </Box>
    </Card>
  );
}

function MobileRow({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: ReactNode;
  emphasize?: boolean;
}) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
      <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, pt: 0.15 }}>
        {label}
      </Typography>
      <Box sx={{ textAlign: 'right', minWidth: 0 }}>
        {typeof value === 'string' || typeof value === 'number' ? (
          <Typography
            variant="body2"
            sx={{
              fontWeight: emphasize ? 700 : 500,
              wordBreak: 'break-word',
              color: emphasize ? 'primary.dark' : 'text.primary',
            }}
          >
            {value}
          </Typography>
        ) : (
          value
        )}
      </Box>
    </Stack>
  );
}

// ----------------------------------------------------------------------

export default function PricingPage() {
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { themeStretch } = useSettingsContext();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [networkPlans, setNetworkPlans] = useState<NetworkPlan[]>([]);
  const [dataPlans, setDataPlans] = useState<DataPlan[]>([]);
  const [cableIds, setCableIds] = useState<CableId[]>([]);
  const [cableServices, setCableServices] = useState<any[]>([]);
  const [examIds, setExamIds] = useState<any[]>([]);
  const [discoProviders, setDiscoProviders] = useState<any[]>([]);

  // Search / type filters
  const [networkSearch, setNetworkSearch] = useState('');
  const [dataSearch, setDataSearch] = useState('');
  const [dataType, setDataType] = useState('ALL');
  const [cableIdSearch, setCableIdSearch] = useState('');
  const [cableServicesSearch, setCableServicesSearch] = useState('');
  const [cableServicesType, setCableServicesType] = useState('ALL');
  const [examSearch, setExamSearch] = useState('');
  const [discoSearch, setDiscoSearch] = useState('');

  // Dense + pagination
  const [networkDense, setNetworkDense] = useState(false);
  const [dataDense, setDataDense] = useState(false);
  const [cableIdDense, setCableIdDense] = useState(false);
  const [cableServicesDense, setCableServicesDense] = useState(false);
  const [examIdsDense, setExamIdsDense] = useState(false);
  const [discoProvidersDense, setDiscoProvidersDense] = useState(false);

  const [networkPage, setNetworkPage] = useState(0);
  const [networkRowsPerPage, setNetworkRowsPerPage] = useState(5);
  const [dataPage, setDataPage] = useState(0);
  const [dataRowsPerPage, setDataRowsPerPage] = useState(5);
  const [cableIdPage, setCableIdPage] = useState(0);
  const [cableIdRowsPerPage, setCableIdRowsPerPage] = useState(5);
  const [cableServicesPage, setCableServicesPage] = useState(0);
  const [cableServicesRowsPerPage, setCableServicesRowsPerPage] = useState(5);
  const [examIdsPage, setExamIdsPage] = useState(0);
  const [examIdsRowsPerPage, setExamIdsRowsPerPage] = useState(5);
  const [discoProvidersPage, setDiscoProvidersPage] = useState(0);
  const [discoProvidersRowsPerPage, setDiscoProvidersRowsPerPage] = useState(5);

  const fetchPricingData = useCallback(async () => {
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
      setDataPlans(pricingData.data_plans || []);
      setCableIds(pricingData.cable_ids || []);
      setCableServices(pricingData.cable_services || []);
      setExamIds(pricingData.exam_ids || []);
      setDiscoProviders(pricingData.disco_providers || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load pricing data';
      setError(message);
      enqueueSnackbar('Failed to load pricing data', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [user?.apikey, enqueueSnackbar]);

  useEffect(() => {
    if (user) fetchPricingData();
  }, [user, fetchPricingData]);

  const dataTypes = useMemo(() => {
    const types = Array.from(
      new Set(dataPlans.map((p) => (p.plan_type || '').trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return ['ALL', ...types];
  }, [dataPlans]);

  const cableProviders = useMemo(() => {
    const names = Array.from(
      new Set(cableServices.map((p) => (p.cable_name || '').trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));
    return ['ALL', ...names];
  }, [cableServices]);

  const filteredNetworks = useMemo(
    () => networkPlans.filter((n) => matchesSearch([n.network, n.plan_id], networkSearch)),
    [networkPlans, networkSearch]
  );

  const filteredDataPlans = useMemo(
    () =>
      dataPlans.filter((p) => {
        const typeOk = dataType === 'ALL' || (p.plan_type || '').toLowerCase() === dataType.toLowerCase();
        const searchOk = matchesSearch(
          [p.plan_id, p.network, p.plan_type, p.plan_name, p.amount, p.plan_day],
          dataSearch
        );
        return typeOk && searchOk;
      }),
    [dataPlans, dataType, dataSearch]
  );

  const filteredCableIds = useMemo(
    () => cableIds.filter((c) => matchesSearch([c.cable_name, c.plan_id], cableIdSearch)),
    [cableIds, cableIdSearch]
  );

  const filteredCableServices = useMemo(
    () =>
      cableServices.filter((s) => {
        const typeOk =
          cableServicesType === 'ALL' ||
          (s.cable_name || '').toLowerCase() === cableServicesType.toLowerCase();
        const searchOk = matchesSearch(
          [s.plan_id, s.cable_name, s.plan_name, s.plan_price],
          cableServicesSearch
        );
        return typeOk && searchOk;
      }),
    [cableServices, cableServicesType, cableServicesSearch]
  );

  const filteredExams = useMemo(
    () => examIds.filter((e) => matchesSearch([e.plan_id, e.exam_name, e.amount], examSearch)),
    [examIds, examSearch]
  );

  const filteredDiscos = useMemo(
    () => discoProviders.filter((d) => matchesSearch([d.plan_id, d.disco_name], discoSearch)),
    [discoProviders, discoSearch]
  );

  const paged = <T,>(rows: T[], page: number, rowsPerPage: number) =>
    rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  if (loading) return <LoadingScreen />;

  return (
    <>
      <Helmet>
        <title>Pricing | Dashboard</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 } }}>
        <CustomBreadcrumbs
          heading="Pricing"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Pricing' },
          ]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Stack spacing={{ xs: 2.5, md: 3 }}>
          {/* Network */}
          <PricingSection
            title="Network Plan"
            search={networkSearch}
            onSearch={(v) => {
              setNetworkSearch(v);
              setNetworkPage(0);
            }}
            searchPlaceholder="Search network or plan ID"
            dense={networkDense}
            onDense={setNetworkDense}
            page={networkPage}
            rowsPerPage={networkRowsPerPage}
            count={filteredNetworks.length}
            onPageChange={setNetworkPage}
            onRowsPerPageChange={setNetworkRowsPerPage}
            emptyLabel="No network plans found"
            tableHead={
              <>
                <TableCell sx={{ fontWeight: 600 }}>Network</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Plan ID</TableCell>
              </>
            }
            tableBody={paged(filteredNetworks, networkPage, networkRowsPerPage).map((network, i) => (
              <TableRow key={`network-${network.id}-${i}`} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {network.network}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{network.plan_id}</Typography>
                </TableCell>
              </TableRow>
            ))}
            mobileList={paged(filteredNetworks, networkPage, networkRowsPerPage).map((network, i) => (
              <Stack key={`network-m-${network.id}-${i}`} spacing={0.75} sx={{ py: 0.75 }}>
                <MobileRow label="Network" value={network.network} emphasize />
                <MobileRow label="Plan ID" value={network.plan_id} />
              </Stack>
            ))}
          />

          {/* Data Plans */}
          <PricingSection
            title="Data Plans"
            search={dataSearch}
            onSearch={(v) => {
              setDataSearch(v);
              setDataPage(0);
            }}
            searchPlaceholder="Search plan, network, amount…"
            dense={dataDense}
            onDense={setDataDense}
            page={dataPage}
            rowsPerPage={dataRowsPerPage}
            count={filteredDataPlans.length}
            onPageChange={setDataPage}
            onRowsPerPageChange={setDataRowsPerPage}
            emptyLabel="No data plans found"
            filterChips={
              dataTypes.length > 1 ? (
                <Stack direction="row" flexWrap="wrap" sx={{ gap: 0.75 }}>
                  {dataTypes.map((type) => {
                    const active = dataType === type;
                    return (
                      <Chip
                        key={type}
                        label={type === 'ALL' ? 'All types' : type}
                        size="small"
                        onClick={() => {
                          setDataType(type);
                          setDataPage(0);
                        }}
                        sx={{
                          fontWeight: 700,
                          bgcolor: active ? 'primary.main' : 'background.paper',
                          color: active ? 'primary.contrastText' : 'primary.dark',
                          border: '1px solid',
                          borderColor: active
                            ? 'primary.main'
                            : (theme) => alpha(theme.palette.primary.main, 0.28),
                          '&:hover': {
                            bgcolor: active ? 'primary.dark' : 'primary.lighter',
                          },
                        }}
                      />
                    );
                  })}
                </Stack>
              ) : null
            }
            tableHead={
              <>
                <TableCell sx={{ fontWeight: 600 }}>Plan ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Network</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Plan Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Validate</TableCell>
              </>
            }
            tableBody={paged(filteredDataPlans, dataPage, dataRowsPerPage).map((plan, i) => (
              <TableRow key={`data-${plan.plan_id}-${i}`} hover>
                <TableCell>
                  <Typography variant="body2">{plan.plan_id}</Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={plan.network}
                    size="small"
                    color={pricingFetchApi.getNetworkColor(plan.network)}
                    variant="soft"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={plan.plan_type}
                    size="small"
                    color={pricingFetchApi.getPlanTypeColor(plan.plan_type)}
                    variant="soft"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {plan.plan_name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={700}>
                    {pricingFetchApi.formatAmount(plan.amount || '0')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{plan.plan_day}</Typography>
                </TableCell>
              </TableRow>
            ))}
            mobileList={paged(filteredDataPlans, dataPage, dataRowsPerPage).map((plan, i) => (
              <Stack key={`data-m-${plan.plan_id}-${i}`} spacing={0.75} sx={{ py: 0.75 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ minWidth: 0 }}>
                    {plan.plan_name}
                  </Typography>
                  <Typography variant="subtitle2" color="primary.main" fontWeight={800}>
                    {pricingFetchApi.formatAmount(plan.amount || '0')}
                  </Typography>
                </Stack>
                <Stack direction="row" flexWrap="wrap" sx={{ gap: 0.75 }}>
                  <Chip
                    label={plan.network}
                    size="small"
                    color={pricingFetchApi.getNetworkColor(plan.network)}
                    variant="soft"
                  />
                  <Chip
                    label={plan.plan_type}
                    size="small"
                    color={pricingFetchApi.getPlanTypeColor(plan.plan_type)}
                    variant="soft"
                  />
                </Stack>
                <MobileRow label="Plan ID" value={plan.plan_id} />
                <MobileRow label="Validate" value={plan.plan_day} />
              </Stack>
            ))}
          />

          {/* Cable ID */}
          <PricingSection
            title="Cable ID"
            search={cableIdSearch}
            onSearch={(v) => {
              setCableIdSearch(v);
              setCableIdPage(0);
            }}
            searchPlaceholder="Search provider or ID"
            dense={cableIdDense}
            onDense={setCableIdDense}
            page={cableIdPage}
            rowsPerPage={cableIdRowsPerPage}
            count={filteredCableIds.length}
            onPageChange={setCableIdPage}
            onRowsPerPageChange={setCableIdRowsPerPage}
            emptyLabel="No cable IDs found"
            tableHead={
              <>
                <TableCell sx={{ fontWeight: 600 }}>Cable Provider</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Cable ID</TableCell>
              </>
            }
            tableBody={paged(filteredCableIds, cableIdPage, cableIdRowsPerPage).map((cable, i) => (
              <TableRow key={`cable-${cable.plan_id}-${i}`} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {cable.cable_name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{cable.plan_id}</Typography>
                </TableCell>
              </TableRow>
            ))}
            mobileList={paged(filteredCableIds, cableIdPage, cableIdRowsPerPage).map((cable, i) => (
              <Stack key={`cable-m-${cable.plan_id}-${i}`} spacing={0.75} sx={{ py: 0.75 }}>
                <MobileRow label="Provider" value={cable.cable_name} emphasize />
                <MobileRow label="Cable ID" value={cable.plan_id} />
              </Stack>
            ))}
          />

          {/* Cable Plans */}
          <PricingSection
            title="Cable Plans"
            search={cableServicesSearch}
            onSearch={(v) => {
              setCableServicesSearch(v);
              setCableServicesPage(0);
            }}
            searchPlaceholder="Search plan or price…"
            dense={cableServicesDense}
            onDense={setCableServicesDense}
            page={cableServicesPage}
            rowsPerPage={cableServicesRowsPerPage}
            count={filteredCableServices.length}
            onPageChange={setCableServicesPage}
            onRowsPerPageChange={setCableServicesRowsPerPage}
            emptyLabel="No cable plans found"
            filterChips={
              cableProviders.length > 1 ? (
                <Stack direction="row" flexWrap="wrap" sx={{ gap: 0.75 }}>
                  {cableProviders.map((type) => {
                    const active = cableServicesType === type;
                    return (
                      <Chip
                        key={type}
                        label={type === 'ALL' ? 'All providers' : type}
                        size="small"
                        onClick={() => {
                          setCableServicesType(type);
                          setCableServicesPage(0);
                        }}
                        sx={{
                          fontWeight: 700,
                          bgcolor: active ? 'secondary.main' : 'background.paper',
                          color: active ? 'secondary.contrastText' : 'primary.dark',
                          border: '1px solid',
                          borderColor: active
                            ? 'secondary.main'
                            : (theme) => alpha(theme.palette.secondary.main, 0.35),
                          '&:hover': {
                            bgcolor: active ? 'secondary.dark' : 'secondary.lighter',
                          },
                        }}
                      />
                    );
                  })}
                </Stack>
              ) : null
            }
            tableHead={
              <>
                <TableCell sx={{ fontWeight: 600 }}>Plan ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Provider</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Plan Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Price</TableCell>
              </>
            }
            tableBody={paged(filteredCableServices, cableServicesPage, cableServicesRowsPerPage).map(
              (service, i) => (
                <TableRow key={`cs-${service.plan_id}-${i}`} hover>
                  <TableCell>
                    <Typography variant="body2">{service.plan_id}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {service.cable_name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{service.plan_name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>
                      ₦
                      {service.plan_price
                        ? parseFloat(String(service.plan_price).replace(/,/g, '')).toLocaleString(
                            'en-NG',
                            { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                          )
                        : '0.00'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )
            )}
            mobileList={paged(filteredCableServices, cableServicesPage, cableServicesRowsPerPage).map(
              (service, i) => (
                <Stack key={`cs-m-${service.plan_id}-${i}`} spacing={0.75} sx={{ py: 0.75 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {service.plan_name}
                    </Typography>
                    <Typography variant="subtitle2" color="primary.main" fontWeight={800}>
                      ₦
                      {service.plan_price
                        ? parseFloat(String(service.plan_price).replace(/,/g, '')).toLocaleString(
                            'en-NG',
                            { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                          )
                        : '0.00'}
                    </Typography>
                  </Stack>
                  <MobileRow label="Provider" value={service.cable_name} />
                  <MobileRow label="Plan ID" value={service.plan_id} />
                </Stack>
              )
            )}
          />

          {/* Exam IDs */}
          <PricingSection
            title="Exam IDs"
            search={examSearch}
            onSearch={(v) => {
              setExamSearch(v);
              setExamIdsPage(0);
            }}
            searchPlaceholder="Search exam or price…"
            dense={examIdsDense}
            onDense={setExamIdsDense}
            page={examIdsPage}
            rowsPerPage={examIdsRowsPerPage}
            count={filteredExams.length}
            onPageChange={setExamIdsPage}
            onRowsPerPageChange={setExamIdsRowsPerPage}
            emptyLabel="No exam IDs found"
            tableHead={
              <>
                <TableCell sx={{ fontWeight: 600 }}>Plan ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Exam Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Price</TableCell>
              </>
            }
            tableBody={paged(filteredExams, examIdsPage, examIdsRowsPerPage).map((exam, i) => (
              <TableRow key={`exam-${exam.plan_id}-${i}`} hover>
                <TableCell>
                  <Typography variant="body2">{exam.plan_id}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {exam.exam_name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={700}>
                    {exam.amount}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
            mobileList={paged(filteredExams, examIdsPage, examIdsRowsPerPage).map((exam, i) => (
              <Stack key={`exam-m-${exam.plan_id}-${i}`} spacing={0.75} sx={{ py: 0.75 }}>
                <MobileRow label="Exam" value={exam.exam_name} emphasize />
                <MobileRow label="Price" value={exam.amount} />
                <MobileRow label="Plan ID" value={exam.plan_id} />
              </Stack>
            ))}
          />

          {/* Disco */}
          <PricingSection
            title="Disco Providers"
            search={discoSearch}
            onSearch={(v) => {
              setDiscoSearch(v);
              setDiscoProvidersPage(0);
            }}
            searchPlaceholder="Search disco or ID…"
            dense={discoProvidersDense}
            onDense={setDiscoProvidersDense}
            page={discoProvidersPage}
            rowsPerPage={discoProvidersRowsPerPage}
            count={filteredDiscos.length}
            onPageChange={setDiscoProvidersPage}
            onRowsPerPageChange={setDiscoProvidersRowsPerPage}
            emptyLabel="No disco providers found"
            tableHead={
              <>
                <TableCell sx={{ fontWeight: 600 }}>Plan ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Disco Name</TableCell>
              </>
            }
            tableBody={paged(filteredDiscos, discoProvidersPage, discoProvidersRowsPerPage).map(
              (disco, i) => (
                <TableRow key={`disco-${disco.plan_id}-${i}`} hover>
                  <TableCell>
                    <Typography variant="body2">{disco.plan_id}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {disco.disco_name}
                    </Typography>
                  </TableCell>
                </TableRow>
              )
            )}
            mobileList={paged(filteredDiscos, discoProvidersPage, discoProvidersRowsPerPage).map(
              (disco, i) => (
                <Stack key={`disco-m-${disco.plan_id}-${i}`} spacing={0.75} sx={{ py: 0.75 }}>
                  <MobileRow label="Disco" value={disco.disco_name} emphasize />
                  <MobileRow label="Plan ID" value={disco.plan_id} />
                </Stack>
              )
            )}
          />
        </Stack>
      </Container>
    </>
  );
}
