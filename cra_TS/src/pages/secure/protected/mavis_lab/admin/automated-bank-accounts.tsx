import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
// @mui
import { alpha } from '@mui/material/styles';
import {
  Card,
  Container,
  Typography,
  Box,
  Button,
  TextField,
  Stack,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  Switch,
  FormControlLabel,
  Avatar,
  Collapse,
  Divider,
  InputAdornment,
  useTheme,
  useMediaQuery,
  Grid,
} from '@mui/material';
// components
import Iconify from 'src/components/iconify';
import LoadingScreen from 'src/components/loading-screen';
import { useSettingsContext } from 'src/components/settings';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs';
import { useSnackbar } from 'src/components/snackbar';
import ConfirmDialog from 'src/components/confirm-dialog';
// services
import {
  automatedBankAccountService,
  type AutomatedBankAccount,
} from 'src/services/admin/automated-bank-accounts';
// hooks
import { useSettings } from 'src/hooks/useSettings';
// routes
import { PATH_ADMIN } from 'src/routes/paths';
// utils
import { fNumber } from 'src/utils/formatNumber';
import { isOn } from 'src/constants/statusFlags';

// ----------------------------------------------------------------------

const displayAccount = (value?: string | number | null) => {
  if (value === null || value === undefined || value === '' || value === 0 || value === '0') {
    return '—';
  }
  return String(value);
};

const isProviderActive = (value?: string | number | null) =>
  value === 'ACTIVE' || isOn(value);

// ----------------------------------------------------------------------

