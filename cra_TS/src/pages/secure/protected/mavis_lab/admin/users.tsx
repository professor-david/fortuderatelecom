import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams } from 'react-router-dom';
// @mui
import { alpha } from '@mui/material/styles';
import {
  Container,
  Typography,
  Card,
  TextField,
  Button,
  Stack,
  Box,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Avatar,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  useMediaQuery,
  Collapse,
  Divider,
  Switch,
  FormControlLabel,
  Checkbox,
  InputAdornment,
} from '@mui/material';
// components
import Iconify from '../../../../../components/iconify';
import LoadingScreen from '../../../../../components/loading-screen';
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import {
  userManagementService,
  User,
  UserFilters,
  UsersResponse,
} from '../../../../../services/admin/user-management';
import type { FlagValue } from '../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

const ROLE_TABS = ['ALL', 'SMART', 'AGENT', 'API', 'SPECIAL', 'ADMIN'] as const;

// ----------------------------------------------------------------------

export default function UsersPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [dense, setDense] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 20,
    total: 0,
  });

  const initialPage = searchParams.get('page') ? parseInt(searchParams.get('page') || '1', 10) : 1;

  const [filters, setFilters] = useState<UserFilters>({
    role: 'ALL',
    status: 'ALL',
    search: '',
    dateFilter: '',
    page: initialPage,
    perPage: isMobile ? 10 : 20,
  });

  const [expandedUser, setExpandedUser] = useState<number | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [creditDialog, setCreditDialog] = useState<{
    open: boolean;
    user: User | null;
    amount: string;
    type: string;
  }>({ open: false, user: null, amount: '', type: 'bal' });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    user: User | null;
    loading: boolean;
  }>({ open: false, user: null, loading: false });

  const [bulkDeleteDialog, setBulkDeleteDialog] = useState<{
    open: boolean;
    users: User[];
    loading: boolean;
  }>({ open: false, users: [], loading: false });

  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  const loadUsers = async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) setLoading(true);
      else setSearchLoading(true);
      setErrors([]);

      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      const response: UsersResponse = await userManagementService.getUsers(userToken, filters);
      setUsers(response.all_users.data);
      setPagination({
        currentPage: response.all_users.current_page,
        lastPage: response.all_users.last_page,
        perPage: response.all_users.per_page,
        total: response.all_users.total,
      });
    } catch (error: any) {
      console.error('Failed to load users:', error);
      setErrors([error.message || 'Failed to load users']);
    } finally {
      if (isInitialLoad) setLoading(false);
      else setSearchLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(loading);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    const pageFromUrl = searchParams.get('page');
    if (pageFromUrl) {
      const pageNum = parseInt(pageFromUrl, 10);
      if (pageNum > 0 && pageNum !== filters.page) {
        setFilters((prev) => ({ ...prev, page: pageNum }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadUsers(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const urlPage = searchParams.get('page') ? parseInt(searchParams.get('page') || '1', 10) : 1;
    if (filters.page !== urlPage) {
      const newSearchParams = new URLSearchParams(searchParams);
      if (filters.page > 1) newSearchParams.set('page', filters.page.toString());
      else newSearchParams.delete('page');
      setSearchParams(newSearchParams, { replace: true });
    }
  }, [filters.page, searchParams, setSearchParams]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchTerm !== filters.search) {
        setFilters((prev) => ({ ...prev, search: searchTerm, page: 1 }));
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const handleFilterChange = (field: keyof UserFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: field === 'page' ? value : 1,
    }));
  };

  const getStatusChip = (status: FlagValue) => (
    <Chip
      label={userManagementService.getStatusLabel(status)}
      color={userManagementService.getStatusColor(status)}
      size="small"
      variant="outlined"
    />
  );

  const getTypeChip = (type: string) => {
    const typeColors: Record<string, 'error' | 'primary' | 'secondary' | 'info' | 'default'> = {
      ADMIN: 'error',
      SMART: 'primary',
      AWUF: 'secondary',
      AGENT: 'info',
    };
    return (
      <Chip
        label={type}
        color={typeColors[type] || 'default'}
        size="small"
        variant="outlined"
      />
    );
  };

  const handleCreditUser = async () => {
    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken || !creditDialog.user) return;

      await userManagementService.creditUser(
        userToken,
        creditDialog.user.username,
        creditDialog.amount,
        creditDialog.type
      );
      enqueueSnackbar('User credited successfully!', { variant: 'success' });
      setCreditDialog({ open: false, user: null, amount: '', type: 'bal' });
      loadUsers(false);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to credit user', { variant: 'error' });
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteDialog.user) return;
    try {
      setDeleteDialog((prev) => ({ ...prev, loading: true }));
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        enqueueSnackbar('User authentication required', { variant: 'error' });
        return;
      }
      await userManagementService.deleteUser(userToken, deleteDialog.user.username);
      enqueueSnackbar(`Successfully deleted user ${deleteDialog.user.username}`, {
        variant: 'success',
      });
      setDeleteDialog({ open: false, user: null, loading: false });
      loadUsers(false);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to delete user', { variant: 'error' });
    } finally {
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleBulkDeleteUsers = async () => {
    if (bulkDeleteDialog.users.length === 0) return;
    try {
      setBulkDeleteDialog((prev) => ({ ...prev, loading: true }));
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        enqueueSnackbar('User authentication required', { variant: 'error' });
        return;
      }
      const usernames = bulkDeleteDialog.users.map((user) => user.username);
      await userManagementService.bulkDeleteUsers(userToken, usernames);
      enqueueSnackbar(`Successfully deleted ${usernames.length} users`, { variant: 'success' });
      setBulkDeleteDialog({ open: false, users: [], loading: false });
      setSelectedUsers(new Set());
      loadUsers(false);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to delete users', { variant: 'error' });
    } finally {
      setBulkDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleSelectUser = (username: string) => {
    const next = new Set(selectedUsers);
    if (next.has(username)) next.delete(username);
    else next.add(username);
    setSelectedUsers(next);
  };

  const handleSelectAllUsers = () => {
    if (selectedUsers.size === users.length) setSelectedUsers(new Set());
    else setSelectedUsers(new Set(users.map((user) => user.username)));
  };

  const handleBulkDeleteAction = () => {
    setBulkDeleteDialog({
      open: true,
      users: users.filter((user) => selectedUsers.has(user.username)),
      loading: false,
    });
  };

  const editHref = (username: string) =>
    `/secure/protected/mavis_lab/admin/users/edit/${username}?page=${filters.page}`;
  const securityHref = (username: string) =>
    `/secure/protected/mavis_lab/admin/users/security/${username}`;
  const creditHref = (username: string) =>
    `/secure/protected/mavis_lab/admin/wallet/credit-debit?username=${username}`;

  const from = pagination.total === 0 ? 0 : (pagination.currentPage - 1) * filters.perPage + 1;
  const to = Math.min(pagination.total, pagination.currentPage * filters.perPage);
  const lastPage = Math.max(1, pagination.lastPage);
  const rowsOptions = isMobile ? [10, 20] : [10, 20, 50, 100];

  if (loading && users.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Users Management` : 'Users Management'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 } }}>
        <CustomBreadcrumbs
          heading="Users Management"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Users' },
          ]}
          action={
            <Stack direction="row" flexWrap="wrap" sx={{ gap: 1 }}>
              {selectedUsers.size > 0 && (
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<Iconify icon="eva:trash-2-outline" width={18} />}
                  onClick={handleBulkDeleteAction}
                  sx={{ fontWeight: 700 }}
                >
                  Delete ({selectedUsers.size})
                </Button>
              )}
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<Iconify icon="eva:plus-fill" width={18} />}
                onClick={() => navigate('/secure/protected/mavis_lab/admin/users/create')}
              >
                Create User
              </Button>
            </Stack>
          }
        />

        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setErrors([])}>
            {errors.map((error, index) => (
              <Box key={index}>{error}</Box>
            ))}
          </Alert>
        )}

        {/* Filters */}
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
          <Stack spacing={2}>
            <TextField
              fullWidth
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, username, email…"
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

            <Stack direction="row" spacing={1.5} alignItems="center">
              <FormControl size="small" fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  label="Role"
                  value={filters.role}
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                  sx={{ bgcolor: 'background.paper' }}
                >
                  {ROLE_TABS.map((role) => (
                    <MenuItem key={role} value={role}>
                      {role === 'ALL' ? 'All roles' : role}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  sx={{ bgcolor: 'background.paper' }}
                >
                  <MenuItem value="ALL">All Status</MenuItem>
                  <MenuItem value="0">Unverified</MenuItem>
                  <MenuItem value="1">Active</MenuItem>
                  <MenuItem value="2">Banned</MenuItem>
                  <MenuItem value="3">Deactivated</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Stack>
        </Card>

        {/* Mobile cards */}
        {isMobile ? (
          <Stack spacing={1.5}>
            {users.map((user) => {
              const open = expandedUser === user.id;
              return (
                <Card
                  key={user.id}
                  sx={{
                    p: 2,
                    border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.1)}`,
                  }}
                >
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Checkbox
                        checked={selectedUsers.has(user.username)}
                        onChange={() => handleSelectUser(user.username)}
                        size="small"
                        sx={{ p: 0.25 }}
                      />
                      <Avatar
                        src={user.profile_image}
                        alt={user.name}
                        sx={{ width: 40, height: 40, bgcolor: 'grey.300', color: 'text.secondary' }}
                      >
                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap color="primary.dark">
                          {user.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          @{user.username}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => setExpandedUser(open ? null : user.id)}
                        sx={{
                          border: '1px solid',
                          borderColor: (t) => alpha(t.palette.primary.main, 0.18),
                          color: 'primary.main',
                        }}
                      >
                        <Iconify
                          icon={open ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'}
                          width={16}
                        />
                      </IconButton>
                    </Stack>

                    <Stack direction="row" flexWrap="wrap" sx={{ gap: 0.75 }}>
                      {getTypeChip(user.type)}
                      {getStatusChip(user.status)}
                      <Chip
                        label={
                          userManagementService.getKycLabel(user.kyc) === 'Verified'
                            ? 'KYC'
                            : 'No KYC'
                        }
                        color={userManagementService.getKycColor(user.kyc)}
                        size="small"
                        variant="outlined"
                      />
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
                        ₦{user.bal}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Ref ₦{user.refbal}
                      </Typography>
                    </Stack>

                    <Stack direction="row" spacing={0.75}>
                      <Button
                        size="small"
                        variant="outlined"
                        color="inherit"
                        fullWidth
                        onClick={() => navigate(editHref(user.username))}
                        sx={{ fontWeight: 700 }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        fullWidth
                        onClick={() => navigate(creditHref(user.username))}
                        sx={{ fontWeight: 700 }}
                      >
                        Credit
                      </Button>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteDialog({ open: true, user, loading: false })}
                        sx={{
                          border: '1px solid',
                          borderColor: 'error.light',
                        }}
                      >
                        <Iconify icon="eva:trash-2-outline" width={18} />
                      </IconButton>
                    </Stack>

                    <Collapse in={open}>
                      <Divider sx={{ my: 0.5, borderStyle: 'dashed' }} />
                      <Stack spacing={0.75} sx={{ pt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Email: <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{user.email}</Box>
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Phone: <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{user.phone}</Box>
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Registered:{' '}
                          <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {new Date(user.date).toLocaleDateString()}
                          </Box>
                        </Typography>
                        <Button
                          size="small"
                          variant="text"
                          color="inherit"
                          onClick={() => navigate(securityHref(user.username))}
                          sx={{ alignSelf: 'flex-start' }}
                        >
                          Security settings
                        </Button>
                      </Stack>
                    </Collapse>
                  </Stack>
                </Card>
              );
            })}

            {users.length === 0 && (
              <Card sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No users found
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
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={selectedUsers.size > 0 && selectedUsers.size < users.length}
                        checked={users.length > 0 && selectedUsers.size === users.length}
                        onChange={handleSelectAllUsers}
                      />
                    </TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Contact</TableCell>
                    <TableCell>Balance</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>KYC</TableCell>
                    <TableCell>Reg Date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user, index) => (
                    <TableRow
                      key={user.id}
                      hover
                      selected={selectedUsers.has(user.username)}
                      sx={{
                        bgcolor: (t) =>
                          index % 2 === 0
                            ? 'background.paper'
                            : alpha(t.palette.primary.main, 0.02),
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedUsers.has(user.username)}
                          onChange={() => handleSelectUser(user.username)}
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            src={user.profile_image}
                            alt={user.name}
                            sx={{ bgcolor: 'grey.300', color: 'text.secondary' }}
                          >
                            {user.name?.charAt(0)?.toUpperCase() || 'U'}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {user.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              @{user.username}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{user.email}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.phone}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700} color="primary.main">
                          ₦{user.bal}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Ref ₦{user.refbal}
                        </Typography>
                      </TableCell>
                      <TableCell>{getTypeChip(user.type)}</TableCell>
                      <TableCell>{getStatusChip(user.status)}</TableCell>
                      <TableCell>
                        <Chip
                          label={userManagementService.getKycLabel(user.kyc)}
                          color={userManagementService.getKycColor(user.kyc)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(user.date).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => navigate(editHref(user.username))}>
                              <Iconify icon="eva:edit-fill" width={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Security">
                            <IconButton
                              size="small"
                              onClick={() => navigate(securityHref(user.username))}
                            >
                              <Iconify icon="eva:shield-fill" width={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Credit">
                            <IconButton
                              size="small"
                              onClick={() => navigate(creditHref(user.username))}
                            >
                              <Iconify icon="eva:credit-card-fill" width={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteDialog({ open: true, user, loading: false })}
                            >
                              <Iconify icon="eva:trash-2-outline" width={18} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          No users found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        {/* Pagination */}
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
                    '& .MuiFormControlLabel-label': { typography: 'caption', color: 'text.secondary' },
                  }}
                />
              )}
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="caption" color="text.secondary">
                  Rows
                </Typography>
                <FormControl size="small">
                  <Select
                    value={filters.perPage}
                    onChange={(e) => handleFilterChange('perPage', Number(e.target.value))}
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
                {from}–{to} of {pagination.total}
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5}>
              <IconButton
                size="small"
                disabled={pagination.currentPage <= 1}
                onClick={() => handleFilterChange('page', pagination.currentPage - 1)}
              >
                <Iconify icon="eva:arrow-ios-back-fill" width={18} />
              </IconButton>
              <Typography
                variant="caption"
                sx={{ px: 1, minWidth: 52, textAlign: 'center', color: 'text.secondary' }}
              >
                {pagination.total === 0 ? 0 : pagination.currentPage}/{lastPage}
              </Typography>
              <IconButton
                size="small"
                disabled={pagination.currentPage >= lastPage}
                onClick={() => handleFilterChange('page', pagination.currentPage + 1)}
              >
                <Iconify icon="eva:arrow-ios-forward-fill" width={18} />
              </IconButton>
            </Stack>
          </Stack>
        </Box>

        {/* Delete User Dialog */}
        <Dialog
          open={deleteDialog.open}
          onClose={() =>
            !deleteDialog.loading && setDeleteDialog({ open: false, user: null, loading: false })
          }
          maxWidth="xs"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2 } }}
        >
          <DialogTitle sx={{ color: 'error.main', fontWeight: 800 }}>Delete User</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <Typography variant="body2">
                Are you sure you want to delete this user? This cannot be undone.
              </Typography>
              {deleteDialog.user && (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 1.5,
                    bgcolor: (t) => alpha(t.palette.error.main, 0.04),
                    border: (t) => `1px solid ${alpha(t.palette.error.main, 0.2)}`,
                  }}
                >
                  <Typography variant="subtitle2">{deleteDialog.user.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    @{deleteDialog.user.username} · {deleteDialog.user.email}
                  </Typography>
                </Box>
              )}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setDeleteDialog({ open: false, user: null, loading: false })}
              disabled={deleteDialog.loading}
              color="inherit"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteUser}
              variant="contained"
              color="error"
              disabled={deleteDialog.loading}
            >
              {deleteDialog.loading ? 'Deleting...' : 'Delete User'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Bulk Delete Dialog */}
        <Dialog
          open={bulkDeleteDialog.open}
          onClose={() =>
            !bulkDeleteDialog.loading &&
            setBulkDeleteDialog({ open: false, users: [], loading: false })
          }
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2 } }}
        >
          <DialogTitle sx={{ color: 'error.main', fontWeight: 800 }}>
            Delete {bulkDeleteDialog.users.length} Users
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <Typography variant="body2">
                This will permanently delete the selected accounts.
              </Typography>
              <Box sx={{ maxHeight: 260, overflow: 'auto' }}>
                <Stack spacing={1}>
                  {bulkDeleteDialog.users.map((user) => (
                    <Stack
                      key={user.id}
                      direction="row"
                      spacing={1.25}
                      alignItems="center"
                      sx={{
                        p: 1,
                        borderRadius: 1,
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.04),
                      }}
                    >
                      <Avatar
                        src={user.profile_image}
                        sx={{ width: 32, height: 32, bgcolor: 'grey.300', color: 'text.secondary' }}
                      >
                        {user.name?.charAt(0)?.toUpperCase()}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {user.name} (@{user.username})
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {user.email}
                        </Typography>
                      </Box>
                      {getTypeChip(user.type)}
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setBulkDeleteDialog({ open: false, users: [], loading: false })}
              disabled={bulkDeleteDialog.loading}
              color="inherit"
            >
              Cancel
            </Button>
            <Button
              onClick={handleBulkDeleteUsers}
              variant="contained"
              color="error"
              disabled={bulkDeleteDialog.loading}
            >
              {bulkDeleteDialog.loading
                ? 'Deleting...'
                : `Delete ${bulkDeleteDialog.users.length} Users`}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Credit Dialog */}
        <Dialog
          open={creditDialog.open}
          onClose={() => setCreditDialog({ open: false, user: null, amount: '', type: 'bal' })}
          maxWidth="xs"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2 } }}
        >
          <DialogTitle sx={{ fontWeight: 800, color: 'primary.dark' }}>Credit User</DialogTitle>
          <DialogContent>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <Typography variant="body2">
                Credit balance for{' '}
                <strong>
                  {creditDialog.user?.name} (@{creditDialog.user?.username})
                </strong>
              </Typography>
              <TextField
                label="Amount"
                type="number"
                value={creditDialog.amount}
                onChange={(e) =>
                  setCreditDialog((prev) => ({ ...prev, amount: e.target.value }))
                }
                placeholder="Enter amount"
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Balance Type</InputLabel>
                <Select
                  value={creditDialog.type}
                  label="Balance Type"
                  onChange={(e) =>
                    setCreditDialog((prev) => ({ ...prev, type: e.target.value }))
                  }
                >
                  <MenuItem value="bal">Main Balance</MenuItem>
                  <MenuItem value="refbal">Referral Balance</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setCreditDialog({ open: false, user: null, amount: '', type: 'bal' })}
              color="inherit"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreditUser}
              variant="contained"
              color="primary"
              disabled={!creditDialog.amount || parseFloat(creditDialog.amount) <= 0}
            >
              Credit User
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
