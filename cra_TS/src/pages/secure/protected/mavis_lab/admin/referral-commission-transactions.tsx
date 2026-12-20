import { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';

import { useTheme } from '@mui/material/styles';
import {
  Box,
  Alert,
  Card,
  Chip,
  CircularProgress,
  Container,
  FormControlLabel,
  IconButton,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { useSettings } from '../../../../../hooks/useSettings';
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import Iconify from '../../../../../components/iconify';
import { useSnackbar } from '../../../../../components/snackbar';
import UserHistoryEmptyRow from '../../../../../components/user-history/UserHistoryEmptyRow';
import UserHistorySearchCard from '../../../../../components/user-history/UserHistorySearchCard';
import UserHistoryMessageCell from '../../../../../components/user-history/UserHistoryMessageCell';
import {
  AdminTransactionMobileList,
  applyAdminTxDemo,
  DEMO_REFERRAL_COMMISSIONS,
} from '../../../../../components/admin-transactions';

import { PATH_ADMIN } from '../../../../../routes/paths';

import referralWithdrawalService, {
  AdminReferralCommissionTransaction,
} from '../../../../../services/admin/referral-withdrawal';

// ----------------------------------------------------------------------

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

export default function AdminReferralCommissionTransactionsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [transactions, setTransactions] = useState<AdminReferralCommissionTransaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [dense, setDense] = useState(false);
  const hasLoadedOnce = useRef(false);
  const [isDemo, setIsDemo] = useState(false);

  const loadTransactions = useCallback(async () => {
    try {
      if (!hasLoadedOnce.current) setLoading(true);
      else setSearchLoading(true);

      const response = await referralWithdrawalService.getCommissionTransactions(
        { search: appliedSearch || undefined },
        page + 1,
        rowsPerPage
      );

      const resolved = applyAdminTxDemo(
        response.commissions?.data,
        response.commissions?.total,
        DEMO_REFERRAL_COMMISSIONS
      );
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      hasLoadedOnce.current = true;
    } catch (err: any) {
      const resolved = applyAdminTxDemo([], 0, DEMO_REFERRAL_COMMISSIONS);
      setTransactions(resolved.data);
      setTotalCount(resolved.total);
      setIsDemo(resolved.isDemo);
      if (!resolved.isDemo) {
        enqueueSnackbar(err.message || 'Failed to load referral commission transactions', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        });
        }
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  }, [appliedSearch, page, rowsPerPage, enqueueSnackbar]);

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
          {general?.app_name
            ? `${general.app_name} - Referral Commission Transactions`
            : 'Referral Commission Transactions'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Referral Commission Transactions"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Referral Commission Transactions' },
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
            <UserHistorySearchCard
              value={searchTerm}
              onChange={setSearchTerm}
              onSearch={() => {
                setPage(0);
                setAppliedSearch(searchTerm.trim());
              }}
              placeholder="Search username, from user, reference…"
              loading={searchLoading}
            />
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
              emptyTitle="No referral commission transactions found"
              emptyDescription={
                appliedSearch
                  ? 'No transactions match your current search.'
                  : 'There are no referral commission credits yet.'
              }
              items={transactions.map((tx) => {
                const serviceLabel = (tx.service || 'commission').toString();
                return {
                  key: String(tx.id || tx.transid),
                  id: tx.id,
                  username: tx.username,
                  usernameHref: PATH_ADMIN.editUser(tx.username),
                  secondaryLabel: 'From',
                  secondaryUser: tx.from_username || undefined,
                  secondaryUserHref: tx.from_username
                    ? PATH_ADMIN.editUser(tx.from_username)
                    : undefined,
                  amount: `+${referralWithdrawalService.formatAmount(tx.amount)}`,
                  statusLabel: referralWithdrawalService.getStatusLabel(tx.plan_status),
                  statusColor: referralWithdrawalService.getStatusColor(tx.plan_status),
                  date: referralWithdrawalService.formatDate(tx.adex_date),
                  reference: tx.transid,
                  chips: [serviceLabel],
                  fields: [
                    {
                      label: 'Old Ref Bal',
                      value: referralWithdrawalService.formatAmount(tx.oldbal),
                    },
                    {
                      label: 'New Ref Bal',
                      value: referralWithdrawalService.formatAmount(tx.newbal),
                    },
                  ],
                  extra: tx.message ? (
                    <UserHistoryMessageCell value={tx.message} maxWidth={360} minWidth={0} />
                  ) : null,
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
                  <TableCell>From</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    Old Ref Bal
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    New Ref Bal
                  </TableCell>
                  <TableCell>Reference</TableCell>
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
                    title="No referral commission transactions found"
                    description={
                      appliedSearch
                        ? 'No transactions match your current search.'
                        : 'There are no referral commission credits yet.'
                    }
                  />
                ) : (
                  transactions.map((tx, index) => {
                    const serviceLabel = (tx.service || 'commission').toString();
                    return (
                      <TableRow
                        key={tx.id || tx.transid}
                        hover
                        sx={{
                          backgroundColor:
                            index % 2 === 0 ? 'background.paper' : 'background.neutral',
                        }}
                      >
                        <TableCell sx={idCellSx}>
                          <Typography variant="body2" color="text.secondary">
                            {tx.id}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ pl: 0.5 }}>
                          <Typography
                            component={RouterLink}
                            to={PATH_ADMIN.editUser(tx.username)}
                            variant="subtitle2"
                            sx={{
                              fontWeight: 700,
                              color: 'primary.main',
                              textDecoration: 'none',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                          >
                            {tx.username}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {tx.from_username ? (
                            <Typography
                              component={RouterLink}
                              to={PATH_ADMIN.editUser(tx.from_username)}
                              variant="body2"
                              sx={{
                                color: 'text.secondary',
                                textDecoration: 'none',
                                '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                              }}
                            >
                              {tx.from_username}
                            </Typography>
                          ) : (
                            <Typography variant="caption" color="text.secondary">
                              —
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={serviceLabel}
                            size="small"
                            variant="outlined"
                            sx={mutedChipSx}
                          />
                        </TableCell>
                        <TableCell>
                          <UserHistoryMessageCell value={tx.message} maxWidth={320} minWidth={200} />
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant="body2" fontWeight={700} color="success.main">
                            +{referralWithdrawalService.formatAmount(tx.amount)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant="body2" color="text.secondary">
                            {referralWithdrawalService.formatAmount(tx.oldbal)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant="body2" fontWeight={600}>
                            {referralWithdrawalService.formatAmount(tx.newbal)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.25} alignItems="center">
                            <Typography
                              variant="subtitle2"
                              sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem' }}
                            >
                              {tx.transid || '—'}
                            </Typography>
                            {tx.transid ? (
                              <Tooltip title="Copy reference">
                                <IconButton
                                  size="small"
                                  onClick={() => handleCopy(tx.transid, 'Reference')}
                                >
                                  <Iconify icon="eva:copy-fill" width={14} />
                                </IconButton>
                              </Tooltip>
                            ) : null}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={referralWithdrawalService.getStatusLabel(tx.plan_status)}
                            color={referralWithdrawalService.getStatusColor(tx.plan_status)}
                            size="small"
                            variant="soft"
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {referralWithdrawalService.formatDate(tx.adex_date)}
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
    </>
  );
}
