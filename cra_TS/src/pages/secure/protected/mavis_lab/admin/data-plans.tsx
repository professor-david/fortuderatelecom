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
  Switch,
  Alert,
  CircularProgress,
  Skeleton
} from '@mui/material';

// layouts
import AdminLayout from '../../../../../layouts/admin/AdminLayout';

// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import ConfirmDialog from '../../../../../components/confirm-dialog';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// api
import { useAuthContext } from '../../../../../auth/useAuthContext';

// services
import { dataPlansService, DataPlan } from '../../../../../services/admin/data-plans';

// ----------------------------------------------------------------------

export default function DataPlansPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Initialize state from URL params or defaults
  const [loading, setLoading] = useState(true);
  const [dataPlans, setDataPlans] = useState<DataPlan[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<DataPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [currentTab, setCurrentTab] = useState(() => searchParams.get('tab') || 'all');
  const [selectedNetwork, setSelectedNetwork] = useState<string>(() => searchParams.get('network') || 'all');
  const [selectedPlanType, setSelectedPlanType] = useState<string>(() => searchParams.get('planType') || 'all');
  const [selectedPlans, setSelectedPlans] = useState<DataPlan[]>([]);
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

  // Load data plans
  const loadDataPlans = useCallback(async () => {
    try {
      setLoading(true);
      const response = await dataPlansService.getDataPlans();
      console.log('📊 [DataPlans] Fetched plans:', response);
      setDataPlans(response);
    } catch (error: any) {
      console.error('❌ [DataPlans] Error loading plans:', error);
      enqueueSnackbar(error.message || 'Error loading data plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadDataPlans();
  }, [loadDataPlans]);

  // Function to update URL params
  const updateURLParams = useCallback((updates: {
    page?: number;
    search?: string;
    tab?: string;
    network?: string;
    planType?: string;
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
    
    if (updates.planType !== undefined) {
      if (updates.planType === 'all') {
        newParams.delete('planType');
      } else {
        newParams.set('planType', updates.planType);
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

  // Filter plans based on search, tab, network, and plan type
  useEffect(() => {
    let filtered = dataPlans;

    // Filter by network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(plan =>
        plan.network.toLowerCase() === selectedNetwork.toLowerCase()
      );
    }

    // Filter by plan type
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(plan =>
        plan.plan_type.toUpperCase() === selectedPlanType.toUpperCase()
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(plan =>
        plan.plan_name.toLowerCase().includes(query) ||
        plan.network.toLowerCase().includes(query) ||
        plan.plan_type.toLowerCase().includes(query) ||
        plan.plan_id.toLowerCase().includes(query)
      );
    }

    // Filter by tab (status)
    if (currentTab === 'active') {
      filtered = filtered.filter(plan => isOn(plan.plan_status));
    } else if (currentTab === 'deactivated') {
      filtered = filtered.filter(plan => isOff(plan.plan_status));
    }

    setFilteredPlans(filtered);
  }, [dataPlans, searchQuery, currentTab, selectedNetwork, selectedPlanType]);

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

  // Plan type filtering
  const handlePlanTypeChange = (planType: string) => {
    setSelectedPlanType(planType);
    setPage(0);
    updateURLParams({ planType, page: 0 });
  };

  // Selection
  const getPlanIdentifier = (plan: DataPlan) =>
    plan.plan_id || plan.id?.toString() || `${plan.network}-${plan.plan_type}-${plan.plan_name}`;

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const currentIds = new Set(selectedPlans.map(plan => getPlanIdentifier(plan)));
      const mergedPlans = [...selectedPlans];

      paginatedPlans.forEach(plan => {
        const planId = getPlanIdentifier(plan);
        if (!currentIds.has(planId)) {
          currentIds.add(planId);
          mergedPlans.push(plan);
        }
      });

      setSelectedPlans(mergedPlans);
    } else {
      const paginatedIds = new Set(paginatedPlans.map(plan => getPlanIdentifier(plan)));
      setSelectedPlans(selectedPlans.filter(plan => !paginatedIds.has(getPlanIdentifier(plan))));
    }
  };

  const handleSelectPlan = (plan: DataPlan) => {
    const planId = getPlanIdentifier(plan);
    const isPlanSelected = selectedPlans.some(p => getPlanIdentifier(p) === planId);

    if (isPlanSelected) {
      setSelectedPlans(selectedPlans.filter(p => getPlanIdentifier(p) !== planId));
    } else {
      setSelectedPlans([...selectedPlans, plan]);
    }
  };

  const isSelected = (plan: DataPlan) =>
    selectedPlans.some(p => getPlanIdentifier(p) === getPlanIdentifier(plan));

  const getPlanKey = (plan: DataPlan) => getPlanIdentifier(plan);

  const paginatedSelectedCount = paginatedPlans.filter(plan => isSelected(plan)).length;

  // Delete plans
  const handleDeletePlans = async () => {
    if (selectedPlans.length === 0) return;

    try {
      const planIds = selectedPlans.map(plan => plan.plan_id);
      await dataPlansService.deleteDataPlans(planIds);

      enqueueSnackbar(
        'Data plans deleted. Linked API routing and backup rules were removed too.',
        {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      }
      );

      setSelectedPlans([]);
      setDeleteDialogOpen(false);
      loadDataPlans(); // Reload the list
    } catch (error: any) {
      console.error('❌ [DataPlans] Error deleting plans:', error);
      enqueueSnackbar(error.message || 'Error deleting data plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Get status counts (filtered by selected network and plan type)
  const getStatusCount = (status: string) => {
    let filtered = dataPlans;
    
    // Filter by selected network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(plan =>
        plan.network.toUpperCase() === selectedNetwork.toUpperCase()
      );
    }
    
    // Filter by selected plan type
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(plan =>
        plan.plan_type.toUpperCase() === selectedPlanType.toUpperCase()
      );
    }
    
    // Count by status
    if (status === 'all') return filtered.length;
    if (status === 'active') return filtered.filter(plan => isOn(plan.plan_status)).length;
    if (status === 'deactivated') return filtered.filter(plan => isOff(plan.plan_status)).length;
    return 0;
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

  // Plan type options
  const planTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'SME', label: 'SME' },
    { value: 'COOPERATE GIFTING', label: 'CG' },
    { value: 'GIFTING', label: 'Gifting' },
  ];

  // Get network counts (filtered by selected plan type)
  const getNetworkCount = (network: string) => {
    let filtered = dataPlans;
    
    // First filter by selected plan type
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(plan =>
        plan.plan_type.toUpperCase() === selectedPlanType.toUpperCase()
      );
    }
    
    // Then count by network
    if (network === 'all') return filtered.length;
    return filtered.filter(plan => plan.network.toUpperCase() === network.toUpperCase()).length;
  };

  // Get plan type counts (filtered by selected network)
  const getPlanTypeCount = (planType: string) => {
    let filtered = dataPlans;
    
    // First filter by selected network
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(plan =>
        plan.network.toUpperCase() === selectedNetwork.toUpperCase()
      );
    }
    
    // Then count by plan type
    if (planType === 'all') return filtered.length;
    return filtered.filter(plan => plan.plan_type.toUpperCase() === planType.toUpperCase()).length;
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Data Plans` : 'Data Plans'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Data Plans"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Data Plans' },
            ]}
            action={
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => navigate(PATH_ADMIN.createDataPlan)}
              >
                Add Plan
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
          {general?.app_name ? `${general.app_name} - Data Plans` : 'Data Plans'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Data Plans"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'List' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => navigate(PATH_ADMIN.createDataPlan)}
            >
              Add Plan
            </Button>
          }
        />

        <Card sx={{ mt: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ p: 3, pb: 0 }}>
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
                      indeterminate={paginatedSelectedCount > 0 && paginatedSelectedCount < paginatedPlans.length}
                      checked={paginatedPlans.length > 0 && paginatedSelectedCount === paginatedPlans.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Network</TableCell>
                  <TableCell>Plan Name</TableCell>
                  <TableCell>Plan Size</TableCell>
                  <TableCell>Plan Type</TableCell>
                  <TableCell>Smart Price</TableCell>
                  <TableCell>AWUF Price</TableCell>
                  <TableCell>Agent Price</TableCell>
                  <TableCell>Special Price</TableCell>
                  <TableCell>API Price</TableCell>
                  <TableCell>Plan ID</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                  <TableCell>Added By</TableCell>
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
                      <TableCell>{plan.plan_name}</TableCell>
                      <TableCell>{plan.plan_size}</TableCell>
                      <TableCell>
                        <Chip
                          label={plan.plan_type}
                          color="secondary"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>₦{plan.smart}</TableCell>
                      <TableCell>₦{plan.awuf}</TableCell>
                      <TableCell>₦{plan.agent}</TableCell>
                      <TableCell>₦{plan.special}</TableCell>
                      <TableCell>₦{plan.api}</TableCell>
                      <TableCell>{plan.plan_id}</TableCell>
                      <TableCell>
                        <Chip
                          label={isOn(plan.plan_status) ? 'Active' : 'Deactivated'}
                          color={isOn(plan.plan_status) ? 'success' : 'error'}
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
                            if (selectedPlanType !== 'all') params.set('planType', selectedPlanType);
                            if (rowsPerPage !== 10) params.set('rowsPerPage', rowsPerPage.toString());
                            
                            const queryString = params.toString();
                            const editUrl = `${PATH_ADMIN.editDataPlan(plan.plan_id.toString())}${queryString ? `?${queryString}` : ''}`;
                            navigate(editUrl);
                          }}
                        >
                          Edit
                        </Button>
                      </TableCell>
                      <TableCell>{plan.username || plan.added_by || 'Admin'}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Table Options and Pagination */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2 }}>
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
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredPlans.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
            />
          </Stack>
        </Card>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          title="Delete Data Plans"
          content={
            <Box>
              <Typography variant="body1" sx={{ mb: 2 }}>
                You are about to delete {selectedPlans.length} selected data plan(s). This action cannot be
                undone. Any <strong>API routing</strong> and <strong>backup API</strong> rules linked to these
                plans will be removed automatically.
              </Typography>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                Plans to be deleted:
              </Typography>
              <Box sx={{ maxHeight: '300px', overflowY: 'auto' }}>
                <Stack spacing={1}>
                  {selectedPlans.map((plan, index) => (
                    <Box
                      key={getPlanKey(plan)}
                      sx={{
                        p: 1.5,
                        bgcolor: 'background.neutral',
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                        {index + 1}. {plan.plan_name} {plan.plan_size}
                      </Typography>
                      <Stack direction="row" spacing={2} sx={{ mt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          <strong>Network:</strong> {plan.network}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          <strong>Type:</strong> {plan.plan_type}
                        </Typography>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              </Box>
            </Box>
          }
          action={
            <Button onClick={handleDeletePlans} color="error" variant="contained">
              Delete
            </Button>
          }
        />
      </Container>
    </>
  );
}
