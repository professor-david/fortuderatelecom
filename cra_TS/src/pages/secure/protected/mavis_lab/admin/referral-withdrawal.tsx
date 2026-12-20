import { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';

import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Paper,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
  CircularProgress,
  useMediaQuery,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';

import { useSettings } from '../../../../../hooks/useSettings';
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import Iconify from '../../../../../components/iconify';
import { useSnackbar } from '../../../../../components/snackbar';
import UserHistoryEmptyRow from '../../../../../components/user-history/UserHistoryEmptyRow';
import UserHistorySearchCard from '../../../../../components/user-history/UserHistorySearchCard';
import {
  AdminTransactionMobileList,
  applyAdminTxDemo,
  DEMO_REFERRAL_WITHDRAWALS,
} from '../../../../../components/admin-transactions';

import { PATH_ADMIN } from '../../../../../routes/paths';

import referralWithdrawalService, {
  ReferralWithdrawalTransaction,
  ReferralWithdrawalFilters,
} from '../../../../../services/admin/referral-withdrawal';

// ----------------------------------------------------------------------

const STATUS_TABS = [
  { value: 'all', label: 'All', status: undefined as string | undefined },
  { value: '0', label: 'Pending', status: '0' },
  { value: '1', label: 'Approved', status: '1' },
  { value: '2', label: 'Declined', status: '2' },
] as const;

const TABLE_COLS = 10;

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

export default function AdminReferralWithdrawalPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [withdrawals, setWithdrawals] = useState<ReferralWithdrawalTransaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [dense, setDense] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<ReferralWithdrawalTransaction | null>(
    null
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionStatus, setActionStatus] = useState<1 | 2>(1);
  const [adminChannel, setAdminChannel] = useState<'wallet' | 'bank'>('wallet');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const hasLoadedOnce = useRef(false);
  const [isDemo, setIsDemo] = useState(false);

  const loadWithdrawals = useCallback(async () => {
    try {
      if (!hasLoadedOnce.current) setLoading(true);
      else setSearchLoading(true);

      const currentFilters: ReferralWithdrawalFilters = {};
      if (appliedSearch) currentFilters.search = appliedSearch;

      const activeTab = STATUS_TABS.find((t) => t.value === statusTab);
      if (activeTab?.status !== undefined) {
        currentFilters.status = activeTab.status;
      }

      const response = await referralWithdrawalService.getWithdrawals(
        currentFilters,
        page + 1,
        rowsPerPage
      );

      const resolved = applyAdminTxDemo(
        response.withdrawals?.data || [],
        response.withdrawals?.total || 0,
        DEMO_REFERRAL_WITHDRAWALS
      );
      setWithdrawals(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      hasLoadedOnce.current = true;
    } catch (err: any) {
      const resolved = applyAdminTxDemo([], 0, DEMO_REFERRAL_WITHDRAWALS);
      setWithdrawals(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      if (!resolved.isDemo) {
        enqueueSnackbar(err.message || 'Failed to load referral withdrawals', {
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
    loadWithdrawals();
  }, [loadWithdrawals]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim() !== appliedSearch) {
        setPage(0);
        setAppliedSearch(searchTerm.trim());
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [searchTerm, appliedSearch]);

  const openActionDialog = (
    withdrawal: ReferralWithdrawalTransaction,
    status: 1 | 2,
    channel: 'wallet' | 'bank'
  ) => {
    setSelectedWithdrawal(withdrawal);
    setActionStatus(status);
    setAdminChannel(channel);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (actionLoading) return;
    setDialogOpen(false);
    setSelectedWithdrawal(null);
  };

  const confirmAction = async () => {
    if (!selectedWithdrawal) return;

    setActionLoading(selectedWithdrawal.transid);
    try {
      const message = await referralWithdrawalService.updateWithdrawal(
        selectedWithdrawal.transid,
        actionStatus,
        adminChannel
      );
      enqueueSnackbar(message, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      setDialogOpen(false);
      setSelectedWithdrawal(null);
      loadWithdrawals();
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to update referral withdrawal', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setActionLoading(null);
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

  const confirmIsApprove = actionStatus === 1;

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name
            ? `${general.app_name} - Referral Withdrawals`
            : 'Referral Withdrawals'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Referral Withdrawals"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Referral Withdrawals' },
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
                placeholder="Search name, username, email, phone, reference…"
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
              emptyTitle="No referral withdrawals found"
              emptyDescription={
                appliedSearch || statusTab !== 'all'
                  ? 'No withdrawals match your current search or status filter.'
                  : 'There are no referral withdrawal requests yet.'
              }
              emptyImg="/assets/illustrations/illustration_empty_content.svg"
              items={withdrawals.map((withdrawal) => {
                const displayName = withdrawal.name || withdrawal.username;
                const showSecondaryUser =
                  withdrawal.name && withdrawal.name !== withdrawal.username;

                const fields: Array<{
                  label: string;
                  value?: string;
                  mono?: boolean;
                  copyValue?: string;
                }> = [
                  { label: 'Email', value: withdrawal.email || '—' },
                  { label: 'Phone', value: withdrawal.phone || '—' },
                ];

                if (withdrawal.channel === 'bank') {
                  fields.push(
                    { label: 'Bank name', value: withdrawal.bank_name || '—' },
                    {
                      label: 'Account number',
                      value: withdrawal.account_number || '—',
                      mono: true,
                      copyValue: withdrawal.account_number || undefined,
                    }
                  );
                }

                return {
                  key: String(withdrawal.id || withdrawal.transid),
                  id: withdrawal.id,
                  username: displayName,
                  usernameHref: PATH_ADMIN.editUser(withdrawal.username),
                  secondaryLabel: showSecondaryUser ? 'User' : undefined,
                  secondaryUser: showSecondaryUser ? withdrawal.username : undefined,
                  secondaryUserHref: showSecondaryUser
                    ? PATH_ADMIN.editUser(withdrawal.username)
                    : undefined,
                  amount: referralWithdrawalService.formatAmount(withdrawal.amount),
                  statusLabel: referralWithdrawalService.getStatusLabel(withdrawal.status),
                  statusColor: referralWithdrawalService.getStatusColor(withdrawal.status),
                  date: referralWithdrawalService.formatDate(withdrawal.date),
                  reference: withdrawal.transid,
                  chips: [
                    withdrawal.channel === 'bank' ? 'Bank Transfer' : 'Wallet Credit',
                  ],
                  fields,
                  extra: referralWithdrawalService.isPending(withdrawal.status) ? (
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ gap: 0.75 }}>
                      <LoadingButton
                        size="small"
                        variant="contained"
                        color="success"
                        onClick={() => openActionDialog(withdrawal, 1, 'wallet')}
                        loading={actionLoading === withdrawal.transid}
                        disabled={
                          actionLoading !== null && actionLoading !== withdrawal.transid
                        }
                      >
                        Wallet
                      </LoadingButton>
                      <LoadingButton
                        size="small"
                        variant="contained"
                        color="info"
                        onClick={() => openActionDialog(withdrawal, 1, 'bank')}
                        loading={actionLoading === withdrawal.transid}
                        disabled={
                          actionLoading !== null && actionLoading !== withdrawal.transid
                        }
                      >
                        Bank Paid
                      </LoadingButton>
                      <LoadingButton
                        size="small"
                        variant="contained"
                        color="error"
                        onClick={() => openActionDialog(withdrawal, 2, 'wallet')}
                        loading={actionLoading === withdrawal.transid}
                        disabled={
                          actionLoading !== null && actionLoading !== withdrawal.transid
                        }
                      >
                        Decline
                      </LoadingButton>
                    </Stack>
                  ) : (
                    <Typography variant="caption" color="text.secondary">
                      {withdrawal.approved_by ? `By ${withdrawal.approved_by}` : 'Closed'}
                    </Typography>
                  ),
                };
              })}
            />
          ) : (
            <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
            <Table size={dense ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell sx={idCellSx}>ID</TableCell>
                  <TableCell sx={{ pl: 0.5 }}>User</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Channel</TableCell>
                  <TableCell>Bank Details</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={TABLE_COLS} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={32} />
                    </TableCell>
                  </TableRow>
                ) : withdrawals.length === 0 ? (
                  <UserHistoryEmptyRow
                    colSpan={TABLE_COLS}
                    title="No referral withdrawals found"
                    description={
                      appliedSearch || statusTab !== 'all'
                        ? 'No withdrawals match your current search or status filter.'
                        : 'There are no referral withdrawal requests yet.'
                    }
                  />
                ) : (
                  withdrawals.map((withdrawal, index) => (
                    <TableRow
                      key={withdrawal.id || withdrawal.transid}
                      hover
                      sx={{
                        backgroundColor:
                          index % 2 === 0 ? 'background.paper' : 'background.neutral',
                      }}
                    >
                      <TableCell sx={idCellSx}>
                        <Typography variant="body2" color="text.secondary">
                          {withdrawal.id}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ pl: 0.5 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {withdrawal.name || withdrawal.username}
                        </Typography>
                        <Typography
                          component={RouterLink}
                          to={PATH_ADMIN.editUser(withdrawal.username)}
                          variant="caption"
                          sx={{
                            color: 'primary.main',
                            textDecoration: 'none',
                            '&:hover': { textDecoration: 'underline' },
                          }}
                        >
                          {withdrawal.username}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap>
                          {withdrawal.email || '—'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {withdrawal.phone || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          {referralWithdrawalService.formatAmount(withdrawal.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            withdrawal.channel === 'bank' ? 'Bank Transfer' : 'Wallet Credit'
                          }
                          size="small"
                          variant="outlined"
                          sx={mutedChipSx}
                        />
                      </TableCell>
                      <TableCell>
                        {withdrawal.channel === 'bank' ? (
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {withdrawal.bank_name || '—'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {withdrawal.account_number || '—'}
                              {withdrawal.bank ? ` · ${withdrawal.bank}` : ''}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            —
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.25} alignItems="center">
                          <Typography
                            variant="subtitle2"
                            sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem' }}
                          >
                            {withdrawal.transid || '—'}
                          </Typography>
                          {withdrawal.transid ? (
                            <Tooltip title="Copy reference">
                              <IconButton
                                size="small"
                                onClick={() => handleCopy(withdrawal.transid, 'Reference')}
                              >
                                <Iconify icon="eva:copy-fill" width={14} />
                              </IconButton>
                            </Tooltip>
                          ) : null}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          variant="soft"
                          label={referralWithdrawalService.getStatusLabel(withdrawal.status)}
                          color={referralWithdrawalService.getStatusColor(withdrawal.status)}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {referralWithdrawalService.formatDate(withdrawal.date)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {referralWithdrawalService.isPending(withdrawal.status) ? (
                          <Stack
                            direction="row"
                            spacing={0.75}
                            justifyContent="flex-end"
                            flexWrap="wrap"
                            sx={{ gap: 0.75 }}
                          >
                            <LoadingButton
                              size="small"
                              variant="contained"
                              color="success"
                              onClick={() => openActionDialog(withdrawal, 1, 'wallet')}
                              loading={actionLoading === withdrawal.transid}
                              disabled={
                                actionLoading !== null && actionLoading !== withdrawal.transid
                              }
                            >
                              Wallet
                            </LoadingButton>
                            <LoadingButton
                              size="small"
                              variant="contained"
                              color="info"
                              onClick={() => openActionDialog(withdrawal, 1, 'bank')}
                              loading={actionLoading === withdrawal.transid}
                              disabled={
                                actionLoading !== null && actionLoading !== withdrawal.transid
                              }
                            >
                              Bank Paid
                            </LoadingButton>
                            <LoadingButton
                              size="small"
                              variant="contained"
                              color="error"
                              onClick={() => openActionDialog(withdrawal, 2, 'wallet')}
                              loading={actionLoading === withdrawal.transid}
                              disabled={
                                actionLoading !== null && actionLoading !== withdrawal.transid
                              }
                            >
                              Decline
                            </LoadingButton>
                          </Stack>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            {withdrawal.approved_by ? `By ${withdrawal.approved_by}` : 'Closed'}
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
              component="div"
              count={totalCount}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50, 100]}
              sx={{ border: 0 }}
            />
          </Stack>
        </Card>
      </Container>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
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
              {confirmIsApprove ? 'Approve' : 'Decline'} Referral Withdrawal
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          {selectedWithdrawal ? (
            <Stack spacing={2}>
              <Alert severity={confirmIsApprove ? 'success' : 'warning'}>
                {confirmIsApprove ? 'Approve' : 'Decline'} withdrawal for{' '}
                <strong>{selectedWithdrawal.name || selectedWithdrawal.username}</strong>?
              </Alert>
              <Stack spacing={1} sx={{ p: 2, borderRadius: 1, bgcolor: 'background.neutral' }}>
                <Typography variant="body2">
                  <strong>Amount:</strong>{' '}
                  {referralWithdrawalService.formatAmount(selectedWithdrawal.amount)}
                </Typography>
                <Typography variant="body2">
                  <strong>Channel:</strong>{' '}
                  {adminChannel === 'bank' ? 'Manual bank payout' : 'Wallet credit'}
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                  <strong>Reference:</strong> {selectedWithdrawal.transid}
                </Typography>
              </Stack>
              {confirmIsApprove && adminChannel === 'bank' ? (
                <Alert severity="warning">
                  Confirm you have manually sent the money to the saved bank account before
                  approving.
                </Alert>
              ) : null}
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDialog} disabled={!!actionLoading} variant="outlined">
            Cancel
          </Button>
          <LoadingButton
            variant="contained"
            color={confirmIsApprove ? 'success' : 'error'}
            loading={!!actionLoading}
            onClick={confirmAction}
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
    </>
  );
}
