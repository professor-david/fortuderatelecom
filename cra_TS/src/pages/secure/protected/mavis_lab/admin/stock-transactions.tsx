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
  DEMO_STOCK_TRANSACTIONS,
} from '../../../../../components/admin-transactions';

import { PATH_ADMIN } from '../../../../../routes/paths';
import { useSettingsContext } from '../../../../../components/settings';
import { useSettings } from '../../../../../hooks/useSettings';
import { getTxStatusColor, getTxStatusLabel } from '../../../../../constants/statusFlags';

import {
  stockTransactionService,
  StockTransaction,
} from '../../../../../services/admin/stock-transactions';

// ----------------------------------------------------------------------

const STATUS_TABS = [
  { value: 'all', label: 'All', status: undefined as string | undefined },
  { value: '1', label: 'Successful', status: '1' },
  { value: '0', label: 'Processing', status: '0' },
  { value: '2', label: 'Failed', status: '2' },
] as const;

const TABLE_COLS = 14;

const idCellSx = {
  width: 56,
  minWidth: 56,
  maxWidth: 72,
  pr: 0.5,
  pl: 1,
  '&.MuiTableCell-head': { minWidth: 56 },
};

const mutedChipSx = {
  fontWeight: 600,
  color: 'text.secondary',
  borderColor: 'divider',
  bgcolor: 'background.neutral',
};

// ----------------------------------------------------------------------

