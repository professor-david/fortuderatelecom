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

import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import UserHistoryEmptyRow from '../../../../../components/user-history/UserHistoryEmptyRow';
import UserHistorySearchCard from '../../../../../components/user-history/UserHistorySearchCard';
import {
  AdminTransactionMobileList,
  applyAdminTxDemo,
  DEMO_FUNDING_HISTORY,
} from '../../../../../components/admin-transactions';

import { PATH_ADMIN } from '../../../../../routes/paths';
import { useSettings } from '../../../../../hooks/useSettings';
import { getTxStatusColor, getTxStatusLabel } from '../../../../../constants/statusFlags';

import fundingHistoryService, {
  FundingTransaction,
  FundingHistoryFilters,
} from '../../../../../services/admin/funding-history';

// ----------------------------------------------------------------------

const STATUS_TABS = [
  { value: 'all', label: 'All', status: undefined as string | undefined },
  { value: '1', label: 'Successful', status: '1' },
  { value: '0', label: 'Processing', status: '0' },
  { value: '2', label: 'Failed', status: '2' },
] as const;

const TABLE_COLS = 11;

const idCellSx = {
  width: 56,
  minWidth: 56,
  maxWidth: 72,
  pr: 0.5,
  pl: 0.5,
  '&.MuiTableCell-head': { minWidth: 56 },
};

const mutedChipSx = {
  fontWeight: 600,
  color: 'text.secondary',
  borderColor: 'divider',
  bgcolor: 'background.neutral',
};

// ----------------------------------------------------------------------

export default function FundingHistoryPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [transactions, setTransactions] = useState<FundingTransaction[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [dense, setDense] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const hasLoadedOnce = useRef(false);
  const [isDemo, setIsDemo] = useState(false);

  const loadFundingHistory = useCallback(async () => {
    try {
      if (!hasLoadedOnce.current) setLoading(true);
      else setSearchLoading(true);

      const currentFilters: FundingHistoryFilters = {};
      if (appliedSearch) currentFilters.search = appliedSearch;

      const activeTab = STATUS_TABS.find((t) => t.value === statusTab);
      if (activeTab?.status !== undefined) {
        currentFilters.status = activeTab.status;
      }

      const response = await fundingHistoryService.getFundingHistory(
        currentFilters,
        page + 1,
        rowsPerPage
      );

      const resolved = applyAdminTxDemo(
        response.deposit_trans?.data,
        response.deposit_trans?.total,
        DEMO_FUNDING_HISTORY
      );
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      hasLoadedOnce.current = true;
    } catch (error: any) {
      const resolved = applyAdminTxDemo([], 0, DEMO_FUNDING_HISTORY);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      if (!resolved.isDemo) {
        enqueueSnackbar(error.message || 'Failed to load funding history', {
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
    loadFundingHistory();
  }, [loadFundingHistory]);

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
          {general?.app_name ? `${general.app_name} - Funding History` : 'Funding History'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Funding History"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Funding History' },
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
                placeholder="Search username, amount, reference, trans ID…"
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
              emptyTitle="No funding records found"
              emptyDescription={
                appliedSearch || statusTab !== 'all'
                  ? 'No records match your current search or status filter.'
                  : 'There is no funding history yet.'
              }
              items={transactions.map((transaction) => {
                const paymentRef = fundingHistoryService.getPaymentReference(transaction);
                const reference =
                  paymentRef.ref && paymentRef.ref !== '—'
                    ? paymentRef.ref
                    : transaction.transid || '—';
                return {
                  key: String(transaction.id || transaction.transid),
                  id: transaction.id,
                  username: transaction.username,
                  usernameHref: PATH_ADMIN.editUser(transaction.username),
                  amount: fundingHistoryService.formatAmount(transaction.amount),
                  statusLabel: getTxStatusLabel(transaction.status),
                  statusColor: getTxStatusColor(transaction.status),
                  date: fundingHistoryService.formatDate(transaction.date),
                  reference,
                  chips: [
                    transaction.type,
                    transaction.credit_by,
                    paymentRef.provider,
                  ].filter(Boolean),
                  fields: [
                    {
                      label: 'Balance Before',
                      value: fundingHistoryService.formatAmount(transaction.oldbal),
                    },
                    {
                      label: 'Balance After',
                      value: fundingHistoryService.formatAmount(transaction.newbal),
                    },
                    {
                      label: 'Transaction ID',
                      value: transaction.transid || '—',
                      mono: true,
                      copyValue: transaction.transid || undefined,
                      fullWidth: true,
                    },
                  ],
                };
              })}
            />
          ) : (
          <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
            <Table size={dense ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell sx={idCellSx}>ID</TableCell>
                  <TableCell sx={{ pl: 0.5 }}>Username</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    Balance Before
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    Balance After
                  </TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Credit By</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Transaction ID</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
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
                    title="No funding records found"
                    description={
                      appliedSearch || statusTab !== 'all'
                        ? 'No records match your current search or status filter.'
                        : 'There is no funding history yet.'
                    }
                  />
                ) : (
                  transactions.map((transaction, index) => {
                    const paymentRef = fundingHistoryService.getPaymentReference(transaction);
                    const typeUpper = (transaction.type || '').toUpperCase();
                    return (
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
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant="body2" fontWeight={700} color="primary.main">
                            {fundingHistoryService.formatAmount(transaction.amount)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant="body2" color="text.secondary">
                            {fundingHistoryService.formatAmount(transaction.oldbal)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant="body2" fontWeight={600} color="success.main">
                            {fundingHistoryService.formatAmount(transaction.newbal)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={transaction.type || '—'}
                            size="small"
                            variant="outlined"
                            color={typeUpper === 'CREDIT' ? 'success' : typeUpper === 'DEBIT' ? 'error' : 'default'}
                            sx={typeUpper !== 'CREDIT' && typeUpper !== 'DEBIT' ? mutedChipSx : { fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {transaction.credit_by || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.5}>
                            <Stack direction="row" spacing={0.25} alignItems="center">
                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: 'monospace',
                                  fontSize: '0.75rem',
                                  maxWidth: 160,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {paymentRef.ref}
                              </Typography>
                              {paymentRef.ref !== '—' ? (
                                <Tooltip title="Copy reference">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleCopy(paymentRef.ref, 'Reference')}
                                  >
                                    <Iconify icon="eva:copy-fill" width={14} />
                                  </IconButton>
                                </Tooltip>
                              ) : null}
                            </Stack>
                            {paymentRef.provider ? (
                              <Chip
                                label={paymentRef.provider}
                                size="small"
                                variant="outlined"
                                sx={mutedChipSx}
                              />
                            ) : null}
                          </Stack>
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
                              <Tooltip title="Copy transaction ID">
                                <IconButton
                                  size="small"
                                  onClick={() => handleCopy(transaction.transid, 'Transaction ID')}
                                >
                                  <Iconify icon="eva:copy-fill" width={14} />
                                </IconButton>
                              </Tooltip>
                            ) : null}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getTxStatusLabel(transaction.status)}
                            color={getTxStatusColor(transaction.status)}
                            size="small"
                            variant="soft"
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {fundingHistoryService.formatDate(transaction.date)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })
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
