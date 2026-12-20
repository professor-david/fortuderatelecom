// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  useMediaQuery,
  Divider,
  IconButton,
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
import transactionHistoryApi, {
  TransactionHistoryFilters,
  TransactionHistoryItem,
} from '../../services/user/transactionHistory';
import {
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  toFlagString,
  type FlagValue,
} from '../../constants/statusFlags';

// ----------------------------------------------------------------------

const STATUS_TABS = ['all', '1', '0', '2'] as const;

// ----------------------------------------------------------------------

export default function TransactionSummaryPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();

  const [transactions, setTransactions] = useState<TransactionHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });
  const [filters, setFilters] = useState<TransactionHistoryFilters>({
    page: 1,
    per_page: 10,
    status: 'all',
    search: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [dense, setDense] = useState(false);

  const statusTabs = [
    { value: 'all', label: 'All' },
    { value: '1', label: 'Success' },
    { value: '0', label: 'Processing' },
    { value: '2', label: 'Fail' },
  ];

  const getStatusChip = (status: FlagValue) => {
    const statusText = transactionHistoryApi.getStatusText(status);

    if (isTxSuccess(status)) {
      return (
        <Chip
          label={statusText}
          size="small"
          sx={{ bgcolor: 'success.main', color: '#fff', fontWeight: 700, height: 24 }}
        />
      );
    }
    if (isTxProcessing(status)) {
      return (
        <Chip
          label={statusText}
          size="small"
          sx={{ bgcolor: 'warning.main', color: '#fff', fontWeight: 700, height: 24 }}
        />
      );
    }
    if (isTxFail(status)) {
      return (
        <Chip
          label={statusText}
          size="small"
          sx={{ bgcolor: 'error.main', color: '#fff', fontWeight: 700, height: 24 }}
        />
      );
    }
    return (
      <Chip
        label={statusText}
        size="small"
        sx={{ bgcolor: 'grey.200', color: 'grey.700', fontWeight: 700, height: 24 }}
      />
    );
  };

  const getInvoiceType = (transaction: TransactionHistoryItem): string => {
    const role = (transaction.role || '').toLowerCase();
    const message = (transaction.message || '').toLowerCase();
    const transid = (transaction.transid || '').toLowerCase();

    // Wallet funding / admin credit / debit / manual funding (must be before data checks)
    if (
      role.includes('credit') ||
      role.includes('debit') ||
      role.includes('deposit') ||
      role.includes('fund') ||
      role.includes('manual') ||
      transid.includes('|credit|') ||
      transid.includes('|debit|') ||
      transid.startsWith('bank_') ||
      message.includes('credited') ||
      message.includes('debited') ||
      message.includes('funding') ||
      message.includes('deposit') ||
      message.includes('bank transfer')
    ) {
      return 'deposit';
    }

    if (role.includes('recharge') || message.includes('recharge card')) return 'rechargecard';
    if (role.includes('data_card') || role.includes('datacard') || message.includes('data card'))
      return 'datacard';
    if (role.includes('airtime') || message.includes('airtime')) return 'airtime';
    if (role.includes('cable') || message.includes('dstv') || message.includes('gotv') || message.includes('startimes'))
      return 'cable';
    if (role.includes('bill') || role.includes('electric') || message.includes('electric') || message.includes('meter'))
      return 'electricity';
    if (role.includes('bulksms') || role.includes('sms') || message.includes('bulk sms') || message.includes('sms'))
      return 'bulksms';
    if (role.includes('exam') || role.includes('result') || message.includes('waec') || message.includes('neco') || message.includes('nabteb'))
      return 'resultchecker';
    if (role.includes('data') || message.includes('data') || message.includes('gb') || message.includes('mb'))
      return 'data';

    return 'data';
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
      const response = await transactionHistoryApi.getTransactionHistory(accessToken, filters);
      setTransactions(response.data);
      setPagination({
        current_page: response.current_page,
        per_page: response.per_page,
        total: response.total,
        last_page: response.last_page,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextSearch = searchTerm.trim();
      setFilters((prev) => {
        if ((prev.search || '') === nextSearch) return prev;
        return { ...prev, search: nextSearch, page: 1 };
      });
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchTerm]);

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

  const handleViewInvoice = (transaction: TransactionHistoryItem) => {
    const cleanTransactionId = transaction.transid.toString().trim();
    const type = getInvoiceType(transaction);
    navigate(`/dashboard/invoice?id=${encodeURIComponent(cleanTransactionId)}&type=${type}`);
  };

  if (loading && transactions.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Transaction Summary` : 'Transaction Summary'}
        </title>
      </Helmet>

      <Container
        maxWidth={themeStretch ? false : 'lg'}
        sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: { xs: 3, md: 4 } }}
      >
        <Box sx={{ py: { xs: 2, md: 3 } }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{ mb: { xs: 2, md: 3 } }}
          >
            <CustomBreadcrumbs
              heading="Transaction Summary"
              links={[
                { name: 'Dashboard', href: PATH_DASHBOARD.root },
                { name: 'List' },
              ]}
              sx={{ mb: 0 }}
            />
            <IconButton
              onClick={loadTransactions}
              disabled={loading}
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                color: 'primary.main',
                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.16) },
              }}
            >
              <Iconify icon="eva:refresh-fill" width={20} />
            </IconButton>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Status filter + search */}
          <Card
            elevation={0}
            sx={{
              mb: 2,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
              boxShadow: '0 2px 12px rgba(145, 158, 171, 0.12)',
            }}
          >
            <Box sx={{ px: { xs: 1.5, sm: 2.5 }, pt: { xs: 1.5, sm: 2 }, pb: 2 }}>
              <Tabs
                value={getActiveTabIndex(filters.status)}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{
                  mb: 2,
                  minHeight: 40,
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    minHeight: 40,
                    minWidth: { xs: 'auto', sm: 90 },
                    px: { xs: 1.5, sm: 2 },
                  },
                  '& .MuiTabs-indicator': { height: 3, borderRadius: 2 },
                }}
              >
                {statusTabs.map((tab) => (
                  <Tab key={tab.value} label={tab.label} />
                ))}
              </Tabs>

              <TextField
                fullWidth
                size="small"
                placeholder="Search reference, phone, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Box sx={{ display: 'flex', alignItems: 'center', mr: 1, color: 'text.disabled' }}>
                      <Iconify icon="eva:search-fill" width={20} />
                    </Box>
                  ),
                }}
                sx={{
                  maxWidth: { xs: '100%', md: 420 },
                  '& .MuiOutlinedInput-root': { borderRadius: 2 },
                }}
              />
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
                    <Iconify icon="mdi:receipt-text-outline" width={28} sx={{ color: 'text.secondary' }} />
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                    No transactions found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {filters.search || filters.status !== 'all'
                      ? 'Try adjusting your search or filters'
                      : "You haven't made any transactions yet"}
                  </Typography>
                </Card>
              ) : (
                transactions.map((transaction) => (
                    <Card
                      key={transaction.id}
                      elevation={0}
                      onClick={() => handleViewInvoice(transaction)}
                      sx={{
                        borderRadius: 2.5,
                        border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                        boxShadow: '0 2px 12px rgba(145, 158, 171, 0.12)',
                        bgcolor: 'background.paper',
                        cursor: 'pointer',
                        '&:active': { transform: 'scale(0.995)' },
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
                            {transaction.message}
                          </Typography>
                          {getStatusChip(transaction.plan_status)}
                        </Stack>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', mb: 1 }}
                        >
                          {transactionHistoryApi.formatDate(transaction.adex_date)}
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
                            {transactionHistoryApi.formatCurrency(transaction.amount || 0)}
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

                        <Stack direction="row" justifyContent="space-between" spacing={1}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Old Bal
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {transactionHistoryApi.formatCurrency(transaction.oldbal)}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="caption" color="text.secondary">
                              New Bal
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {transactionHistoryApi.formatCurrency(transaction.newbal)}
                            </Typography>
                          </Box>
                        </Stack>

                        <Button
                          fullWidth
                          size="small"
                          variant="contained"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewInvoice(transaction);
                          }}
                          sx={{
                            mt: 1.5,
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: 1.5,
                            py: 0.9,
                          }}
                        >
                          View Invoice
                        </Button>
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
                      <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Old Bal</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>New Bal</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Purchased Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Plan Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id} hover>
                        <TableCell sx={{ fontWeight: 500 }}>{transaction.transid}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ maxWidth: 400 }}>
                            {transaction.message}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {transactionHistoryApi.formatCurrency(transaction.amount || 0)}
                        </TableCell>
                        <TableCell>
                          {transactionHistoryApi.formatCurrency(transaction.oldbal)}
                        </TableCell>
                        <TableCell>
                          {transactionHistoryApi.formatCurrency(transaction.newbal)}
                        </TableCell>
                        <TableCell>
                          {transactionHistoryApi.formatDate(transaction.adex_date)}
                        </TableCell>
                        <TableCell>{getStatusChip(transaction.plan_status)}</TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleViewInvoice(transaction)}
                            sx={{ fontSize: '0.75rem', px: 2, py: 0.5, minWidth: 'auto' }}
                          >
                            Invoice
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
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
