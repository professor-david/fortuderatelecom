import { useState, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Container,
  Typography,
  Card,
  Box,
  Stack,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Skeleton,
  TextField,
  TablePagination,
  Avatar,
  useMediaQuery,
  InputAdornment,
  FormControlLabel,
  Switch,
  Chip,
  IconButton,
  Divider,
  alpha,
} from '@mui/material';
import { useSettings } from '../../../../../hooks/useSettings';
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import Iconify from '../../../../../components/iconify';
import { useSnackbar } from '../../../../../components/snackbar';
import { PATH_ADMIN } from '../../../../../routes/paths';
import {
  stockSummaryService,
  StockBalance,
  STOCK_COLUMNS,
  formatBalance,
  countEnabledServices,
  calculateTotalBalance,
  type StockStatusField,
} from '../../../../../services/admin/stock-summary';
import { isOn, type FlagValue } from '../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

function StockCell({
  balance,
  status,
  updating,
  onToggle,
}: {
  balance: string | number | null | undefined;
  status: FlagValue;
  updating: boolean;
  onToggle: () => void;
}) {
  const enabled = isOn(status);

  return (
    <Stack spacing={0.5} alignItems="flex-end" sx={{ minWidth: 110 }}>
      <Typography variant="body2" fontWeight={600} color="primary.main">
        {formatBalance(balance)}
      </Typography>
      <Stack direction="row" spacing={0.5} alignItems="center">
        <Chip
          label={enabled ? 'Enabled' : 'Not Enabled'}
          color={enabled ? 'success' : 'default'}
          size="small"
          variant="outlined"
          sx={{ height: 20, fontSize: '0.7rem' }}
        />
        <Switch
          size="small"
          checked={enabled}
          onChange={onToggle}
          disabled={updating}
          color="success"
          inputProps={{ 'aria-label': 'Toggle stock' }}
        />
      </Stack>
    </Stack>
  );
}

// ----------------------------------------------------------------------

