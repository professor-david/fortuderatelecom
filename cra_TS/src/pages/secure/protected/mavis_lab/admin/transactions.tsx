import { useState, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Container,
  Typography,
  Alert,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Box,
  Chip,
  IconButton,
  Stack,
  CircularProgress,
  Tooltip,
  FormControlLabel,
  Switch,
  Tabs,
  Tab,
  useMediaQuery,
} from '@mui/material';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import UserHistoryEmptyRow from '../../../../../components/user-history/UserHistoryEmptyRow';
import UserHistorySearchCard from '../../../../../components/user-history/UserHistorySearchCard';
import UserHistoryMessageCell from '../../../../../components/user-history/UserHistoryMessageCell';
import {
  AdminTransactionMobileList,
  applyAdminTxDemo,
  DEMO_WALLET_TRANSACTIONS,
} from '../../../../../components/admin-transactions';
import { PATH_ADMIN } from '../../../../../routes/paths';
import transactionsService, { TransactionFilters } from '../../../../../services/admin/transactions';
import { useSettingsContext } from '../../../../../components/settings';
import { useSettings } from '../../../../../hooks/useSettings';

// ----------------------------------------------------------------------

const STATUS_TABS = [
  { value: 'all', label: 'All', plan_status: undefined as string | undefined },
  { value: '1', label: 'Successful', plan_status: '1' },
  { value: '0', label: 'Processing', plan_status: '0' },
  { value: '2', label: 'Failed', plan_status: '2' },
] as const;

const TABLE_COLS = 10;

// ----------------------------------------------------------------------