export default function StockTransactionsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [dense, setDense] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const hasLoadedOnce = useRef(false);
  const [isDemo, setIsDemo] = useState(false);

  const loadStockTransactions = useCallback(async () => {
    try {
      if (!hasLoadedOnce.current) setLoading(true);
      else setSearchLoading(true);

      const activeTab = STATUS_TABS.find((t) => t.value === statusTab);

      const response = await stockTransactionService.getStockTransactions({
        search: appliedSearch || undefined,
        page: page + 1,
        perPage: rowsPerPage,
        status: activeTab?.status,
      });

      const resolved = applyAdminTxDemo(
        response.data_trans?.data,
        response.data_trans?.total,
        DEMO_STOCK_TRANSACTIONS
      );
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      hasLoadedOnce.current = true;
    } catch (error: any) {
      const resolved = applyAdminTxDemo([], 0, DEMO_STOCK_TRANSACTIONS);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      if (!resolved.isDemo) {
        enqueueSnackbar(error.message || 'Error loading stock transactions', {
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
    loadStockTransactions();
  }, [loadStockTransactions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim() !== appliedSearch) {
        setPage(0);
        setAppliedSearch(searchTerm.trim());
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [searchTerm, appliedSearch]);


  const handleCopy = async (value: string, label = 'Reference') => {
    try {
      await navigator.clipboard.writeText(value);
      enqueueSnackbar(`${label} copied`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch {
      enqueueSnackbar(`Failed to copy ${label.toLowerCase()}`, {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Stock Transactions` : 'Stock Transactions'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Stock Transactions"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Stock Transactions' },
          ]}
          sx={{
            mb: { xs: 3, sm: 5 },
            '& > .MuiStack-root': {
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: { xs: 1.5, sm: 2 },
            },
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
                placeholder="Search username, phone, plan, reference…"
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
              onCopy={handleCopy}
              emptyTitle="No stock transactions found"
              emptyDescription={
                appliedSearch || statusTab !== 'all'
                  ? 'No transactions match your current search or status filter.'
                  : 'There are no stock transactions yet.'
              }
              items={transactions.map((transaction) => ({
                key: String(transaction.id || transaction.transid),
                id: transaction.id,
                username: transaction.username,
                usernameHref: PATH_ADMIN.editUser(transaction.username),
                amount: stockTransactionService.formatAmount(transaction.amount),
                statusLabel: getTxStatusLabel(transaction.plan_status),
                statusColor: getTxStatusColor(transaction.plan_status),
                date: stockTransactionService.formatDate(transaction.plan_date),
                reference: transaction.transid,
                chips: [transaction.network].filter(Boolean),
                fields: [
                  {
                    label: 'Plan',
                    value: transaction.network_type ? (
                      <>
                        {transaction.plan_name || '—'}
                        <Typography variant="caption" color="text.secondary" display="block">
                          {transaction.network_type}
                        </Typography>
                      </>
                    ) : (
                      transaction.plan_name || '—'
                    ),
                    fullWidth: true,
                  },
                  {
                    label: 'Phone',
                    value: transaction.plan_phone || '—',
                    mono: true,
                    copyValue: transaction.plan_phone || undefined,
                  },
                  {
                    label: 'Old Balance',
                    value: stockTransactionService.formatAmount(transaction.oldbal),
                  },
                  {
                    label: 'New Balance',
                    value: stockTransactionService.formatAmount(transaction.newbal),
                  },
                  { label: 'Wallet', value: transaction.wallet || '—' },
                  { label: 'System', value: transaction.system || 'WEB' },
                ],
                extra: transaction.api_response ? (
                  <UserHistoryMessageCell
                    value={transaction.api_response}
                    maxWidth={360}
                    minWidth={0}
                  />
                ) : null,
              }))}
            />
          ) : (
            <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
            <Table size={dense ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell sx={idCellSx}>ID</TableCell>
                  <TableCell sx={{ pl: 0.5 }}>Username</TableCell>
                  <TableCell>Network</TableCell>
                  <TableCell>Plan</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    Old Balance
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    New Balance
                  </TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Wallet</TableCell>
                  <TableCell>System</TableCell>
                  <TableCell>API Response</TableCell>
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
                    title="No stock transactions found"
                    description={
                      appliedSearch || statusTab !== 'all'
                        ? 'No transactions match your current search or status filter.'
                        : 'There are no stock transactions yet.'
                    }
                  />
                ) : (
                  transactions.map((transaction, index) => (
                    <TableRow
                      key={transaction.id || transaction.transid}
                      hover
                      sx={{
                        backgroundColor:
                          index % 2 === 0 ? 'background.paper' : 'background.neutral',
                      }}
                    >
                      <TableCell sx={idCellSx}>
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
                      <TableCell>
                        <Chip
                          label={transaction.network || '—'}
                          size="small"
                          variant="outlined"
                          sx={mutedChipSx}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 160 }}>
                          {transaction.plan_name || '—'}
                        </Typography>
                        {transaction.network_type ? (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {transaction.network_type}
                          </Typography>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.25} alignItems="center">
                          <Typography
                            variant="body2"
                            sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}
                          >
                            {transaction.plan_phone || '—'}
                          </Typography>
                          {transaction.plan_phone ? (
                            <Tooltip title="Copy phone">
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleCopy(transaction.plan_phone, 'Phone number')
                                }
                              >
                                <Iconify icon="eva:copy-fill" width={14} />
                              </IconButton>
                            </Tooltip>
                          ) : null}
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          {stockTransactionService.formatAmount(transaction.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        {stockTransactionService.formatAmount(transaction.oldbal)}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        {stockTransactionService.formatAmount(transaction.newbal)}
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
                                onClick={() => handleCopy(transaction.transid, 'Reference')}
                              >
                                <Iconify icon="eva:copy-fill" width={14} />
                              </IconButton>
                            </Tooltip>
                          ) : null}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={transaction.wallet || '—'}
                          size="small"
                          variant="outlined"
                          sx={mutedChipSx}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={transaction.system || 'WEB'}
                          size="small"
                          variant="outlined"
                          sx={mutedChipSx}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 180, maxWidth: 280 }}>
                        <UserHistoryMessageCell
                          value={transaction.api_response}
                          maxWidth={280}
                          minWidth={160}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {stockTransactionService.formatDate(transaction.plan_date)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getTxStatusLabel(transaction.plan_status)}
                          color={getTxStatusColor(transaction.plan_status)}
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