export default function AutomatedBankAccountsPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState<AutomatedBankAccount[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dense, setDense] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(isMobile ? 10 : 20);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<AutomatedBankAccount | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    payvessel_9psb: '',
    payvessel_palmpay: '',
    payvessel_active: 'INACTIVE' as 'ACTIVE' | 'INACTIVE',
    autofund: 'INACTIVE' as 'ACTIVE' | 'INACTIVE',
  });

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 500);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const loadAccounts = useCallback(
    async (isInitial = false) => {
      try {
        if (isInitial) setLoading(true);
        else setSearchLoading(true);
        setError('');

        const userToken = localStorage.getItem('accessToken');
        if (!userToken) {
          setError('User authentication required');
          return;
        }

        const response = await automatedBankAccountService.getAutomatedBankAccounts(userToken, {
          page,
          perPage: rowsPerPage,
          ...(debouncedSearch && { search: debouncedSearch }),
          ...(statusFilter !== 'ALL' && { status: statusFilter }),
        });

        setAccounts(response.all_users.data);
        setTotalCount(response.all_users.total);
      } catch (err: any) {
        setError(err.message || 'Failed to load automated bank accounts');
        enqueueSnackbar(err.message || 'Failed to load automated bank accounts', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        });
      } finally {
        if (isInitial) setLoading(false);
        else setSearchLoading(false);
      }
    },
    [page, rowsPerPage, debouncedSearch, statusFilter, enqueueSnackbar]
  );

  useEffect(() => {
    loadAccounts(accounts.length === 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadAccounts]);

  const handleOpenEditDialog = (account: AutomatedBankAccount) => {
    setSelectedAccount(account);
    setFormData({
      payvessel_9psb:
        displayAccount(account.payvessel_9psb) === '—' ? '' : String(account.payvessel_9psb),
      payvessel_palmpay:
        displayAccount(account.payvessel_palmpay) === '—'
          ? ''
          : String(account.payvessel_palmpay),
      payvessel_active: isProviderActive(account.payvessel_active) ? 'ACTIVE' : 'INACTIVE',
      autofund: (account.autofund as 'ACTIVE' | 'INACTIVE') || 'INACTIVE',
    });
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setOpenEditDialog(false);
    setSelectedAccount(null);
  };

  const handleOpenDeleteDialog = (account: AutomatedBankAccount) => {
    setSelectedAccount(account);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setSelectedAccount(null);
  };

  const handleUpdateAccount = async () => {
    try {
      setActionLoading(true);
      const userToken = localStorage.getItem('accessToken');
      if (!userToken || !selectedAccount) throw new Error('User authentication required');

      await automatedBankAccountService.updateUserBankAccount(userToken, selectedAccount.id, {
        payvessel_9psb: formData.payvessel_9psb,
        payvessel_palmpay: formData.payvessel_palmpay,
        payvessel_active: formData.payvessel_active === 'ACTIVE' ? 'ACTIVE' : '',
        autofund: formData.autofund,
      });

      enqueueSnackbar('User bank account updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      handleCloseEditDialog();
      loadAccounts(false);
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to update user bank account', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setActionLoading(true);
      const userToken = localStorage.getItem('accessToken');
      if (!userToken || !selectedAccount) throw new Error('User authentication required');

      await automatedBankAccountService.deleteUserBankAccount(userToken, selectedAccount.username);
      enqueueSnackbar('User bank account deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      handleCloseDeleteDialog();
      loadAccounts(false);
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to delete user bank account', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleAutomatedFunding = async (account: AutomatedBankAccount) => {
    try {
      setActionLoading(true);
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) throw new Error('User authentication required');

      const newStatus = account.autofund === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      await automatedBankAccountService.toggleAutomatedFunding(userToken, account.id, newStatus);
      enqueueSnackbar(`Automated funding ${newStatus.toLowerCase()} successfully!`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      loadAccounts(false);
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to toggle automated funding', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusChip = (status: number) => {
    const map: Record<
      number,
      { label: string; color: 'success' | 'default' | 'error' | 'warning' }
    > = {
      0: { label: 'Unverified', color: 'warning' },
      1: { label: 'Active', color: 'success' },
      2: { label: 'Banned', color: 'error' },
      3: { label: 'Deactivated', color: 'default' },
    };
    const cfg = map[status] || { label: 'Unknown', color: 'default' as const };
    return <Chip label={cfg.label} color={cfg.color} size="small" variant="outlined" />;
  };

  const getActiveChip = (value?: string | number | null) => {
    const active = isProviderActive(value);
    return (
      <Chip
        label={active ? 'Active' : 'Inactive'}
        color={active ? 'success' : 'default'}
        size="small"
        variant="outlined"
      />
    );
  };

  const from = totalCount === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const to = Math.min(totalCount, page * rowsPerPage);
  const lastPage = Math.max(1, Math.ceil(totalCount / rowsPerPage) || 1);
  const rowsOptions = isMobile ? [10, 20] : [10, 20, 50, 100];

  if (loading && accounts.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name
            ? `${general.app_name} - Automated Bank Accounts`
            : 'Automated Bank Accounts'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 } }}>
        <CustomBreadcrumbs
          heading="Automated Bank Accounts"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Automated Bank Accounts' },
          ]}
        />

        {error && (
          <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Card
          sx={{
            mb: 2.5,
            p: { xs: 2, sm: 2.5 },
            border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.12)}`,
            background: (t) =>
              `linear-gradient(90deg, ${alpha(t.palette.primary.main, 0.06)} 0%, ${alpha(
                t.palette.secondary.main,
                0.04
              )} 55%, transparent 100%)`,
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              fullWidth
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search username, name, email…"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify
                      icon={searchLoading ? 'eva:loader-outline' : 'eva:search-fill'}
                      width={18}
                      sx={{
                        color: 'primary.light',
                        ...(searchLoading && {
                          animation: 'spin 1s linear infinite',
                          '@keyframes spin': {
                            '0%': { transform: 'rotate(0deg)' },
                            '100%': { transform: 'rotate(360deg)' },
                          },
                        }),
                      }}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
            />
            <FormControl size="small" sx={{ minWidth: { sm: 160 }, bgcolor: 'background.paper' }}>
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="0">Unverified</MenuItem>
                <MenuItem value="1">Active</MenuItem>
                <MenuItem value="2">Banned</MenuItem>
                <MenuItem value="3">Deactivated</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Card>

        {isMobile ? (
          <Stack spacing={1.5}>
            {accounts.map((account) => {
              const open = expandedId === account.id;
              const autofundOn = account.autofund === 'ACTIVE';
              return (
                <Card
                  key={account.id}
                  sx={{
                    p: 2,
                    border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.1)}`,
                  }}
                >
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Avatar
                        src={account.profile_image}
                        alt={account.name}
                        sx={{ width: 40, height: 40, bgcolor: 'grey.300', color: 'text.secondary' }}
                      >
                        {account.name?.charAt(0)?.toUpperCase() ||
                          account.username?.charAt(0)?.toUpperCase() ||
                          'U'}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight={700}
                          noWrap
                          color="primary.dark"
                        >
                          {account.name || account.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          @{account.username}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => setExpandedId(open ? null : account.id)}
                        sx={{
                          border: '1px solid',
                          borderColor: (t) => alpha(t.palette.primary.main, 0.18),
                          color: 'primary.main',
                        }}
                      >
                        <Iconify
                          icon={
                            open ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'
                          }
                          width={16}
                        />
                      </IconButton>
                    </Stack>

                    <Stack direction="row" flexWrap="wrap" sx={{ gap: 0.75 }}>
                      {getStatusChip(account.status)}
                      {getActiveChip(account.payvessel_active)}
                      {getActiveChip(account.autofund)}
                    </Stack>

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      sx={{
                        px: 1.25,
                        py: 1,
                        borderRadius: 1.25,
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.04),
                      }}
                    >
                      <Typography variant="body2" fontWeight={700} color="primary.main">
                        ₦{fNumber(parseFloat(account.bal || '0'))}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Earn ₦{fNumber(parseFloat(account.refbal || '0'))}
                      </Typography>
                    </Stack>

                    <Stack direction="row" spacing={0.75}>
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        fullWidth
                        onClick={() => handleOpenEditDialog(account)}
                        sx={{ fontWeight: 700 }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color={autofundOn ? 'error' : 'success'}
                        fullWidth
                        onClick={() => handleToggleAutomatedFunding(account)}
                        disabled={actionLoading}
                        sx={{ fontWeight: 700 }}
                      >
                        {autofundOn ? 'Disable' : 'Enable'}
                      </Button>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleOpenDeleteDialog(account)}
                        sx={{ border: '1px solid', borderColor: 'error.light' }}
                      >
                        <Iconify icon="eva:trash-2-outline" width={18} />
                      </IconButton>
                    </Stack>

                    <Collapse in={open}>
                      <Divider sx={{ my: 0.5, borderStyle: 'dashed' }} />
                      <Stack spacing={0.5} sx={{ pt: 0.5 }}>
                        <Typography variant="caption" fontWeight={700} color="primary.dark">
                          Payvessel
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          9PSB:{' '}
                          <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {displayAccount(account.payvessel_9psb)}
                          </Box>
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          PalmPay:{' '}
                          <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {displayAccount(account.payvessel_palmpay)}
                          </Box>
                        </Typography>
                      </Stack>
                    </Collapse>
                  </Stack>
                </Card>
              );
            })}

            {accounts.length === 0 && (
              <Card sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No accounts found
                </Typography>
              </Card>
            )}
          </Stack>
        ) : (
          <Card
            sx={{
              overflow: 'hidden',
              border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.1)}`,
            }}
          >
            <TableContainer>
              <Table size={dense ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow
                    sx={{
                      '& .MuiTableCell-head': {
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.05),
                        color: 'primary.dark',
                        fontWeight: 700,
                      },
                    }}
                  >
                    <TableCell>User</TableCell>
                    <TableCell>Payvessel 9PSB</TableCell>
                    <TableCell>Payvessel PalmPay</TableCell>
                    <TableCell>Payvessel</TableCell>
                    <TableCell>Autofund</TableCell>
                    <TableCell>Balances</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {accounts.map((account, index) => (
                    <TableRow
                      key={account.id}
                      hover
                      sx={{
                        bgcolor:
                          index % 2 === 1
                            ? (t) => alpha(t.palette.primary.main, 0.02)
                            : 'transparent',
                      }}
                    >
                      <TableCell>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Avatar
                            src={account.profile_image}
                            sx={{
                              width: 36,
                              height: 36,
                              bgcolor: 'grey.300',
                              color: 'text.secondary',
                            }}
                          >
                            {account.name?.charAt(0)?.toUpperCase() ||
                              account.username?.charAt(0)?.toUpperCase() ||
                              'U'}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="subtitle2"
                              fontWeight={700}
                              noWrap
                              color="primary.dark"
                            >
                              {account.name || account.username}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              @{account.username}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {displayAccount(account.payvessel_9psb)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {displayAccount(account.payvessel_palmpay)}
                        </Typography>
                      </TableCell>
                      <TableCell>{getActiveChip(account.payvessel_active)}</TableCell>
                      <TableCell>{getActiveChip(account.autofund)}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          ₦{fNumber(parseFloat(account.bal || '0'))}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Earn ₦{fNumber(parseFloat(account.refbal || '0'))}
                        </Typography>
                      </TableCell>
                      <TableCell>{getStatusChip(account.status)}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenEditDialog(account)}
                              sx={{ color: 'primary.main' }}
                            >
                              <Iconify icon="eva:edit-fill" width={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip
                            title={
                              account.autofund === 'ACTIVE'
                                ? 'Disable autofund'
                                : 'Enable autofund'
                            }
                          >
                            <IconButton
                              size="small"
                              onClick={() => handleToggleAutomatedFunding(account)}
                              disabled={actionLoading}
                              sx={{
                                color:
                                  account.autofund === 'ACTIVE' ? 'error.main' : 'success.main',
                              }}
                            >
                              <Iconify icon="material-symbols:power-settings-new" width={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleOpenDeleteDialog(account)}
                            >
                              <Iconify icon="eva:trash-2-outline" width={18} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {accounts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          No accounts found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        <Box sx={{ mt: 2, px: { xs: 1, sm: 1.5 }, py: 1 }}>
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
                      onChange={(e) => setDense(e.target.checked)}
                    />
                  }
                  sx={{
                    m: 0,
                    '& .MuiFormControlLabel-label': {
                      typography: 'caption',
                      color: 'text.secondary',
                    },
                  }}
                />
              )}
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="caption" color="text.secondary">
                  Rows
                </Typography>
                <FormControl size="small">
                  <Select
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setPage(1);
                    }}
                    sx={{ minWidth: 64, height: 32, typography: 'caption' }}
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
                {from}–{to} of {totalCount}
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5}>
              <IconButton
                size="small"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <Iconify icon="eva:arrow-ios-back-fill" width={18} />
              </IconButton>
              <Typography
                variant="caption"
                sx={{ px: 1, minWidth: 52, textAlign: 'center', color: 'text.secondary' }}
              >
                {totalCount === 0 ? 0 : page}/{lastPage}
              </Typography>
              <IconButton
                size="small"
                disabled={page >= lastPage}
                onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
              >
                <Iconify icon="eva:arrow-ios-forward-fill" width={18} />
              </IconButton>
            </Stack>
          </Stack>
        </Box>

        <Dialog
          open={openEditDialog}
          onClose={handleCloseEditDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2 } }}
        >
          <DialogTitle sx={{ fontWeight: 800, color: 'primary.dark' }}>
            Edit Payvessel Account
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              {selectedAccount && (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 1.5,
                    bgcolor: (t) => alpha(t.palette.primary.main, 0.04),
                    border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.12)}`,
                  }}
                >
                  <Typography variant="subtitle2">{selectedAccount.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    @{selectedAccount.username}
                  </Typography>
                </Box>
              )}

              <Typography variant="subtitle2" color="primary.dark" fontWeight={700}>
                Payvessel
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="9PSB Account"
                    value={formData.payvessel_9psb}
                    onChange={(e) =>
                      setFormData({ ...formData, payvessel_9psb: e.target.value })
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="PalmPay Account"
                    value={formData.payvessel_palmpay}
                    onChange={(e) =>
                      setFormData({ ...formData, payvessel_palmpay: e.target.value })
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Payvessel Status</InputLabel>
                    <Select
                      value={formData.payvessel_active}
                      label="Payvessel Status"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          payvessel_active: e.target.value as 'ACTIVE' | 'INACTIVE',
                        })
                      }
                    >
                      <MenuItem value="ACTIVE">Active</MenuItem>
                      <MenuItem value="INACTIVE">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Automated Funding</InputLabel>
                    <Select
                      value={formData.autofund}
                      label="Automated Funding"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          autofund: e.target.value as 'ACTIVE' | 'INACTIVE',
                        })
                      }
                    >
                      <MenuItem value="ACTIVE">Active</MenuItem>
                      <MenuItem value="INACTIVE">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={handleCloseEditDialog} color="inherit" disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateAccount}
              variant="contained"
              color="primary"
              disabled={actionLoading}
            >
              {actionLoading ? <CircularProgress size={20} /> : 'Update'}
            </Button>
          </DialogActions>
        </Dialog>

        <ConfirmDialog
          open={openDeleteDialog}
          onClose={handleCloseDeleteDialog}
          title="Delete Bank Account"
          content={`Are you sure you want to delete the bank account for "${selectedAccount?.username}"? This cannot be undone.`}
          action={
            <Button
              variant="contained"
              color="error"
              onClick={handleDeleteAccount}
              disabled={actionLoading}
            >
              {actionLoading ? <CircularProgress size={20} /> : 'Delete'}
            </Button>
          }
        />
      </Container>
    </>
  );
}