export default function TransactionsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [dense, setDense] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const hasLoadedOnce = useRef(false);
  const [isDemo, setIsDemo] = useState(false);

  const loadTransactions = useCallback(async () => {
    try {
      if (!hasLoadedOnce.current) {
        setLoading(true);
      } else {
        setSearchLoading(true);
      }

      const currentFilters: TransactionFilters = {};
      if (appliedSearch) {
        currentFilters.username = appliedSearch;
      }

      const activeTab = STATUS_TABS.find((t) => t.value === statusTab);
      if (activeTab?.plan_status !== undefined) {
        currentFilters.plan_status = activeTab.plan_status;
      }

      const response = await transactionsService.getTransactions(
        currentFilters,
        page + 1,
        rowsPerPage
      );

      const resolved = applyAdminTxDemo(response.data, response.total, DEMO_WALLET_TRANSACTIONS);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      hasLoadedOnce.current = true;
    } catch (error: any) {
      const resolved = applyAdminTxDemo([], 0, DEMO_WALLET_TRANSACTIONS);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      if (!resolved.isDemo) {
        enqueueSnackbar(error.message || 'Error loading transactions', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        });
        }
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  }, [appliedSearch, page, rowsPerPage, statusTab, enqueueSnackbar]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim() !== appliedSearch) {
        setPage(0);
        setAppliedSearch(searchTerm.trim());
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [searchTerm, appliedSearch]);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      enqueueSnackbar('Reference copied', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch {
      enqueueSnackbar('Failed to copy reference', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Transactions` : 'Transactions'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Transactions"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Transactions' },
          ]}
          sx={{
            mb: { xs: 3, sm: 5 },
            '& .MuiTypography-h4': {
              fontSize: { xs: '1.35rem', sm: '2rem' },
            },
          }}
        />

        <Card sx={{ mb: 2.5 }}>
          <Box sx={{ p: { xs: 2, md: 2.5 } }}>
            <Stack spacing={2.5}>
              <UserHistorySearchCard
                value={searchTerm}
                onChange={setSearchTerm}
                onSearch={() => {
                  setPage(0);
                  setAppliedSearch(searchTerm.trim());
                }}
                placeholder="Search username, message, reference…"
                loading={searchLoading}
              />

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: { xs: 'flex-start', sm: 'center' },
                  width: 1,
                  overflowX: 'auto',
                }}
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    p: '4px',
                    borderRadius: 999,
                    bgcolor: 'background.neutral',
                  }}
                >
                  <Tabs
                    value={statusTab}
                    onChange={(_, next) => {
                      setStatusTab(String(next));
                      setPage(0);
                    }}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{
                      minHeight: 44,
                      '& .MuiTabs-flexContainer': { gap: 0 },
                      '& .MuiTab-root': {
                        position: 'relative',
                        zIndex: 1,
                        minHeight: 44,
                        minWidth: 'unset',
                        flex: 'none',
                        py: 0,
                        px: 1.75,
                        textTransform: 'none',
                        fontWeight: 700,
                        fontSize: 14,
                        color: 'text.secondary',
                        borderRadius: 999,
                        '&.Mui-selected': { color: 'common.black' },
                      },
                      '& .MuiTabs-indicator': {
                        zIndex: 0,
                        top: 0,
                        bottom: 0,
                        height: '100%',
                        borderRadius: 999,
                        bgcolor: 'primary.main',
                      },
                    }}
                  >
                    {STATUS_TABS.map((tab) => (
                      <Tab key={tab.value} value={tab.value} label={tab.label} disableRipple />
                    ))}
                  </Tabs>
                </Box>
              </Box>
            </Stack>
          </Box>
        </Card>

        {isDemo ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            Showing demo preview data — live rows appear when the API returns results.
          </Alert>
        ) : null}

        <Card>
          {isMobile ? (
            <AdminTransactionMobileList
              loading={loading}
              onCopy={(value) => handleCopy(value)}
              emptyTitle="No transactions found"
              emptyDescription={
                appliedSearch || statusTab !== 'all'
                  ? 'No transactions match your current search or status filter.'
                  : 'There are no transactions yet.'
              }
              emptyImg="/assets/illustrations/illustration_empty_content.svg"
              items={transactions.map((transaction) => ({
                key: String(transaction.id || transaction.transid),
                id: transaction.id,
                username: transaction.username,
                usernameHref: PATH_ADMIN.editUser(transaction.username),
                amount: transactionsService.formatAmount(transaction.amount),
                statusLabel: transactionsService.getStatusLabel(transaction.plan_status),
                statusColor: transactionsService.getStatusColor(transaction.plan_status),
                date: transactionsService.formatDate(transaction.adex_date),
                reference: transaction.transid,
                chips: [transaction.role].filter(Boolean),
                fields: [
                  {
                    label: 'Old Balance',
                    value: transactionsService.formatAmount(transaction.oldbal),
                  },
                  {
                    label: 'New Balance',
                    value: transactionsService.formatAmount(transaction.newbal),
                  },
                ],
                extra: (
                  <UserHistoryMessageCell
                    value={transaction.message}
                    maxWidth={360}
                    minWidth={0}
                  />
                ),
              }))}
            />
          ) : (
            <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
            <Table size={dense ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      width: 56,
                      minWidth: 56,
                      maxWidth: 72,
                      pr: 0.5,
                      '&.MuiTableCell-head': { minWidth: 56 },
                    }}
                  >
                    ID
                  </TableCell>
                  <TableCell sx={{ pl: 0.5, '&.MuiTableCell-head': { minWidth: 'auto' } }}>
                    Username
                  </TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Message</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    Old Balance
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    New Balance
                  </TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={TABLE_COLS} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={32} />
                    </TableCell>
                  </TableRow>
                ) : transactions.length === 0 ? (
                  <UserHistoryEmptyRow
                    colSpan={TABLE_COLS}
                    title="No transactions found"
                    description={
                      appliedSearch || statusTab !== 'all'
                        ? 'No transactions match your current search or status filter.'
                        : 'There are no transactions yet.'
                    }
                    img="/assets/illustrations/illustration_empty_content.svg"
                  />
                ) : (
                  transactions.map((transaction, index) => (
                    <TableRow
                      key={transaction.id || transaction.transid}
                      hover
                      sx={{
                        backgroundColor: index % 2 === 0 ? 'background.paper' : 'background.neutral',
                      }}
                    >
                      <TableCell
                        sx={{
                          width: 56,
                          minWidth: 56,
                          maxWidth: 72,
                          pr: 0.5,
                        }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          {transaction.id}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ pl: 0.5 }}>
                        <Typography
                          component={RouterLink}
                          to={PATH_ADMIN.editUser(transaction.username)}
                          variant="subtitle2"
                          sx={{
                            fontWeight: 700,
                            color: 'primary.main',
                            textDecoration: 'none',
                            '&:hover': { textDecoration: 'underline' },
                          }}
                        >
                          {transaction.username}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color="primary.main"
                          sx={{ whiteSpace: 'nowrap' }}
                        >
                          {transactionsService.formatAmount(transaction.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={transaction.role || '—'}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontWeight: 600,
                            color: 'text.secondary',
                            borderColor: 'divider',
                            bgcolor: 'background.neutral',
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ verticalAlign: 'top' }}>
                        <UserHistoryMessageCell
                          value={transaction.message}
                          maxWidth={480}
                          minWidth={280}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        {transactionsService.formatAmount(transaction.oldbal)}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        {transactionsService.formatAmount(transaction.newbal)}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.25} alignItems="center">
                          <Typography
                            variant="subtitle2"
                            sx={{ fontFamily: 'monospace', fontWeight: 700 }}
                          >
                            {transaction.transid || '—'}
                          </Typography>
                          {transaction.transid ? (
                            <Tooltip title="Copy reference">
                              <IconButton
                                size="small"
                                onClick={() => handleCopy(transaction.transid)}
                              >
                                <Iconify icon="eva:copy-fill" width={14} />
                              </IconButton>
                            </Tooltip>
                          ) : null}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ whiteSpace: 'nowrap' }}
                        >
                          {transactionsService.formatDate(transaction.adex_date)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={transactionsService.getStatusLabel(transaction.plan_status)}
                          color={
                            transactionsService.getStatusColor(transaction.plan_status) as
                              | 'warning'
                              | 'success'
                              | 'error'
                              | 'default'
                          }
                          size="small"
                          variant="soft"
                          sx={{ fontWeight: 600 }}
                        />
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
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={1}
            sx={{ px: 2, py: 1, borderTop: 1, borderColor: 'divider' }}
          >
            <FormControlLabel
              control={
                <Switch checked={dense} onChange={(e) => setDense(e.target.checked)} size="small" />
              }
              label="Dense padding"
              sx={{ ml: 0, display: { xs: 'none', md: 'inline-flex' } }}
            />
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={totalCount}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              sx={{ border: 0 }}
            />
          </Stack>
        </Card>
      </Container>
    </>
  );
}
