// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import { useTheme } from '@mui/material/styles';
import {
  Container,
  Grid,
  Stack,
  Typography,
  Card,
  Box,
  Breadcrumbs,
  Link,
  Button,
  Chip,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Divider,
  useMediaQuery,
  CardContent,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  TextField,
  InputAdornment,
  Pagination,
  Skeleton
} from '@mui/material';
// react-icons
import {
  HiOutlineChartBarSquare,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineXCircle,
  HiOutlineMagnifyingGlass,
  HiOutlineArrowPath,
  HiOutlineDevicePhoneMobile,
  HiOutlineTv,
  HiOutlineBolt,
  HiOutlineChatBubbleBottomCenterText,
  HiOutlineSignal,
  HiOutlineBanknotes
} from 'react-icons/hi2';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// layouts
import DashboardLayout from '../../layouts/dashboard';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
// hooks
import { useSettings } from '../../hooks/useSettings';
// services
import { transactionHistoryApi, TransactionHistoryItem, TransactionHistoryFilters } from '../../services/user/transactionHistory';
import {
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  toFlagString,
  type FlagValue,
} from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export default function TransactionHistoryPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const theme = useTheme();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State management
  const [transactions, setTransactions] = useState<TransactionHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1
  });
  const [filters, setFilters] = useState<TransactionHistoryFilters>({
    page: 1,
    per_page: 10,
    status: 'all',
    search: ''
  });

  // Icon wrapper
  const IconWrapper = ({ icon: Icon, size }: { icon: any; size: number }) => {
    return <Icon size={size} />;
  };

  // Get status chip — handles string/number plan_status from API
  const getStatusChip = (status: FlagValue) => {
    const label = transactionHistoryApi.getStatusText(status);

    if (isTxSuccess(status)) {
      return (
        <Chip
          label={label}
          color="success"
          size="small"
          icon={<IconWrapper icon={HiOutlineCheckCircle} size={16} />}
          sx={{ fontWeight: 600 }}
        />
      );
    }

    if (isTxProcessing(status)) {
      return (
        <Chip
          label={label}
          color="warning"
          size="small"
          icon={<IconWrapper icon={HiOutlineClock} size={16} />}
          sx={{ fontWeight: 600 }}
        />
      );
    }

    if (isTxFail(status)) {
      return (
        <Chip
          label={label}
          color="error"
          size="small"
          icon={<IconWrapper icon={HiOutlineXCircle} size={16} />}
          sx={{ fontWeight: 600 }}
        />
      );
    }

    return (
      <Chip
        label={label}
        color="default"
        size="small"
        sx={{ fontWeight: 600 }}
      />
    );
  };

  // Load transaction history
  const loadTransactionHistory = async () => {
    if (!user?.token) return;

    try {
      setLoading(true);
      setError('');

      const response = await transactionHistoryApi.getTransactionHistory(user.token, filters);

      if (response.status === 'success') {
        setTransactions(response.data);
        setPagination({
          current_page: response.current_page,
          per_page: response.per_page,
          total: response.total,
          last_page: response.last_page
        });
      } else {
        setError(response.message || 'Failed to load transaction history');
      }
    } catch (err: any) {
      console.error('❌ [TransactionHistory] Failed to load transaction history:', err);
      setError('Failed to load transaction history');
    } finally {
      setLoading(false);
    }
  };

  // Handle filter changes
  const handleFilterChange = (newFilters: Partial<TransactionHistoryFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: newFilters.page || 1 // Reset to page 1 when filters change (except pagination)
    }));
  };

  // Handle page change
  const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
    handleFilterChange({ page });
  };

  // Handle search
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFilterChange({ search: event.target.value, page: 1 });
  };

  // Handle status filter
  const handleStatusFilter = (status: FlagValue) => {
    handleFilterChange({ status: toFlagString(status) || 'all', page: 1 });
  };

  // Load data on mount and filter changes
  useEffect(() => {
    loadTransactionHistory();
  }, [user?.token, filters]);

  // Calculate statistics
  const stats = transactionHistoryApi.getTransactionStats(transactions);

  if (!user) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>Transaction History | {general.app_name}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <Box sx={{ py: 3 }}>
          {/* Header */}
          <Stack spacing={3}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  Transaction History
                </Typography>
                <Breadcrumbs>
                  <Link
                    color="inherit"
                    onClick={() => navigate('/dashboard')}
                    sx={{ cursor: 'pointer' }}
                  >
                    Dashboard
                  </Link>
                  <Typography color="text.primary">Transaction History</Typography>
                </Breadcrumbs>
              </Box>
              <Button
                variant="outlined"
                startIcon={<IconWrapper icon={HiOutlineArrowPath} size={20} />}
                onClick={loadTransactionHistory}
                disabled={loading}
              >
                Refresh
              </Button>
            </Stack>

            {/* Statistics Cards */}
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 3, textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mx: 'auto', mb: 2 }}>
                    <IconWrapper icon={HiOutlineChartBarSquare} size={24} />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Transactions
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 3, textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'success.main', mx: 'auto', mb: 2 }}>
                    <IconWrapper icon={HiOutlineCheckCircle} size={24} />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {stats.successful}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Successful
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 3, textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'warning.main', mx: 'auto', mb: 2 }}>
                    <IconWrapper icon={HiOutlineClock} size={24} />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {stats.pending}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Processing
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ p: 3, textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'error.main', mx: 'auto', mb: 2 }}>
                    <IconWrapper icon={HiOutlineXCircle} size={24} />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {stats.failed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Failed
                  </Typography>
                </Card>
              </Grid>
            </Grid>

            {/* Filters */}
            <Card sx={{ p: 3 }}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    placeholder="Search transactions..."
                    value={filters.search}
                    onChange={handleSearch}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <IconWrapper icon={HiOutlineMagnifyingGlass} size={20} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={toFlagString(filters.status) || 'all'}
                      label="Status"
                      onChange={(e) => handleStatusFilter(e.target.value)}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="1">Success</MenuItem>
                      <MenuItem value="0">Processing</MenuItem>
                      <MenuItem value="2">Failed</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Per Page</InputLabel>
                    <Select
                      value={filters.per_page}
                      label="Per Page"
                      onChange={(e) => handleFilterChange({ per_page: Number(e.target.value), page: 1 })}
                    >
                      <MenuItem value={5}>5 per page</MenuItem>
                      <MenuItem value={10}>10 per page</MenuItem>
                      <MenuItem value={25}>25 per page</MenuItem>
                      <MenuItem value={50}>50 per page</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Card>

            {/* Error Alert */}
            {error && (
              <Alert severity="error" onClose={() => setError('')}>
                {error}
              </Alert>
            )}

            {/* Transaction List */}
            <Card>
              <CardContent sx={{ p: 0 }}>
                {loading ? (
                  <Box sx={{ p: 3 }}>
                    {[...Array(5)].map((_, index) => (
                      <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Skeleton variant="circular" width={48} height={48} sx={{ mr: 2 }} />
                        <Box sx={{ flex: 1 }}>
                          <Skeleton variant="text" width="60%" />
                          <Skeleton variant="text" width="40%" />
                        </Box>
                        <Skeleton variant="rectangular" width={80} height={24} />
                      </Box>
                    ))}
                  </Box>
                ) : transactions.length === 0 ? (
                  <Box sx={{ p: 6, textAlign: 'center' }}>
                    <Avatar sx={{ bgcolor: 'grey.100', mx: 'auto', mb: 2, width: 64, height: 64 }}>
                      <IconWrapper icon={HiOutlineChartBarSquare} size={32} />
                    </Avatar>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                      No transactions found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {filters.search || filters.status !== 'all'
                        ? 'Try adjusting your search or filters'
                        : 'You haven\'t made any transactions yet'
                      }
                    </Typography>
                  </Box>
                ) : (
                  <List sx={{ p: 0 }}>
                    {transactions.map((transaction, index) => {
                      const transactionType = transactionHistoryApi.getTransactionType(transaction.message);
                      const transactionIcon = transactionHistoryApi.getTransactionTypeIcon(transaction.message);

                      return (
                        <ListItem
                          key={transaction.id}
                          sx={{
                            borderBottom: index < transactions.length - 1 ? '1px solid' : 'none',
                            borderColor: 'divider',
                            py: 2
                          }}
                        >
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: 'primary.lighter', width: 48, height: 48 }}>
                              <Typography sx={{ fontSize: 20 }}>
                                {transactionIcon}
                              </Typography>
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                  {transactionType}
                                </Typography>
                                <Chip
                                  label={transaction.transid}
                                  size="small"
                                  variant="outlined"
                                  sx={{ fontSize: '0.75rem', height: 20 }}
                                />
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{
                                    mb: 0.5,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    lineHeight: 1.4
                                  }}
                                >
                                  {transaction.message}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                                  <Typography variant="caption" color="text.secondary">
                                    {transactionHistoryApi.formatDate(transaction.adex_date)}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Balance: {transactionHistoryApi.formatCurrency(transaction.oldbal)} → {transactionHistoryApi.formatCurrency(transaction.newbal)}
                                  </Typography>
                                </Box>
                              </Box>
                            }
                          />
                          <ListItemSecondaryAction>
                            {getStatusChip(transaction.plan_status)}
                          </ListItemSecondaryAction>
                        </ListItem>
                      );
                    })}
                  </List>
                )}
              </CardContent>

              {/* Pagination */}
              {!loading && transactions.length > 0 && (
                <Box sx={{ p: 3, display: 'flex', justifyContent: 'center' }}>
                  <Pagination
                    count={pagination.last_page}
                    page={pagination.current_page}
                    onChange={handlePageChange}
                    color="primary"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              )}
            </Card>
          </Stack>
        </Box>
      </Container>
    </>
  );
}
