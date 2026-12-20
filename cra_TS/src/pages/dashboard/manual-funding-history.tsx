// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import {
  Container,
  Stack,
  Typography,
  Card,
  Box,
  Button,
  Chip,
  Alert,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Divider,
  useMediaQuery,
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// hooks
import { useSettings } from '../../hooks/useSettings';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// services
import manualFundingHistoryApi, {
  ManualFundingHistoryFilters,
  ManualFundingTransaction,
} from '../../services/user/manualFundingHistory';
import {
  countByStatus,
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  toFlagString,
  type FlagValue,
} from '../../constants/statusFlags';

// ----------------------------------------------------------------------

const STATUS_TABS = ['all', '1', '0', '2'] as const;

// ----------------------------------------------------------------------

export default function ManualFundingHistoryPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();

  const [transactions, setTransactions] = useState<ManualFundingTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });
  const [filters, setFilters] = useState<ManualFundingHistoryFilters>({
    page: 1,
    per_page: 10,
    status: 'all',
    search: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [dense, setDense] = useState(false);

  const statusTabs = [
    { value: 'all', label: 'All', count: transactions.length },
    { value: '1', label: 'Success', count: countByStatus(transactions, (t) => t.status, '1') },
    { value: '0', label: 'Processing', count: countByStatus(transactions, (t) => t.status, '0') },
    { value: '2', label: 'Fail', count: countByStatus(transactions, (t) => t.status, '2') },
  ];

  const getStatusChip = (status: FlagValue) => {
    const statusText = manualFundingHistoryApi.getStatusText(status);

    let chipProps = {};
    if (isTxSuccess(status)) {
      chipProps = {
        sx: {
          bgcolor: 'success.main',
          color: 'white',
          fontWeight: 600,
          '&:hover': { bgcolor: 'success.dark' },
        },
      };
    } else if (isTxProcessing(status)) {
      chipProps = {
        sx: {
          bgcolor: 'warning.main',
          color: 'white',
          fontWeight: 600,
          '&:hover': { bgcolor: 'warning.dark' },
        },
      };
    } else if (isTxFail(status)) {
      chipProps = {
        sx: {
          bgcolor: 'error.main',
          color: 'white',
          fontWeight: 600,
          '&:hover': { bgcolor: 'error.dark' },
        },
      };
    } else {
      chipProps = {
        sx: {
          bgcolor: 'grey.200',
          color: 'grey.700',
          fontWeight: 600,
        },
      };
    }

    return <Chip label={statusText} size="small" {...chipProps} />;
  };

  const loadTransactions = async () => {
    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    if (!accessToken || !user) {
      setError('Access token not available. Please login again.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await manualFundingHistoryApi.getManualFundingHistory(accessToken, filters);
      setTransactions(response.data);
      setPagination({
        current_page: response.current_page,
        per_page: response.per_page,
        total: response.total,
        last_page: response.last_page,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load manual funding history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, filters]);

  const handleSearch = () => {
    setFilters((prev) => ({ ...prev, search: searchTerm.trim(), page: 1 }));
  };

  const handleStatusChange = (status: FlagValue) => {
    setFilters((prev) => ({ ...prev, status: toFlagString(status) || 'all', page: 1 }));
  };

  const getActiveTabIndex = (status?: FlagValue): number => {
    const normalized = toFlagString(status).toLowerCase() || 'all';
    const index = STATUS_TABS.indexOf(normalized as (typeof STATUS_TABS)[number]);
    return index >= 0 ? index : 0;
  };

  const handlePageChange = (_event: unknown, newPage: number) => {
    setFilters((prev) => ({ ...prev, page: newPage + 1 }));
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPerPage = parseInt(event.target.value, 10);
    setFilters((prev) => ({ ...prev, per_page: newPerPage, page: 1 }));
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    handleStatusChange(STATUS_TABS[newValue] ?? 'all');
  };

  if (loading && transactions.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name
            ? `${general.app_name} - Manual Funding History`
            : 'Manual Funding History'}
        </title>
      </Helmet>

      <Container
        maxWidth={themeStretch ? false : false}
        sx={{ px: { xs: 1.5, sm: 2, md: 4 }, pb: { xs: 3, md: 4 } }}
      >
        <Box sx={{ py: { xs: 2, md: 3 } }}>
          <CustomBreadcrumbs
            heading="Manual Funding History"
            links={[
              { name: 'Dashboard', href: PATH_DASHBOARD.root },
              { name: 'List' },
            ]}
            sx={{ mb: { xs: 2, md: 3 } }}
          />

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Card
            elevation={0}
            sx={{
              mb: 3,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
              boxShadow: '0 2px 12px rgba(145, 158, 171, 0.12)',
            }}
          >
            <Box sx={{ px: { xs: 1.5, sm: 2.5 }, pt: { xs: 1.5, sm: 2 }, pb: 2 }}>
              <Tabs
                value={getActiveTabIndex(filters.status)}
                onChange={handleTabChange}
                variant={isMobile ? 'scrollable' : 'standard'}
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
              >
                {statusTabs.map((tab) => (
                  <Tab
                    key={tab.value}
                    label={tab.label}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      minWidth: { xs: 'auto', sm: 90 },
                      px: { xs: 1.5, sm: 2 },
                    }}
                  />
                ))}
              </Tabs>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <TextField
                  fullWidth
                  size={isMobile ? 'small' : 'medium'}
                  label="Search (Reference, Type, Date)"
                  placeholder="Search by reference, type, or date..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  sx={{
                    maxWidth: { xs: '100%', md: 420 },
                    '& .MuiOutlinedInput-root': { borderRadius: 2 },
                  }}
                />
                <Button
                  variant="contained"
                  onClick={handleSearch}
                  startIcon={<Iconify icon="eva:search-fill" />}
                  sx={{
                    height: { xs: 40, sm: 56 },
                    flexShrink: 0,
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 1.5,
                  }}
                >
                  Search
                </Button>
              </Stack>
            </Box>
          </Card>

          {/* Mobile card list */}
          {isMobile ? (
            <Stack spacing={1.5}>
              {transactions.length === 0 ? (
                <Card
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 3,
                    border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                  }}
                >
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.grey[500], 0.12),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 1.5,
                    }}
                  >
                    <Iconify icon="mdi:cash-plus" width={28} sx={{ color: 'text.secondary' }} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                    No manual funding found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {filters.search || toFlagString(filters.status).toLowerCase() !== 'all'
                      ? 'Try adjusting your search or filters'
                      : "You haven't made any manual funding requests yet"}
                  </Typography>
                </Card>
              ) : (
                transactions.map((transaction) => (
                  <Card
                    key={transaction.id}
                    elevation={0}
                    sx={{
                      borderRadius: 2.5,
                      border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                      boxShadow: '0 2px 12px rgba(145, 158, 171, 0.12)',
                      bgcolor: 'background.paper',
                    }}
                  >
                    <Box sx={{ p: 2 }}>
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        justifyContent="space-between"
                        spacing={1}
                        sx={{ mb: 0.5 }}
                      >
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 700,
                              lineHeight: 1.3,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                            }}
                          >
                            {manualFundingHistoryApi.getManualFundingTypeDisplay(transaction.type)}
                          </Typography>
                          {transaction.wallet_type && (
                            <Typography variant="caption" color="text.secondary">
                              {transaction.wallet_type}
                            </Typography>
                          )}
                        </Box>
                        {getStatusChip(transaction.status)}
                      </Stack>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', mb: 1 }}
                      >
                        {manualFundingHistoryApi.formatDate(transaction.date)}
                      </Typography>

                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                      >
                        <Typography
                          sx={{
                            fontWeight: 800,
                            fontSize: '1.05rem',
                            color: 'text.primary',
                            letterSpacing: -0.2,
                          }}
                        >
                          {manualFundingHistoryApi.formatCurrency(transaction.amount)}
                        </Typography>
                        <Chip
                          label={transaction.transid}
                          size="small"
                          variant="outlined"
                          sx={{
                            height: 22,
                            fontSize: '0.68rem',
                            maxWidth: 140,
                            '& .MuiChip-label': {
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            },
                          }}
                        />
                      </Stack>

                      <Divider sx={{ my: 1.25 }} />

                      <Stack direction="row" justifyContent="space-between" spacing={1} sx={{ mb: 1 }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Old Bal
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {manualFundingHistoryApi.formatCurrency(transaction.oldbal)}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="caption" color="text.secondary">
                            New Bal
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {manualFundingHistoryApi.formatCurrency(transaction.newbal)}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack direction="row" justifyContent="space-between" spacing={1}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Charges
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {manualFundingHistoryApi.formatCurrency(transaction.charges)}
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>
                  </Card>
                ))
              )}

              <Card
                elevation={0}
                sx={{
                  borderRadius: 2.5,
                  border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                }}
              >
                <TablePagination
                  component="div"
                  count={pagination.total}
                  page={pagination.current_page - 1}
                  onPageChange={handlePageChange}
                  rowsPerPage={pagination.per_page}
                  onRowsPerPageChange={handleRowsPerPageChange}
                  rowsPerPageOptions={[5, 10, 25]}
                  labelRowsPerPage="Rows"
                  sx={{
                    '.MuiTablePagination-toolbar': {
                      px: 1,
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 0.5,
                    },
                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                      fontSize: '0.75rem',
                    },
                  }}
                />
              </Card>
            </Stack>
          ) : (
            /* Desktop table */
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                boxShadow: '0 2px 12px rgba(145, 158, 171, 0.12)',
              }}
            >
              <TableContainer>
                <Table size={dense ? 'small' : 'medium'}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Reference</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Charges</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Old Balance</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>New Balance</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {transactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} sx={{ textAlign: 'center', py: 6 }}>
                          <Typography variant="h6" color="text.secondary">
                            No manual funding found
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {filters.search || toFlagString(filters.status).toLowerCase() !== 'all'
                              ? 'Try adjusting your search or filters'
                              : "You haven't made any manual funding requests yet"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      transactions.map((transaction) => (
                        <TableRow key={transaction.id} hover>
                          <TableCell sx={{ fontWeight: 500 }}>{transaction.transid}</TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {manualFundingHistoryApi.getManualFundingTypeDisplay(transaction.type)}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {manualFundingHistoryApi.formatCurrency(transaction.amount)}
                          </TableCell>
                          <TableCell>
                            {manualFundingHistoryApi.formatCurrency(transaction.charges)}
                          </TableCell>
                          <TableCell>
                            {manualFundingHistoryApi.formatCurrency(transaction.oldbal)}
                          </TableCell>
                          <TableCell>
                            {manualFundingHistoryApi.formatCurrency(transaction.newbal)}
                          </TableCell>
                          <TableCell>
                            {manualFundingHistoryApi.formatDate(transaction.date)}
                          </TableCell>
                          <TableCell>{getStatusChip(transaction.status)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mt: 2, p: 2 }}
              >
                <FormControlLabel
                  control={
                    <Switch checked={dense} onChange={(e) => setDense(e.target.checked)} />
                  }
                  label="Dense padding"
                />

                <TablePagination
                  component="div"
                  count={pagination.total}
                  page={pagination.current_page - 1}
                  onPageChange={handlePageChange}
                  rowsPerPage={pagination.per_page}
                  onRowsPerPageChange={handleRowsPerPageChange}
                  rowsPerPageOptions={[5, 10, 25, 50]}
                />
              </Stack>
            </Card>
          )}
        </Box>
      </Container>
    </>
  );
}
