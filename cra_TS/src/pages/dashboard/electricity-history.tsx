// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import {
  Container,
  Stack,
  Typography,
  Card,
  Box,
  Button,
  Chip,
  Alert,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// hooks
import { useSettings } from '../../hooks/useSettings';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// services
import electricityHistoryApi, {
  ElectricityHistoryFilters,
  ElectricityTransaction,
} from '../../services/user/electricityHistory';
import {
  countByStatus,
  isTxFail,
  isTxProcessing,
  isTxSuccess,
  toFlagString,
  type FlagValue,
} from '../../constants/statusFlags';

// ----------------------------------------------------------------------

const STATUS_TABS = ['all', '1', '0', '2'] as const;

// ----------------------------------------------------------------------

export default function ElectricityHistoryPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();

  const [transactions, setTransactions] = useState<ElectricityTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });
  const [filters, setFilters] = useState<ElectricityHistoryFilters>({
    page: 1,
    per_page: 10,
    status: 'all',
    search: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [dense, setDense] = useState(false);

  const statusTabs = [
    { value: 'all', label: 'All', count: transactions.length },
    { value: '1', label: 'Success', count: countByStatus(transactions, (t) => t.plan_status, '1') },
    { value: '0', label: 'Processing', count: countByStatus(transactions, (t) => t.plan_status, '0') },
    { value: '2', label: 'Fail', count: countByStatus(transactions, (t) => t.plan_status, '2') },
  ];

  const getStatusChip = (status: FlagValue) => {
    const statusText = electricityHistoryApi.getStatusText(status);

    let chipProps = {};
    if (isTxSuccess(status)) {
      chipProps = {
        sx: {
          bgcolor: 'success.main',
          color: 'white',
          fontWeight: 600,
          '&:hover': { bgcolor: 'success.dark' },
        },
      };
    } else if (isTxProcessing(status)) {
      chipProps = {
        sx: {
          bgcolor: 'warning.main',
          color: 'white',
          fontWeight: 600,
          '&:hover': { bgcolor: 'warning.dark' },
        },
      };
    } else if (isTxFail(status)) {
      chipProps = {
        sx: {
          bgcolor: 'error.main',
          color: 'white',
          fontWeight: 600,
          '&:hover': { bgcolor: 'error.dark' },
        },
      };
    } else {
      chipProps = {
        sx: {
          bgcolor: 'grey.200',
          color: 'grey.700',
          fontWeight: 600,
        },
      };
    }

    return <Chip label={statusText} size="small" {...chipProps} />;
  };

  const loadTransactions = async () => {
    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    if (!accessToken || !user) {
      setError('Access token not available. Please login again.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await electricityHistoryApi.getElectricityHistory(accessToken, filters);
      setTransactions(response.data);
      setPagination({
        current_page: response.current_page,
        per_page: response.per_page,
        total: response.total,
        last_page: response.last_page,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load electricity history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, filters]);

  const handleSearch = () => {
    setFilters((prev) => ({ ...prev, search: searchTerm.trim(), page: 1 }));
  };

  const handleStatusChange = (status: FlagValue) => {
    setFilters((prev) => ({ ...prev, status: toFlagString(status) || 'all', page: 1 }));
  };

  const getActiveTabIndex = (status?: FlagValue): number => {
    const normalized = toFlagString(status).toLowerCase() || 'all';
    const index = STATUS_TABS.indexOf(normalized as (typeof STATUS_TABS)[number]);
    return index >= 0 ? index : 0;
  };

  const handlePageChange = (_event: unknown, newPage: number) => {
    setFilters((prev) => ({ ...prev, page: newPage + 1 }));
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPerPage = parseInt(event.target.value, 10);
    setFilters((prev) => ({ ...prev, per_page: newPerPage, page: 1 }));
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    handleStatusChange(STATUS_TABS[newValue] ?? 'all');
  };

  const handleViewInvoice = (transactionId: string) => {
    navigate(`/dashboard/invoice?id=${transactionId.toString().trim()}&type=electricity`);
  };

  if (loading && transactions.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Electricity History` : 'Electricity History'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : false} sx={{ px: { xs: 2, md: 4 } }}>
        <Box sx={{ py: 3 }}>
          <CustomBreadcrumbs
            heading="Electricity History"
            links={[
              { name: 'Dashboard', href: PATH_DASHBOARD.root },
              { name: 'List' },
            ]}
          />

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Card sx={{ mb: 3 }}>
            <Box sx={{ px: 3, py: 2 }}>
              <Tabs
                value={getActiveTabIndex(filters.status)}
                onChange={handleTabChange}
                sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
              >
                {statusTabs.map((tab) => (
                  <Tab key={tab.value} label={tab.label} />
                ))}
              </Tabs>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <TextField
                  fullWidth
                  label="Search (Reference, Meter, Disco, Customer)"
                  placeholder="Search by reference, meter, disco, or customer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  sx={{ maxWidth: { sm: 420 } }}
                />
                <Button
                  variant="contained"
                  onClick={handleSearch}
                  startIcon={<Iconify icon="eva:search-fill" />}
                  sx={{ height: 56, flexShrink: 0 }}
                >
                  Search
                </Button>
              </Stack>
            </Box>
          </Card>

          <Card>
            <TableContainer>
              <Table size={dense ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Reference</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Disco</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Meter Type</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Meter Number</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Charges</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Old Bal</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>New Bal</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Token / Units</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>System</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={14} sx={{ textAlign: 'center', py: 6 }}>
                        <Typography variant="h6" color="text.secondary">
                          No electricity transactions found
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {filters.search || toFlagString(filters.status).toLowerCase() !== 'all'
                            ? 'Try adjusting your search or filters'
                            : 'Your electricity purchase history will appear here'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((transaction) => (
                      <TableRow key={transaction.id} hover>
                        <TableCell sx={{ fontWeight: 500 }}>{transaction.transid}</TableCell>
                        <TableCell>{transaction.disco_name}</TableCell>
                        <TableCell>
                          {electricityHistoryApi.formatMeterType(transaction.meter_type)}
                        </TableCell>
                        <TableCell>{transaction.meter_number}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ maxWidth: 140 }} noWrap>
                            {transaction.customer_name || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {electricityHistoryApi.formatCurrency(transaction.amount)}
                        </TableCell>
                        <TableCell>
                          {transaction.charges
                            ? electricityHistoryApi.formatCurrency(transaction.charges)
                            : '-'}
                        </TableCell>
                        <TableCell>
                          {electricityHistoryApi.formatCurrency(transaction.oldbal)}
                        </TableCell>
                        <TableCell>
                          {electricityHistoryApi.formatCurrency(transaction.newbal)}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ maxWidth: 400 }}>
                            {transaction.token || transaction.units || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell>{transaction.system || 'N/A'}</TableCell>
                        <TableCell>
                          {electricityHistoryApi.formatDate(transaction.plan_date)}
                        </TableCell>
                        <TableCell>{getStatusChip(transaction.plan_status)}</TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleViewInvoice(transaction.transid)}
                            sx={{
                              fontSize: '0.75rem',
                              px: 2,
                              py: 0.5,
                              minWidth: 'auto',
                            }}
                          >
                            Invoice
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mt: 2, p: 2 }}
            >
              <FormControlLabel
                control={
                  <Switch checked={dense} onChange={(e) => setDense(e.target.checked)} />
                }
                label="Dense padding"
              />

              <TablePagination
                component="div"
                count={pagination.total}
                page={pagination.current_page - 1}
                onPageChange={handlePageChange}
                rowsPerPage={pagination.per_page}
                onRowsPerPageChange={handleRowsPerPageChange}
                rowsPerPageOptions={[5, 10, 25, 50]}
              />
            </Stack>
          </Card>
        </Box>
      </Container>
    </>
  );
}
