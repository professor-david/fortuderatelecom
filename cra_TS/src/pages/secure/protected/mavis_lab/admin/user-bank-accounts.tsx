import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';

// @mui
import {
  Card,
  Container,
  Typography,
  Box,
  Button,
  Grid,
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
  TablePagination,
  Chip,
  Switch,
  FormControlLabel,
} from '@mui/material';

// components
import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs';
import { useSnackbar } from 'src/components/snackbar';

// services
import {
  userBankAccountService,
  type UserBankAccount,
  type UserBankAccountFilters,
} from 'src/services/admin/user-bank-accounts';

// hooks
import { useSettings } from 'src/hooks/useSettings';

// utils
import { fDateTime } from 'src/utils/formatTime';

// ----------------------------------------------------------------------

const BANK_CHIP_COLORS: Record<
  string,
  'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default'
> = {
  'PalmPay': 'success',
  'Opay': 'warning',
  'OPay': 'warning',
  '9PSB': 'info',
  '9PSB (9 Payment Service Bank)': 'info',
  'Safe Haven': 'primary',
};

export default function UserBankAccountsPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState<UserBankAccount[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [densePadding, setDensePadding] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        setError('User authentication required');
        return;
      }

      const filters: UserBankAccountFilters = {
        page: page + 1,
        perPage: rowsPerPage,
        ...(searchTerm && { search: searchTerm }),
      };

      const response = await userBankAccountService.getUserBankAccounts(userToken, filters);

      setAccounts(response.userbank.data);
      setTotalCount(response.userbank.total);
    } catch (err: any) {
      console.error('Failed to load accounts:', err);
      setError(err.message || 'Failed to load user bank accounts');
      enqueueSnackbar(err.message || 'Failed to load user bank accounts', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchTerm, enqueueSnackbar]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearch = () => {
    setPage(0);
    loadAccounts();
  };

  const handleRefresh = () => {
    setSearchTerm('');
    setPage(0);
    loadAccounts();
  };

  const getBankChip = (bankName: string) => (
    <Chip
      label={bankName}
      color={BANK_CHIP_COLORS[bankName] || 'default'}
      size="small"
      variant="outlined"
    />
  );

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - User Bank Accounts` : 'User Bank Accounts'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="User Bank Accounts"
          links={[
            { name: 'Admin', href: '/secure/protected/mavis_lab/admin' },
            { name: 'User Bank Accounts' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="material-symbols:refresh" />}
              onClick={handleRefresh}
              sx={{ bgcolor: 'primary.main' }}
            >
              Refresh
            </Button>
          }
        />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Card>
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={8} md={6}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  InputProps={{
                    startAdornment: (
                      <Iconify icon="material-symbols:search" sx={{ mr: 1, color: 'text.secondary' }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4} md={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={<Iconify icon="material-symbols:search" />}
                  onClick={handleSearch}
                  size="small"
                >
                  Search
                </Button>
              </Grid>
            </Grid>
          </Box>

          <TableContainer>
            <Table size={densePadding ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell>Username</TableCell>
                  <TableCell>Bank Name</TableCell>
                  <TableCell>Account Name</TableCell>
                  <TableCell>Account Number</TableCell>
                  <TableCell>Bank Code</TableCell>
                  <TableCell>Date Added</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : accounts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No user bank accounts found
                    </TableCell>
                  </TableRow>
                ) : (
                  accounts.map((account) => (
                    <TableRow key={account.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {account.username}
                        </Typography>
                      </TableCell>
                      <TableCell>{getBankChip(account.bank)}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{account.bank_name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 500 }}>
                          {account.account_number}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {account.bank_code}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {fDateTime(account.date)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2, px: 2, pb: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={densePadding}
                  onChange={(e) => setDensePadding(e.target.checked)}
                />
              }
              label="Dense padding"
            />

            <TablePagination
              rowsPerPageOptions={[10, 20, 50, 100]}
              component="div"
              count={totalCount}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Stack>
        </Card>
      </Container>
    </>
  );
}
