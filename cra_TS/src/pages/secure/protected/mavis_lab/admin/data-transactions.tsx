import { useState, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';

// @mui
import { useTheme } from '@mui/material/styles';
import {
  Container,
  Typography,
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
  Button,
  Chip,
  IconButton,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tooltip,
  Checkbox,
  FormControlLabel,
  Switch,
  Tabs,
  Tab,
  useMediaQuery,
} from '@mui/material';

// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import UserHistoryEmptyRow from '../../../../../components/user-history/UserHistoryEmptyRow';
import UserHistorySearchCard from '../../../../../components/user-history/UserHistorySearchCard';
import UserHistoryMessageCell from '../../../../../components/user-history/UserHistoryMessageCell';
import {
  AdminTransactionMobileList,
  applyAdminTxDemo,
  DEMO_DATA_TRANSACTIONS,
} from '../../../../../components/admin-transactions';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// services
import dataTransactionsService, {
  DataTransaction,
  DataTransactionFilters,
} from '../../../../../services/admin/data-transactions';

// hooks
import { useSettings } from '../../../../../hooks/useSettings';
import { toTxStatusString } from '../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

const STATUS_TABS = [
  { value: 'all', label: 'All', plan_status: undefined as string | undefined },
  { value: '1', label: 'Successful', plan_status: '1' },
  { value: '0', label: 'Processing', plan_status: '0' },
  { value: '2', label: 'Failed', plan_status: '2' },
] as const;

const TABLE_COLS = 16;

const checkboxCellSx = {
  width: 48,
  minWidth: 48,
  maxWidth: 48,
  pr: 0,
  pl: 1,
  '&.MuiTableCell-head': { minWidth: 48 },
};

const idCellSx = {
  width: 56,
  minWidth: 56,
  maxWidth: 72,
  pr: 0.5,
  pl: 0.5,
  '&.MuiTableCell-head': { minWidth: 56 },
};

// ----------------------------------------------------------------------

export default function DataTransactionsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [transactions, setTransactions] = useState<DataTransaction[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [dense, setDense] = useState(false);
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ status: string; label: string } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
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

      const currentFilters: DataTransactionFilters = {};
      if (appliedSearch) currentFilters.username = appliedSearch;

      const activeTab = STATUS_TABS.find((t) => t.value === statusTab);
      if (activeTab?.plan_status !== undefined) {
        currentFilters.plan_status = activeTab.plan_status;
      }

      const response = await dataTransactionsService.getDataTransactions(
        currentFilters,
        page + 1,
        rowsPerPage
      );

      const resolved = applyAdminTxDemo(response.data, response.total, DEMO_DATA_TRANSACTIONS);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      setSelectedTransactions([]);
      hasLoadedOnce.current = true;
    } catch (error: any) {
      const resolved = applyAdminTxDemo([], 0, DEMO_DATA_TRANSACTIONS);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      if (!resolved.isDemo) {
        enqueueSnackbar(error.message || 'Error loading data transactions', {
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

  const handleChangePage = (_event: unknown, newPage: number) => setPage(newPage);

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedTransactions(transactions.map((n) => n.transid).filter(Boolean));
      return;
    }
    setSelectedTransactions([]);
  };

  const handleSelectTransaction = (transid: string) => {
    setSelectedTransactions((prev) =>
      prev.includes(transid) ? prev.filter((id) => id !== transid) : [...prev, transid]
    );
  };

  const isSelected = (transid: string) => selectedTransactions.includes(transid);

  const handleOpenConfirmDialog = (status: string, label: string) => {
    setConfirmAction({ status, label });
    setConfirmDialogOpen(true);
  };

  const handleCloseConfirmDialog = () => {
    setConfirmDialogOpen(false);
    setConfirmAction(null);
  };

  const handleStatusChange = async () => {
    if (!confirmAction) return;

    try {
      setIsUpdating(true);
      const statusValue = toTxStatusString(confirmAction.status);

      for (const transid of selectedTransactions) {
        await dataTransactionsService.updateDataTransactionStatus(transid, statusValue);
      }

      enqueueSnackbar(
        `Marked ${selectedTransactions.length} transaction(s) as ${confirmAction.label}`,
        {
          variant: 'success',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        }
      );
      setSelectedTransactions([]);
      handleCloseConfirmDialog();
      loadTransactions();
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to update transaction status', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setIsUpdating(false);
    }
  };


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

  const confirmIsSuccess = confirmAction ? toTxStatusString(confirmAction.status) === '1' : false;

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Data Transactions` : 'Data Transactions'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Data Transactions"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Transactions' },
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
                placeholder="Search username, phone, reference, network…"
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
          {selectedTransactions.length > 0 && (
            <Alert severity="info" sx={{ mx: 2, mt: 2, mb: 0 }}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                flexWrap="wrap"
                sx={{ gap: 1.5 }}
              >
                <Typography variant="body2" fontWeight={600}>
                  {selectedTransactions.length} selected
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  onClick={() => handleOpenConfirmDialog('1', 'Successful')}
                  startIcon={<Iconify icon="eva:checkmark-circle-2-fill" />}
                >
                  Mark Success
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  onClick={() => handleOpenConfirmDialog('2', 'Failed')}
                  startIcon={<Iconify icon="eva:close-circle-fill" />}
                >
                  Mark Failed
                </Button>
              </Stack>
            </Alert>
          )}

          {isMobile ? (
            <AdminTransactionMobileList
              loading={loading}
              selectable
              selectAllChecked={
                transactions.length > 0 && selectedTransactions.length === transactions.length
              }
              selectAllIndeterminate={
                selectedTransactions.length > 0 &&
                selectedTransactions.length < transactions.length
              }
              onSelectAll={handleSelectAll}
              onCopy={handleCopy}
              emptyTitle="No data transactions found"
              emptyDescription={
                appliedSearch || statusTab !== 'all'
                  ? 'No transactions match your current search or status filter.'
                  : 'There are no data transactions yet.'
              }
              items={transactions.map((transaction) => ({
                key: String(transaction.id || transaction.transid),
                id: transaction.id,
                username: transaction.username,
                usernameHref: PATH_ADMIN.editUser(transaction.username),
                amount: dataTransactionsService.formatAmount(transaction.amount),
                statusLabel: dataTransactionsService.getStatusLabel(transaction.plan_status),
                statusColor: dataTransactionsService.getStatusColor(transaction.plan_status),
                date: dataTransactionsService.formatDate(transaction.plan_date),
                reference: transaction.transid,
                selected: isSelected(transaction.transid),
                onSelect: () => handleSelectTransaction(transaction.transid),
                selectable: true,
                chips: [transaction.network, transaction.network_type].filter(Boolean),
                fields: [
                  {
                    label: 'Plan',
                    value: dataTransactionsService.formatPlanLabel(
                      transaction.plan_name,
                      transaction.plan_day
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
                    value: dataTransactionsService.formatAmount(transaction.oldbal),
                  },
                  {
                    label: 'New Balance',
                    value: dataTransactionsService.formatAmount(transaction.newbal),
                  },
                  { label: 'Wallet', value: transaction.wallet || '—' },
                  { label: 'System', value: transaction.system || '—' },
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
                    <TableCell padding="checkbox" sx={checkboxCellSx}>
                      <Checkbox
                        indeterminate={
                          selectedTransactions.length > 0 &&
                          selectedTransactions.length < transactions.length
                        }
                        checked={
                          transactions.length > 0 &&
                          selectedTransactions.length === transactions.length
                        }
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    <TableCell sx={idCellSx}>ID</TableCell>
                    <TableCell sx={{ pl: 0.5 }}>Username</TableCell>
                    <TableCell>Network</TableCell>
                    <TableCell>Type</TableCell>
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
                    <TableCell>API Response</TableCell>
                    <TableCell>Wallet</TableCell>
                    <TableCell>System</TableCell>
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
                      title="No data transactions found"
                      description={
                        appliedSearch || statusTab !== 'all'
                          ? 'No transactions match your current search or status filter.'
                          : 'There are no data transactions yet.'
                      }
                      img="/assets/illustrations/illustration_empty_content.svg"
                    />
                  ) : (
                    transactions.map((transaction, index) => {
                      const selected = isSelected(transaction.transid);
                      return (
                        <TableRow
                          key={transaction.id || transaction.transid}
                          hover
                          selected={selected}
                          sx={{
                            backgroundColor:
                              index % 2 === 0 ? 'background.paper' : 'background.neutral',
                          }}
                        >
                          <TableCell padding="checkbox" sx={checkboxCellSx}>
                            <Checkbox
                              checked={selected}
                              onChange={() => handleSelectTransaction(transaction.transid)}
                            />
                          </TableCell>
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
                              sx={{
                                fontWeight: 600,
                                color: 'text.secondary',
                                borderColor: 'divider',
                                bgcolor: 'background.neutral',
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={transaction.network_type || '—'}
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
                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, maxWidth: 220 }}
                              noWrap
                            >
                              {dataTransactionsService.formatPlanLabel(
                                transaction.plan_name,
                                transaction.plan_day
                              )}
                            </Typography>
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
                                <Tooltip title="Copy phone number">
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
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              fontWeight={700}
                              color="primary.main"
                              sx={{ whiteSpace: 'nowrap' }}
                            >
                              {dataTransactionsService.formatAmount(transaction.amount)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                            {dataTransactionsService.formatAmount(transaction.oldbal)}
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                            {dataTransactionsService.formatAmount(transaction.newbal)}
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
                          <TableCell sx={{ verticalAlign: 'top' }}>
                            <UserHistoryMessageCell
                              value={transaction.api_response || ''}
                              maxWidth={360}
                              minWidth={200}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {transaction.wallet || '—'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {transaction.system || '—'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ whiteSpace: 'nowrap' }}
                            >
                              {dataTransactionsService.formatDate(transaction.plan_date)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={dataTransactionsService.getStatusLabel(
                                transaction.plan_status
                              )}
                              color={dataTransactionsService.getStatusColor(
                                transaction.plan_status
                              )}
                              size="small"
                              variant="soft"
                              sx={{ fontWeight: 600 }}
                            />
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
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ border: 0 }}
            />
          </Stack>
        </Card>


        <Dialog
          open={confirmDialogOpen}
          onClose={() => !isUpdating && handleCloseConfirmDialog()}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Iconify
                icon={confirmIsSuccess ? 'eva:checkmark-circle-2-fill' : 'eva:alert-triangle-fill'}
                sx={{ color: confirmIsSuccess ? 'success.main' : 'warning.main', fontSize: 28 }}
              />
              <Typography variant="h6">Confirm Status Change</Typography>
            </Stack>
          </DialogTitle>
          <DialogContent>
            <Alert severity={confirmIsSuccess ? 'success' : 'warning'} sx={{ mb: 2 }}>
              Mark <strong>{selectedTransactions.length}</strong> transaction(s) as{' '}
              <strong>{confirmAction?.label}</strong>.
            </Alert>

            <Box sx={{ maxHeight: 280, overflowY: 'auto', mb: 2 }}>
              {transactions
                .filter((t) => selectedTransactions.includes(t.transid))
                .map((transaction) => (
                  <Card
                    key={transaction.transid}
                    variant="outlined"
                    sx={{ mb: 1.25, p: 1.5, bgcolor: 'background.neutral' }}
                  >
                    <Stack spacing={0.75}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" fontWeight={700}>
                          {transaction.network} ·{' '}
                          {dataTransactionsService.formatPlanLabel(
                            transaction.plan_name,
                            transaction.plan_day
                          )}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          {dataTransactionsService.formatAmount(transaction.amount)}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {transaction.username} · {transaction.plan_phone} · {transaction.transid}
                      </Typography>
                      <Chip
                        label={dataTransactionsService.getStatusLabel(transaction.plan_status)}
                        size="small"
                        color={dataTransactionsService.getStatusColor(transaction.plan_status)}
                        variant="soft"
                        sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
                      />
                    </Stack>
                  </Card>
                ))}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCloseConfirmDialog} disabled={isUpdating} variant="outlined">
              Cancel
            </Button>
            <Button
              onClick={handleStatusChange}
              variant="contained"
              color={confirmIsSuccess ? 'success' : 'error'}
              disabled={isUpdating}
              startIcon={
                isUpdating ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Iconify icon={confirmIsSuccess ? 'eva:checkmark-fill' : 'eva:close-fill'} />
                )
              }
            >
              {isUpdating ? 'Updating…' : `Mark as ${confirmAction?.label}`}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
