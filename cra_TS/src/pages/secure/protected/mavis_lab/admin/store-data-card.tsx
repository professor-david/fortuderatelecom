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
import { dataCardDumpsService, DataCardDump } from '../../../../../services/admin/store-data-card';

// ----------------------------------------------------------------------

export default function DataCardDumpsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Initialize state from URL params or defaults
  const [loading, setLoading] = useState(true);
  const [dataCardDumps, setDataCardDumps] = useState<DataCardDump[]>([]);
  const [filteredDumps, setFilteredDumps] = useState<DataCardDump[]>([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [currentTab, setCurrentTab] = useState(() => searchParams.get('tab') || 'all');
  const [selectedNetwork, setSelectedNetwork] = useState<string>(() => searchParams.get('network') || 'all');
  const [selectedPlanType, setSelectedPlanType] = useState<string>(() => searchParams.get('type') || 'all');
  const [selectedDumps, setSelectedDumps] = useState<DataCardDump[]>([]);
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
  const loadDataCardDumps = useCallback(async () => {
    try {
      setLoading(true);
      const response = await dataCardDumpsService.getDataCardDumps();
      console.log('📊 [DataCardDumps] Fetched dumps:', response);
      setDataCardDumps(response.data);
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error loading dumps:', error);
      enqueueSnackbar(error.message || 'Error loading store data cards', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadDataCardDumps();
  }, [loadDataCardDumps]);

  // Function to update URL params
  const updateURLParams = useCallback((updates: {
    page?: number;
    search?: string;
    tab?: string;
    network?: string;
    type?: string;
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
    
    if (updates.type !== undefined) {
      if (updates.type === 'all') {
        newParams.delete('type');
      } else {
        newParams.set('type', updates.type);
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

  // Helper function to extract plan type from name (format: "name+size->type->day")
  const getPlanTypeFromName = (name: string): string => {
    if (!name) return '';
    const parts = name.split('->');
    if (parts.length >= 2) {
      return parts[1].trim(); // Type is the second part
    }
    return '';
  };

  // Filter dumps based on search, tab, network, and plan type
  useEffect(() => {
    let filtered = dataCardDumps;

    // Filter by network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(dump => {
        const planNetwork = (dump.plan_network ?? dump.network ?? '').toLowerCase();
        return planNetwork === selectedNetwork.toLowerCase();
      });
    }

    // Filter by plan type (extract from name field)
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(dump => {
        const planName = dump.plan_name ?? dump.name ?? '';
        const planType = getPlanTypeFromName(planName).toUpperCase();
        return planType === selectedPlanType.toUpperCase();
      });
    }

    // Filter by search query (name, network, PIN, serial, buyer username, data_card_id)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(dump => {
        const planNetwork = String(dump.plan_network ?? dump.network ?? '').toLowerCase();
        const planName = String(dump.plan_name ?? dump.name ?? '').toLowerCase();
        const pin = String(dump.pin ?? '').toLowerCase();
        const serial = String(dump.serial ?? '').toLowerCase();
        const buyerUsername = String(dump.buyer_username ?? '').toLowerCase();
        const dataCardId = String(dump.data_card_id ?? '').toLowerCase();
        
        return (
          planNetwork.includes(query) ||
          planName.includes(query) ||
          pin.includes(query) ||
          serial.includes(query) ||
          buyerUsername.includes(query) ||
          dataCardId.includes(query)
        );
      });
    }

    // Filter by tab
    // Backend logic: plan_status = 0 means not bought/available, buyer_username = null means not sold
    if (currentTab === 'available') {
      // Available: plan_status = 0 (not bought yet, matches backend query logic)
      filtered = filtered.filter(dump => 
        dataCardDumpsService.isDumpAvailable(dump)
      );
    } else if (currentTab === 'sold') {
      // Sold: has buyer_username (backend sets this when item is sold)
      filtered = filtered.filter(dump => dump.buyer_username !== null && dump.buyer_username !== undefined);
    }

    setFilteredDumps(filtered);
  }, [dataCardDumps, searchQuery, currentTab, selectedNetwork, selectedPlanType]);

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

  // Plan type filtering
  const handlePlanTypeChange = (planType: string) => {
    setSelectedPlanType(planType);
    setPage(0);
    updateURLParams({ type: planType, page: 0 });
  };

  // Selection
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedDumps(paginatedDumps);
    } else {
      setSelectedDumps([]);
    }
  };

  const handleSelectDump = (dump: DataCardDump) => {
    const isSelected = selectedDumps.some(p => p.id === dump.id);
    if (isSelected) {
      setSelectedDumps(selectedDumps.filter(p => p.id !== dump.id));
    } else {
      setSelectedDumps([...selectedDumps, dump]);
    }
  };

  const isSelected = (dump: DataCardDump) => selectedDumps.some(p => p.id === dump.id);

  // Delete dumps
  const handleDeleteDumps = async () => {
    if (selectedDumps.length === 0) return;

    try {
      const dumpIds = selectedDumps.map(dump => dump.id);
      await dataCardDumpsService.deleteDataCardDumps(dumpIds);

      enqueueSnackbar('Store data cards deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      setSelectedDumps([]);
      setDeleteDialogOpen(false);
      loadDataCardDumps(); // Reload the list
    } catch (error: any) {
      console.error('❌ [DataCardDumps] Error deleting dumps:', error);
      enqueueSnackbar(error.message || 'Error deleting store data cards', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Get status counts (filtered by selected network and plan type)
  const getStatusCount = (status: string) => {
    let filtered = dataCardDumps;
    
    // Filter by selected network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(dump => {
        const planNetwork = (dump.plan_network ?? dump.network ?? '').toLowerCase();
        return planNetwork === selectedNetwork.toLowerCase();
      });
    }
    
    // Filter by selected plan type
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(dump => {
        const planName = dump.plan_name ?? dump.name ?? '';
        const planType = getPlanTypeFromName(planName).toUpperCase();
        return planType === selectedPlanType.toUpperCase();
      });
    }
    
    // Count by status
    if (status === 'all') return filtered.length;
    if (status === 'available') {
      return filtered.filter(dump => 
        dataCardDumpsService.isDumpAvailable(dump)
      ).length;
    }
    if (status === 'sold') {
      return filtered.filter(dump => dump.buyer_username !== null && dump.buyer_username !== undefined).length;
    }
    return 0;
  };

  // Get network counts (filtered by selected plan type)
  const getNetworkCount = (network: string) => {
    let filtered = dataCardDumps;
    
    // First filter by selected plan type
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(dump => {
        const planName = dump.plan_name ?? dump.name ?? '';
        const planType = getPlanTypeFromName(planName).toUpperCase();
        return planType === selectedPlanType.toUpperCase();
      });
    }
    
    // Then count by network
    if (network === 'all') return filtered.length;
    return filtered.filter(dump => {
      const planNetwork = (dump.plan_network ?? dump.network ?? '').toLowerCase();
      return planNetwork === network.toLowerCase();
    }).length;
  };

  // Get plan type counts (filtered by selected network)
  const getPlanTypeCount = (planType: string) => {
    let filtered = dataCardDumps;
    
    // First filter by selected network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(dump => {
        const planNetwork = (dump.plan_network ?? dump.network ?? '').toLowerCase();
        return planNetwork === selectedNetwork.toLowerCase();
      });
    }
    
    // Then count by plan type
    if (planType === 'all') return filtered.length;
    return filtered.filter(dump => {
      const planName = dump.plan_name ?? dump.name ?? '';
      const extractedType = getPlanTypeFromName(planName).toUpperCase();
      return extractedType === planType.toUpperCase();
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

  // Plan type options - extract unique types from data
  const getUniquePlanTypes = () => {
    const types = new Set<string>();
    dataCardDumps.forEach(dump => {
      const planName = dump.plan_name ?? dump.name ?? '';
      const planType = getPlanTypeFromName(planName);
      if (planType) {
        types.add(planType.toUpperCase());
      }
    });
    return Array.from(types).sort();
  };

  const uniquePlanTypes = getUniquePlanTypes();
  const planTypes = [
    { value: 'all', label: 'All Types' },
    ...uniquePlanTypes.map(type => ({ value: type, label: type })),
  ];

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Store Data Card` : 'Store Data Card'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Store Data Card"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Store Data Card' },
            ]}
            action={
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => navigate(PATH_ADMIN.createStoreDataCard)}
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
          {general?.app_name ? `${general.app_name} - Store Data Card` : 'Store Data Card'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Store Data Card"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Store Data Card' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => navigate(PATH_ADMIN.createStoreDataCard)}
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

              {/* Plan Type Tabs */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs
                  value={selectedPlanType}
                  onChange={(e, value) => handlePlanTypeChange(value)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{ mb: 2 }}
                >
                  {planTypes.map((planType) => (
                    <Tab
                      key={planType.value}
                      value={planType.value}
                      label={`${planType.label} (${getPlanTypeCount(planType.value)})`}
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
                      <TableCell>{(dump.plan_name ?? dump.name) || 'N/A'}</TableCell>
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
                          label={dataCardDumpsService.getStatusLabel(dump)}
                          color={dataCardDumpsService.getStatusColor(dump)}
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
                        {dataCardDumpsService.formatDate(dump.added_date)}
                      </TableCell>
                      <TableCell>
                        {dump.bought_date ? dataCardDumpsService.formatDate(dump.bought_date) : '-'}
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
                            if (selectedPlanType !== 'all') params.set('type', selectedPlanType);
                            if (rowsPerPage !== 10) params.set('rowsPerPage', rowsPerPage.toString());
                            
                            const queryString = params.toString();
                            const editUrl = `${PATH_ADMIN.editStoreDataCard(dump.id.toString())}${queryString ? `?${queryString}` : ''}`;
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
          <DialogTitle>Delete Store Data Cards</DialogTitle>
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
