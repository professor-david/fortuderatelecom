import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// @mui
import {
  Container,
  Typography,
  Stack,
  Card,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  IconButton,
  Chip,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
  CircularProgress,
  Skeleton,
  Switch,
  Grid,
  MenuItem,
} from '@mui/material';

// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// api
import { useAuthContext } from '../../../../../auth/useAuthContext';

// services
import { rechargeCardDumpsService, RechargeCardDump } from '../../../../../services/admin/store-recharge-card';

// ----------------------------------------------------------------------

export default function StoreRechargeCardPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Initialize state from URL params or defaults
  const [loading, setLoading] = useState(true);
  const [rechargeCardDumps, setRechargeCardDumps] = useState<RechargeCardDump[]>([]);
  const [filteredDumps, setFilteredDumps] = useState<RechargeCardDump[]>([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [currentTab, setCurrentTab] = useState(() => searchParams.get('tab') || 'all');
  const [selectedNetwork, setSelectedNetwork] = useState<string>(() => searchParams.get('network') || 'all');
  const [selectedDumps, setSelectedDumps] = useState<RechargeCardDump[]>([]);
  const [page, setPage] = useState(() => {
    const pageParam = searchParams.get('page');
    return pageParam ? parseInt(pageParam, 10) : 0;
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    const rowsParam = searchParams.get('rowsPerPage');
    return rowsParam ? parseInt(rowsParam, 10) : 10;
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [densePadding, setDensePadding] = useState(false);

  // Load data
  const loadRechargeCardDumps = useCallback(async () => {
    try {
      setLoading(true);
      const response = await rechargeCardDumpsService.getRechargeCardDumps();
      console.log('📊 [RechargeCardDumps] Fetched dumps:', response);
      setRechargeCardDumps(response.data);
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error loading dumps:', error);
      enqueueSnackbar(error.message || 'Error loading store recharge cards', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadRechargeCardDumps();
  }, [loadRechargeCardDumps]);

  // Function to update URL params
  const updateURLParams = useCallback((updates: {
    page?: number;
    search?: string;
    tab?: string;
    network?: string;
    rowsPerPage?: number;
  }) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (updates.page !== undefined) {
      if (updates.page === 0) {
        newParams.delete('page');
      } else {
        newParams.set('page', updates.page.toString());
      }
    }
    
    if (updates.search !== undefined) {
      if (updates.search === '') {
        newParams.delete('search');
      } else {
        newParams.set('search', updates.search);
      }
    }
    
    if (updates.tab !== undefined) {
      if (updates.tab === 'all') {
        newParams.delete('tab');
      } else {
        newParams.set('tab', updates.tab);
      }
    }
    
    if (updates.network !== undefined) {
      if (updates.network === 'all') {
        newParams.delete('network');
      } else {
        newParams.set('network', updates.network);
      }
    }
    
    if (updates.rowsPerPage !== undefined) {
      if (updates.rowsPerPage === 10) {
        newParams.delete('rowsPerPage');
      } else {
        newParams.set('rowsPerPage', updates.rowsPerPage.toString());
      }
    }
    
    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  // Filter dumps based on search, tab, and network
  useEffect(() => {
    let filtered = rechargeCardDumps;

    // Filter by network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(dump => {
        const planNetwork = (dump.plan_network ?? dump.network ?? '').toLowerCase();
        return planNetwork === selectedNetwork.toLowerCase();
      });
    }

    // Filter by search query (name, network, PIN, serial, buyer username, recharge_card_id)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(dump => {
        const planNetwork = String(dump.plan_network ?? dump.network ?? '').toLowerCase();
        const planName = String(dump.plan_name ?? dump.name ?? '').toLowerCase();
        const pin = String(dump.pin ?? '').toLowerCase();
        const serial = String(dump.serial ?? '').toLowerCase();
        const buyerUsername = String(dump.buyer_username ?? '').toLowerCase();
        const rechargeCardId = String(dump.recharge_card_id ?? '').toLowerCase();
        
        return (
          planNetwork.includes(query) ||
          planName.includes(query) ||
          pin.includes(query) ||
          serial.includes(query) ||
          buyerUsername.includes(query) ||
          rechargeCardId.includes(query)
        );
      });
    }

    // Filter by tab
    // Backend logic: plan_status = 0 means not bought/available, buyer_username = null means not sold
    if (currentTab === 'available') {
      // Available: plan_status = 0 (not bought yet, matches backend query logic)
      filtered = filtered.filter(dump => 
        rechargeCardDumpsService.isDumpAvailable(dump)
      );
    } else if (currentTab === 'sold') {
      // Sold: has buyer_username (backend sets this when item is sold)
      filtered = filtered.filter(dump => dump.buyer_username !== null && dump.buyer_username !== undefined);
    }

    setFilteredDumps(filtered);
  }, [rechargeCardDumps, searchQuery, currentTab, selectedNetwork]);

  // Pagination
  const paginatedDumps = filteredDumps.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handlePageChange = (event: unknown, newPage: number) => {
    setPage(newPage);
    updateURLParams({ page: newPage });
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newRowsPerPage = parseInt(event.target.value, 10);
    setRowsPerPage(newRowsPerPage);
    setPage(0);
    updateURLParams({ rowsPerPage: newRowsPerPage, page: 0 });
  };

  // Search
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchQuery(value);
    setPage(0);
    updateURLParams({ search: value, page: 0 });
  };

  // Tab filtering
  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
    setPage(0);
    updateURLParams({ tab: newValue, page: 0 });
  };

  // Network filtering
  const handleNetworkChange = (network: string) => {
    setSelectedNetwork(network);
    setPage(0);
    updateURLParams({ network, page: 0 });
  };

  // Selection
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedDumps(paginatedDumps);
    } else {
      setSelectedDumps([]);
    }
  };

  const handleSelectDump = (dump: RechargeCardDump) => {
    const isSelected = selectedDumps.some(p => p.id === dump.id);
    if (isSelected) {
      setSelectedDumps(selectedDumps.filter(p => p.id !== dump.id));
    } else {
      setSelectedDumps([...selectedDumps, dump]);
    }
  };

  const isSelected = (dump: RechargeCardDump) => selectedDumps.some(p => p.id === dump.id);

  // Delete dumps
  const handleDeleteDumps = async () => {
    if (selectedDumps.length === 0) return;

    try {
      const dumpIds = selectedDumps.map(dump => dump.id);
      await rechargeCardDumpsService.deleteRechargeCardDumps(dumpIds);

      enqueueSnackbar('Store recharge cards deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      setSelectedDumps([]);
      setDeleteDialogOpen(false);
      loadRechargeCardDumps(); // Reload the list
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error deleting dumps:', error);
      enqueueSnackbar(error.message || 'Error deleting store recharge cards', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Get status counts (filtered by selected network)
  const getStatusCount = (status: string) => {
    let filtered = rechargeCardDumps;
    
    // Filter by selected network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(dump => {
        const planNetwork = (dump.plan_network ?? dump.network ?? '').toLowerCase();
        return planNetwork === selectedNetwork.toLowerCase();
      });
    }
    
    // Count by status
    if (status === 'all') return filtered.length;
    if (status === 'available') {
      return filtered.filter(dump => 
        rechargeCardDumpsService.isDumpAvailable(dump)
      ).length;
    }
    if (status === 'sold') {
      return filtered.filter(dump => dump.buyer_username !== null && dump.buyer_username !== undefined).length;
    }
    return 0;
  };

  // Get network counts
  const getNetworkCount = (network: string) => {
    const filtered = rechargeCardDumps;
    
    // Count by network
    if (network === 'all') return filtered.length;
    return filtered.filter(dump => {
      const planNetwork = (dump.plan_network ?? dump.network ?? '').toLowerCase();
      return planNetwork === network.toLowerCase();
    }).length;
  };

  // Tab options (status)
  const tabs = [
    { value: 'all', label: 'All', count: getStatusCount('all') },
    { value: 'available', label: 'Available', count: getStatusCount('available') },
    { value: 'sold', label: 'Sold', count: getStatusCount('sold') },
  ];

  // Network options
  const networks = [
    { value: 'all', label: 'All Networks' },
    { value: 'MTN', label: 'MTN' },
    { value: 'AIRTEL', label: 'Airtel' },
    { value: 'GLO', label: 'Glo' },
    { value: '9MOBILE', label: '9Mobile' },
  ];

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Store Recharge Card` : 'Store Recharge Card'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Store Recharge Card"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Store Recharge Card' },
            ]}
            action={
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => navigate(PATH_ADMIN.createStoreRechargeCard)}
              >
                Add Cards
              </Button>
            }
          />

          <Card sx={{ mt: 3 }}>
            <Stack spacing={3} sx={{ p: 3 }}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="rectangular" height={400} />
            </Stack>
          </Card>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Store Recharge Card` : 'Store Recharge Card'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Store Recharge Card"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Store Recharge Card' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => navigate(PATH_ADMIN.createStoreRechargeCard)}
            >
              Add Cards
            </Button>
          }
        />

        <Card sx={{ mt: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack spacing={2}>
              {/* Search Bar */}
              <Stack direction="row" alignItems="center" justifyContent="flex-end">
                <TextField
                  placeholder="Search by name, network, PIN, serial..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    width: { xs: '200px', sm: '250px', md: '300px' },
                  }}
                />
              </Stack>

              {/* Network Tabs */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs
                  value={selectedNetwork}
                  onChange={(e, value) => handleNetworkChange(value)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{ mb: 2 }}
                >
                  {networks.map((network) => (
                    <Tab
                      key={network.value}
                      value={network.value}
                      label={`${network.label} (${getNetworkCount(network.value)})`}
                    />
                  ))}
                </Tabs>
              </Box>

              {/* Status Tabs */}
              <Tabs value={currentTab} onChange={handleTabChange} sx={{ mb: 2 }}>
                {tabs.map((tab) => (
                  <Tab
                    key={tab.value}
                    value={tab.value}
                    label={`${tab.label} (${tab.count})`}
                  />
                ))}
              </Tabs>

              {/* Bulk Actions */}
              {selectedDumps.length > 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  {selectedDumps.length} card(s) selected
                  <Button
                    size="small"
                    color="error"
                    onClick={() => setDeleteDialogOpen(true)}
                    sx={{ ml: 2 }}
                  >
                    Delete Selected
                  </Button>
                </Alert>
              )}
            </Stack>
          </Box>

          {/* Table */}
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size={densePadding ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selectedDumps.length > 0 && selectedDumps.length < paginatedDumps.length}
                      checked={paginatedDumps.length > 0 && selectedDumps.length === paginatedDumps.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Network</TableCell>
                  <TableCell>Plan Name</TableCell>
                  <TableCell>PIN</TableCell>
                  <TableCell>Serial</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Buyer</TableCell>
                  <TableCell>Added Date</TableCell>
                  <TableCell>Bought Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedDumps.map((dump, index) => {
                  const isItemSelected = isSelected(dump);
                  return (
                    <TableRow
                      hover
                      key={dump.id}
                      selected={isItemSelected}
                      sx={{
                        backgroundColor: index % 2 === 0 ? 'background.paper' : 'background.neutral',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox checked={isItemSelected} onChange={() => handleSelectDump(dump)} />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={(dump.plan_network ?? dump.network) || 'N/A'} 
                          color="primary" 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>{dump.plan_name ?? dump.name ?? 'N/A'}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {dump.pin}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {dump.serial}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={rechargeCardDumpsService.getStatusLabel(dump)}
                          color={rechargeCardDumpsService.getStatusColor(dump)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {dump.buyer_username ? (
                          <Chip
                            label={dump.buyer_username}
                            color="secondary"
                            size="small"
                            variant="outlined"
                          />
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Not sold
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {rechargeCardDumpsService.formatDate(dump.added_date)}
                      </TableCell>
                      <TableCell>
                        {dump.bought_date ? rechargeCardDumpsService.formatDate(dump.bought_date) : '-'}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Iconify icon="eva:edit-fill" />}
                          onClick={() => {
                            // Preserve current state in URL when navigating to edit
                            const params = new URLSearchParams();
                            if (page > 0) params.set('page', page.toString());
                            if (searchQuery) params.set('search', searchQuery);
                            if (currentTab !== 'all') params.set('tab', currentTab);
                            if (selectedNetwork !== 'all') params.set('network', selectedNetwork);
                            if (rowsPerPage !== 10) params.set('rowsPerPage', rowsPerPage.toString());
                            
                            const queryString = params.toString();
                            const editUrl = `${PATH_ADMIN.editStoreRechargeCard(dump.id.toString())}${queryString ? `?${queryString}` : ''}`;
                            navigate(editUrl);
                          }}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredDumps.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />

          {/* Table Options */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2, pt: 0 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={densePadding}
                  onChange={(e) => setDensePadding(e.target.checked)}
                />
              }
              label="Dense padding"
            />
          </Stack>
        </Card>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Store Recharge Cards</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete {selectedDumps.length} selected card(s)? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDeleteDumps} color="error" variant="contained">
              Delete
            </Button>
          </DialogActions>
        </Dialog>

      </Container>
    </>
  );
}