export default function StockSummaryPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useMediaQuery('(max-width:900px)');

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [stockData, setStockData] = useState<StockBalance[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [error, setError] = useState('');
  const [densePadding, setDensePadding] = useState(true);
  const [updatingStock, setUpdatingStock] = useState<Record<string, boolean>>({});
  const [expandedUser, setExpandedUser] = useState<number | null>(null);
  const hasLoadedOnceRef = useRef(false);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(isMobile ? 10 : 25);
  const [totalCount, setTotalCount] = useState(0);

  const loadStockData = useCallback(async () => {
    try {
      if (hasLoadedOnceRef.current) {
        setSearchLoading(true);
      } else {
        setLoading(true);
      }
      setError('');

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        setError('User authentication required');
        return;
      }

      const response = await stockSummaryService.getAllStockBalances(userToken, {
        search: appliedSearch,
        page: page + 1,
        perPage: rowsPerPage,
      });

      setStockData(response.all_stock?.data || []);
      setTotalCount(response.all_stock?.total || 0);
      hasLoadedOnceRef.current = true;
    } catch (err: any) {
      console.error('Failed to load stock data:', err);
      setError(err.message || 'Failed to load stock data');
      setStockData([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  }, [appliedSearch, page, rowsPerPage]);

  useEffect(() => {
    loadStockData();
  }, [loadStockData]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = searchInput.trim();
      if (next !== appliedSearch) {
        setPage(0);
        setAppliedSearch(next);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClearSearch = () => {
    setSearchInput('');
    setAppliedSearch('');
    setPage(0);
  };

  const handleStockToggle = async (
    userId: number,
    stockType: StockStatusField,
    currentStatus: FlagValue
  ) => {
    const stockKey = `${userId}-${stockType}`;
    const nextEnabled = !isOn(currentStatus);
    setUpdatingStock((prev) => ({ ...prev, [stockKey]: true }));

    try {
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      await stockSummaryService.updateStockStatus(userToken, userId, stockType, nextEnabled);

      setStockData((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, [stockType]: nextEnabled ? 1 : 0 } : user
        )
      );

      enqueueSnackbar(
        `${stockType.replace(/_/g, ' ').toUpperCase()} stock ${
          nextEnabled ? 'enabled' : 'disabled'
        }`,
        {
          variant: 'success',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        }
      );
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to update stock status', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setUpdatingStock((prev) => ({ ...prev, [stockKey]: false }));
    }
  };

  const renderMobileCard = (user: StockBalance) => {
    const expanded = expandedUser === user.id;
    const enabledCount = countEnabledServices(user);
    const totalBal = calculateTotalBalance(user);

    return (
      <Card
        key={user.id}
        sx={{
          p: 2,
          border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.12)}`,
          boxShadow: 'none',
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          onClick={() => setExpandedUser(expanded ? null : user.id)}
          sx={{ cursor: 'pointer' }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
              color: 'primary.main',
              fontWeight: 700,
            }}
          >
            {(user.username || 'U').charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap>
              {user.username || 'Unknown'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {enabledCount}/12 enabled · {formatBalance(totalBal)}
            </Typography>
          </Box>
          <Iconify
            icon={expanded ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'}
            width={18}
          />
        </Stack>

        {expanded && (
          <Stack spacing={1.25} sx={{ mt: 2 }}>
            <Divider />
            {STOCK_COLUMNS.map((col) => (
              <Stack
                key={col.field}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="body2" color="text.secondary">
                  {col.network} {col.plan}
                </Typography>
                <StockCell
                  balance={user[col.balField] as string | number | null}
                  status={user[col.field]}
                  updating={!!updatingStock[`${user.id}-${col.field}`]}
                  onToggle={() => handleStockToggle(user.id, col.field, user[col.field])}
                />
              </Stack>
            ))}
          </Stack>
        )}
      </Card>
    );
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Allow Stock` : 'Allow Stock'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Allow Stock"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Allow Stock' },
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
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search by username…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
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
                endAdornment: searchInput ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={handleClearSearch}>
                      <Iconify icon="eva:close-fill" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
            {loading
              ? 'Loading…'
              : 'Toggle switch to enable or disable stock usage per network'}
          </Typography>
        </Card>

        {isMobile ? (
          <Stack spacing={2}>
            {loading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={88} />)
            ) : stockData.length === 0 ? (
              <Card sx={{ p: 4, textAlign: 'center', border: (t) => `1px solid ${t.palette.divider}` }}>
                <Typography variant="subtitle1">No stock records found</Typography>
              </Card>
            ) : (
              stockData.map(renderMobileCard)
            )}
            <Box sx={{ mt: 1 }}>
              <TablePagination
                rowsPerPageOptions={[10, 25, 50]}
                component="div"
                count={totalCount}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
              />
            </Box>
          </Stack>
        ) : (
          <Card
            sx={{
              border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.1)}`,
              overflow: 'hidden',
            }}
          >
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size={densePadding ? 'small' : 'medium'} stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        minWidth: 160,
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.05),
                      }}
                    >
                      User
                    </TableCell>
                    {STOCK_COLUMNS.map((col) => (
                      <TableCell
                        key={col.field}
                        align="right"
                        sx={{
                          fontWeight: 700,
                          minWidth: 130,
                          bgcolor: (t) => alpha(t.palette.primary.main, 0.05),
                        }}
                      >
                        <Typography variant="caption" component="div" fontWeight={700}>
                          {col.network}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {col.plan}
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 13 }).map((__, j) => (
                          <TableCell key={j}>
                            <Skeleton width={j === 0 ? 120 : 70} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : stockData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={13} align="center" sx={{ py: 8 }}>
                        <Typography variant="subtitle1">No stock records found</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    stockData.map((user, index) => (
                      <TableRow
                        key={user.id}
                        hover
                        sx={{
                          bgcolor: (t) =>
                            index % 2 === 0 ? 'transparent' : alpha(t.palette.primary.main, 0.02),
                          '&:last-of-type td': { borderBottom: 0 },
                        }}
                      >
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
                                color: 'primary.main',
                                fontWeight: 700,
                                fontSize: 13,
                              }}
                            >
                              {(user.username || 'U').charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" noWrap>
                                {user.username || 'Unknown'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {countEnabledServices(user)}/12 on
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        {STOCK_COLUMNS.map((col) => (
                          <TableCell key={col.field} align="right">
                            <StockCell
                              balance={user[col.balField] as string | number | null}
                              status={user[col.field]}
                              updating={!!updatingStock[`${user.id}-${col.field}`]}
                              onToggle={() =>
                                handleStockToggle(user.id, col.field, user[col.field])
                              }
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                px: 2,
                py: 1,
                borderTop: 1,
                borderColor: 'divider',
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={densePadding}
                    onChange={(e) => setDensePadding(e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2" color="text.secondary">
                    Dense
                  </Typography>
                }
                sx={{ ml: 0 }}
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
              />
            </Box>
          </Card>
        )}
      </Container>
    </>
  );
}
