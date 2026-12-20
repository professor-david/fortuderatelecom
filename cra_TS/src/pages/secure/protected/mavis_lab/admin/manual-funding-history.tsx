import { useState, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';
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
  Chip,
  IconButton,
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tooltip,
  FormControlLabel,
  Switch,
  Tabs,
  Tab,
  useMediaQuery,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';

import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import UserHistoryEmptyRow from '../../../../../components/user-history/UserHistoryEmptyRow';
import UserHistorySearchCard from '../../../../../components/user-history/UserHistorySearchCard';
import {
  AdminTransactionMobileList,
  applyAdminTxDemo,
  DEMO_MANUAL_FUNDING,
} from '../../../../../components/admin-transactions';

import { PATH_ADMIN } from '../../../../../routes/paths';
import { useSettings } from '../../../../../hooks/useSettings';

import manualFundingHistoryService, {
  ManualFundingTransaction,
  ManualFundingHistoryFilters,
} from '../../../../../services/admin/manual-funding-history';

// ----------------------------------------------------------------------

const STATUS_TABS = [
  { value: 'all', label: 'All', status: undefined as string | undefined },
  { value: '0', label: 'Pending', status: '0' },
  { value: '1', label: 'Approved', status: '1' },
  { value: '2', label: 'Declined', status: '2' },
] as const;

const TABLE_COLS = 9;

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

export default function ManualFundingHistoryPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [transactions, setTransactions] = useState<ManualFundingTransaction[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [dense, setDense] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<ManualFundingTransaction | null>(
    null
  );
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'decline' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [selectedReceiptUrl, setSelectedReceiptUrl] = useState('');
  const hasLoadedOnce = useRef(false);
  const [isDemo, setIsDemo] = useState(false);

  const loadManualFundingHistory = useCallback(async () => {
    try {
      if (!hasLoadedOnce.current) setLoading(true);
      else setSearchLoading(true);

      const currentFilters: ManualFundingHistoryFilters = {};
      if (appliedSearch) currentFilters.search = appliedSearch;

      const activeTab = STATUS_TABS.find((t) => t.value === statusTab);
      if (activeTab?.status !== undefined) {
        currentFilters.status = activeTab.status;
      }

      const response = await manualFundingHistoryService.getManualFundingHistory(
        currentFilters,
        page + 1,
        rowsPerPage
      );

      const resolved = applyAdminTxDemo(
        response.bank_trans.data || [],
        response.bank_trans.total || 0,
        DEMO_MANUAL_FUNDING
      );
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      hasLoadedOnce.current = true;
    } catch (error: any) {
      const resolved = applyAdminTxDemo([], 0, DEMO_MANUAL_FUNDING);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      if (!resolved.isDemo) {
        enqueueSnackbar(error.message || 'Failed to load manual funding requests', {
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
    loadManualFundingHistory();
  }, [loadManualFundingHistory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim() !== appliedSearch) {
        setPage(0);
        setAppliedSearch(searchTerm.trim());
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [searchTerm, appliedSearch]);

  const handleAction = (transaction: ManualFundingTransaction, type: 'approve' | 'decline') => {
    setSelectedTransaction(transaction);
    setActionType(type);
    setActionDialogOpen(true);
  };

  const handleCloseActionDialog = () => {
    setActionDialogOpen(false);
    setSelectedTransaction(null);
    setActionType(null);
  };

  const confirmAction = async () => {
    if (!selectedTransaction || !actionType) return;

    try {
      setActionLoading(selectedTransaction.transid);

      const message =
        actionType === 'approve'
          ? await manualFundingHistoryService.approveManualFunding(selectedTransaction.transid)
          : await manualFundingHistoryService.declineManualFunding(selectedTransaction.transid);

      enqueueSnackbar(message, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });

      setActionDialogOpen(false);
      setSelectedTransaction(null);
      setActionType(null);
      loadManualFundingHistory();
    } catch (error: any) {
      enqueueSnackbar(error.message || `Failed to ${actionType} manual funding`, {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewReceipt = (receiptUrl: string) => {
    setSelectedReceiptUrl(receiptUrl);
    setReceiptDialogOpen(true);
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

  const confirmIsApprove = actionType === 'approve';

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name
            ? `${general.app_name} - Manual Funding Requests`
            : 'Manual Funding Requests'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Manual Funding Requests"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Manual Funding Requests' },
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
                placeholder="Search username, account, bank, reference…"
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
              onCopy={(value, label) => handleCopy(value, label)}
              emptyTitle="No manual funding requests found"
              emptyDescription={
                appliedSearch || statusTab !== 'all'
                  ? 'No requests match your current search or status filter.'
                  : 'There are no manual funding requests yet.'
              }
              emptyImg="/assets/illustrations/illustration_empty_content.svg"
              items={transactions.map((transaction) => ({
                key: String(transaction.id || transaction.transid),
                id: transaction.id,
                username: transaction.username,
                usernameHref: PATH_ADMIN.editUser(transaction.username),
                amount: manualFundingHistoryService.formatAmount(transaction.amount),
                statusLabel: manualFundingHistoryService.getStatusLabel(transaction.plan_status),
                statusColor: manualFundingHistoryService.getStatusColor(transaction.plan_status),
                date: manualFundingHistoryService.formatDate(transaction.date),
                reference: transaction.transid,
                chips: [transaction.bank_name].filter(Boolean),
                fields: [
                  {
                    label: 'Account Name',
                    value: transaction.account_name || '—',
                  },
                  {
                    label: 'Account Number',
                    value: transaction.account_number || '—',
                    mono: true,
                    copyValue: transaction.account_number || undefined,
                  },
                ],
                extra: (
                  <Stack spacing={1}>
                    {transaction.receipt_url ? (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Iconify icon="mdi:file-document-outline" />}
                        onClick={() => handleViewReceipt(transaction.receipt_url!)}
                        sx={{ alignSelf: 'flex-start' }}
                      >
                        View receipt
                      </Button>
                    ) : null}
                    {manualFundingHistoryService.isPending(transaction.plan_status) ? (
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ gap: 0.75 }}>
                        <LoadingButton
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<Iconify icon="eva:checkmark-fill" />}
                          onClick={() => handleAction(transaction, 'approve')}
                          loading={actionLoading === transaction.transid}
                          disabled={
                            actionLoading !== null && actionLoading !== transaction.transid
                          }
                        >
                          Approve
                        </LoadingButton>
                        <LoadingButton
                          size="small"
                          variant="contained"
                          color="error"
                          startIcon={<Iconify icon="eva:close-fill" />}
                          onClick={() => handleAction(transaction, 'decline')}
                          loading={actionLoading === transaction.transid}
                          disabled={
                            actionLoading !== null && actionLoading !== transaction.transid
                          }
                        >
                          Decline
                        </LoadingButton>
                      </Stack>
                    ) : null}
                  </Stack>
                ),
              }))}
            />
          ) : (
            <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
            <Table size={dense ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell sx={idCellSx}>ID</TableCell>
                  <TableCell sx={{ pl: 0.5 }}>User</TableCell>
                  <TableCell>Bank Details</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Receipt</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>Actions</TableCell>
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
                    title="No manual funding requests found"
                    description={
                      appliedSearch || statusTab !== 'all'
                        ? 'No requests match your current search or status filter.'
                        : 'There are no manual funding requests yet.'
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
                        <Typography variant="subtitle2" fontWeight={700}>
                          {transaction.account_name || '—'}
                        </Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                          <Typography variant="caption" color="text.secondary">
                            {transaction.account_number || '—'}
                          </Typography>
                          {transaction.bank_name ? (
                            <Chip label={transaction.bank_name} size="small" variant="outlined" sx={mutedChipSx} />
                          ) : null}
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          {manualFundingHistoryService.formatAmount(transaction.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.25} alignItems="center">
                          <Typography
                            variant="subtitle2"
                            sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem' }}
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
                          label={manualFundingHistoryService.getStatusLabel(transaction.plan_status)}
                          color={manualFundingHistoryService.getStatusColor(transaction.plan_status)}
                          size="small"
                          variant="soft"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {manualFundingHistoryService.formatDate(transaction.date)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {transaction.receipt_url ? (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Iconify icon="mdi:file-document-outline" />}
                            onClick={() => handleViewReceipt(transaction.receipt_url!)}
                          >
                            View
                          </Button>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            —
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {manualFundingHistoryService.isPending(transaction.plan_status) ? (
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ gap: 0.75 }}>
                            <LoadingButton
                              size="small"
                              variant="contained"
                              color="success"
                              startIcon={<Iconify icon="eva:checkmark-fill" />}
                              onClick={() => handleAction(transaction, 'approve')}
                              loading={actionLoading === transaction.transid}
                              disabled={actionLoading !== null && actionLoading !== transaction.transid}
                            >
                              Approve
                            </LoadingButton>
                            <LoadingButton
                              size="small"
                              variant="contained"
                              color="error"
                              startIcon={<Iconify icon="eva:close-fill" />}
                              onClick={() => handleAction(transaction, 'decline')}
                              loading={actionLoading === transaction.transid}
                              disabled={actionLoading !== null && actionLoading !== transaction.transid}
                            >
                              Decline
                            </LoadingButton>
                          </Stack>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            —
                          </Typography>
                        )}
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

        <Dialog
          open={actionDialogOpen}
          onClose={handleCloseActionDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ pb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Iconify
                icon={confirmIsApprove ? 'eva:checkmark-circle-2-fill' : 'eva:alert-triangle-fill'}
                sx={{
                  color: confirmIsApprove ? 'success.main' : 'warning.main',
                  fontSize: 28,
                }}
              />
              <Typography variant="h6">
                {confirmIsApprove ? 'Approve' : 'Decline'} Manual Funding
              </Typography>
            </Stack>
          </DialogTitle>
          <DialogContent>
            {selectedTransaction ? (
              <>
                <Alert severity={confirmIsApprove ? 'success' : 'warning'} sx={{ mb: 2 }}>
                  {confirmIsApprove ? 'Approve' : 'Decline'} this funding request for{' '}
                  <strong>{selectedTransaction.username}</strong>?
                </Alert>
                <Stack spacing={1} sx={{ p: 2, borderRadius: 1, bgcolor: 'background.neutral' }}>
                  <Typography variant="body2">
                    <strong>Amount:</strong>{' '}
                    {manualFundingHistoryService.formatAmount(selectedTransaction.amount)}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Bank:</strong> {selectedTransaction.bank_name || '—'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Account:</strong> {selectedTransaction.account_name} (
                    {selectedTransaction.account_number})
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                    <strong>Reference:</strong> {selectedTransaction.transid}
                  </Typography>
                </Stack>
              </>
            ) : null}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleCloseActionDialog} disabled={!!actionLoading} variant="outlined">
              Cancel
            </Button>
            <LoadingButton
              variant="contained"
              color={confirmIsApprove ? 'success' : 'error'}
              onClick={confirmAction}
              loading={!!actionLoading}
              startIcon={
                !actionLoading ? (
                  <Iconify icon={confirmIsApprove ? 'eva:checkmark-fill' : 'eva:close-fill'} />
                ) : undefined
              }
            >
              {confirmIsApprove ? 'Approve' : 'Decline'}
            </LoadingButton>
          </DialogActions>
        </Dialog>

        <Dialog
          open={receiptDialogOpen}
          onClose={() => setReceiptDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">Transfer Receipt</Typography>
              <IconButton onClick={() => setReceiptDialogOpen(false)}>
                <Iconify icon="eva:close-fill" />
              </IconButton>
            </Stack>
          </DialogTitle>
          <DialogContent>
            {selectedReceiptUrl ? (
              <Box sx={{ textAlign: 'center' }}>
                {selectedReceiptUrl.toLowerCase().endsWith('.pdf') ? (
                  <Box
                    component="iframe"
                    src={selectedReceiptUrl}
                    sx={{ width: 1, height: 500, border: 0 }}
                    title="Receipt PDF"
                  />
                ) : (
                  <Box
                    component="img"
                    src={selectedReceiptUrl}
                    alt="Transfer Receipt"
                    sx={{
                      maxWidth: 1,
                      maxHeight: 500,
                      objectFit: 'contain',
                      borderRadius: 1,
                      boxShadow: (theme) => theme.shadows[4],
                    }}
                  />
                )}
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<Iconify icon="eva:download-fill" />}
                    onClick={() => window.open(selectedReceiptUrl, '_blank')}
                  >
                    Download Receipt
                  </Button>
                </Box>
              </Box>
            ) : null}
          </DialogContent>
        </Dialog>
      </Container>
    </>
  );
}
