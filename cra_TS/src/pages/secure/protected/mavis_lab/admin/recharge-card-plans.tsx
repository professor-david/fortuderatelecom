import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
import { isOn, isOff } from '../../../../../constants/statusFlags';

// @mui
import { 
  Container, 
  Typography, 
  Stack, 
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
  Switch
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
import { rechargeCardPlansService, RechargeCardPlan } from '../../../../../services/admin/recharge-card-plans';

// ----------------------------------------------------------------------

export default function RechargeCardPlansPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Initialize state from URL params or defaults
  const [loading, setLoading] = useState(true);
  const [rechargeCardPlans, setRechargeCardPlans] = useState<RechargeCardPlan[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<RechargeCardPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [currentTab, setCurrentTab] = useState(() => searchParams.get('tab') || 'all');
  const [selectedNetwork, setSelectedNetwork] = useState<string>(() => searchParams.get('network') || 'all');
  const [selectedPlans, setSelectedPlans] = useState<RechargeCardPlan[]>([]);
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

  // Load recharge card plans
  const loadRechargeCardPlans = useCallback(async () => {
    try {
      setLoading(true);
      const response = await rechargeCardPlansService.getRechargeCardPlans();
      console.log('📊 [RechargeCardPlans] Fetched plans:', response);
      setRechargeCardPlans(response);
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error loading plans:', error);
      enqueueSnackbar(error.message || 'Error loading recharge card plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadRechargeCardPlans();
  }, [loadRechargeCardPlans]);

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

  // Filter plans based on search, tab, and network
  useEffect(() => {
    let filtered = rechargeCardPlans;

    // Filter by network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(plan =>
        plan.network.toLowerCase() === selectedNetwork.toLowerCase()
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(plan =>
        plan.name.toLowerCase().includes(query) ||
        plan.network.toLowerCase().includes(query) ||
        plan.plan_id.toLowerCase().includes(query) ||
        plan.load_pin.toLowerCase().includes(query)
      );
    }

    // Filter by tab - handle both string and number for plan_status
    if (currentTab === 'active') {
      filtered = filtered.filter(plan => {
        const status = plan.plan_status;
        return isOn(status);
      });
    } else if (currentTab === 'deactivated') {
      filtered = filtered.filter(plan => {
        const status = plan.plan_status;
        return isOff(status);
      });
    }

    setFilteredPlans(filtered);
  }, [rechargeCardPlans, searchQuery, currentTab, selectedNetwork]);

  // Pagination
  const paginatedPlans = filteredPlans.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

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

  // Tab filtering (status)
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
      setSelectedPlans(paginatedPlans);
    } else {
      setSelectedPlans([]);
    }
  };

  const handleSelectPlan = (plan: RechargeCardPlan) => {
    const isSelected = selectedPlans.some(p => p.id === plan.id);
    if (isSelected) {
      setSelectedPlans(selectedPlans.filter(p => p.id !== plan.id));
    } else {
      setSelectedPlans([...selectedPlans, plan]);
    }
  };

  const isSelected = (plan: RechargeCardPlan) => selectedPlans.some(p => p.id === plan.id);

  const getPlanKey = (plan: RechargeCardPlan) => plan.id;

  // Delete plans
  const handleDeletePlans = async () => {
    if (selectedPlans.length === 0) return;

    try {
      const planIds = selectedPlans.map(plan => plan.plan_id);
      await rechargeCardPlansService.deleteRechargeCardPlans(planIds);
      
      enqueueSnackbar('Recharge card plans deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      
      setSelectedPlans([]);
      setDeleteDialogOpen(false);
      loadRechargeCardPlans(); // Reload the list
    } catch (error: any) {
      console.error('❌ [RechargeCardPlans] Error deleting plans:', error);
      enqueueSnackbar(error.message || 'Error deleting recharge card plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Get status counts (filtered by selected network)
  const getStatusCount = (status: string) => {
    let filtered = rechargeCardPlans;
    
    // Filter by selected network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(plan =>
        plan.network.toLowerCase() === selectedNetwork.toLowerCase()
      );
    }
    
    // Count by status - handle both string and number for plan_status
    if (status === 'all') return filtered.length;
    if (status === 'active') {
      return filtered.filter(plan => {
        const planStatus = plan.plan_status;
        return isOn(planStatus);
      }).length;
    }
    if (status === 'deactivated') {
      return filtered.filter(plan => {
        const planStatus = plan.plan_status;
        return isOff(planStatus);
      }).length;
    }
    return 0;
  };

  // Get network counts
  const getNetworkCount = (network: string) => {
    const filtered = rechargeCardPlans;
    
    // Count by network
    if (network === 'all') return filtered.length;
    return filtered.filter(plan => plan.network.toLowerCase() === network.toLowerCase()).length;
  };

  // Tab options (status)
  const tabs = [
    { value: 'all', label: 'All', count: getStatusCount('all') },
    { value: 'active', label: 'Active', count: getStatusCount('active') },
    { value: 'deactivated', label: 'Deactivated', count: getStatusCount('deactivated') },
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
            {general?.app_name ? `${general.app_name} - Recharge Card Plans` : 'Recharge Card Plans'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Recharge Card Plans"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Recharge Card Plans' },
            ]}
            action={
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => navigate(PATH_ADMIN.createRechargeCardPlan)}
              >
                New Recharge Card Plan
              </Button>
            }
          />

          <Box sx={{ mt: 3 }}>
            <Stack spacing={3}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="rectangular" height={400} />
            </Stack>
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Recharge Card Plans` : 'Recharge Card Plans'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Recharge Card Plans"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Recharge Card Plans' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => navigate(PATH_ADMIN.createRechargeCardPlan)}
            >
              New Recharge Card Plan
            </Button>
          }
        />

        <Box sx={{ mt: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ pb: 0 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
              <TextField
                placeholder="Search plans..."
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
                  width: { xs: '200px', sm: '180px', md: '160px' },
                  flexGrow: 0,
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
            <Tabs value={currentTab} onChange={handleTabChange} sx={{ mb: 3 }}>
              {tabs.map((tab) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  label={`${tab.label} (${tab.count})`}
                />
              ))}
            </Tabs>

            {/* Bulk Actions */}
            {selectedPlans.length > 0 && (
              <Alert severity="info" sx={{ mb: 2 }}>
                {selectedPlans.length} plan(s) selected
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
          </Box>

          {/* Table */}
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size={densePadding ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selectedPlans.length > 0 && selectedPlans.length < paginatedPlans.length}
                      checked={paginatedPlans.length > 0 && selectedPlans.length === paginatedPlans.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Network</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Load PIN</TableCell>
                  <TableCell>Smart Price</TableCell>
                  <TableCell>AWUF Price</TableCell>
                  <TableCell>Agent Price</TableCell>
                  <TableCell>Special Price</TableCell>
                  <TableCell>API Price</TableCell>
                  <TableCell>Plan ID</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedPlans.map((plan, index) => {
                  const isItemSelected = isSelected(plan);
                  return (
                    <TableRow 
                      hover 
                      key={getPlanKey(plan)} 
                      selected={isItemSelected}
                      sx={{
                        backgroundColor: index % 2 === 0 ? 'background.paper' : 'background.neutral',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox checked={isItemSelected} onChange={() => handleSelectPlan(plan)} />
                      </TableCell>
                      <TableCell>
                        <Chip label={plan.network} color="primary" size="small" />
                      </TableCell>
                      <TableCell>{plan.name}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {plan.load_pin}
                        </Typography>
                      </TableCell>
                      <TableCell>₦{plan.smart}</TableCell>
                      <TableCell>₦{plan.awuf}</TableCell>
                      <TableCell>₦{plan.agent}</TableCell>
                      <TableCell>₦{plan.special}</TableCell>
                      <TableCell>₦{plan.api}</TableCell>
                      <TableCell>{plan.plan_id}</TableCell>
                      <TableCell>
                        <Chip
                          label={
                            isOn(plan.plan_status)
                              ? 'Active'
                              : 'Deactivated'
                          }
                          color={
                            isOn(plan.plan_status)
                              ? 'success'
                              : 'error'
                          }
                          size="small"
                        />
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
                            const editUrl = `${PATH_ADMIN.editRechargeCardPlan(plan.plan_id.toString())}${queryString ? `?${queryString}` : ''}`;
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
            count={filteredPlans.length}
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
        </Box>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Recharge Card Plans</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete {selectedPlans.length} selected recharge card plan(s)? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDeletePlans} color="error" variant="contained">
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
