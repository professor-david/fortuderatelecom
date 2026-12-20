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
  Alert,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Skeleton
} from '@mui/material';

// layouts
import AdminLayout from '../../../../../layouts/admin/AdminLayout';

// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// api
import { useAuthContext } from '../../../../../auth/useAuthContext';

// icons
import Iconify from '../../../../../components/iconify';

// services
import { cablePlansService, CablePlan } from '../../../../../services/admin/cable-plans';

// ----------------------------------------------------------------------

export default function CablePlansPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Initialize state from URL params or defaults
  const [loading, setLoading] = useState(true);
  const [cablePlans, setCablePlans] = useState<CablePlan[]>([]);
  const [selectedPlans, setSelectedPlans] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
  const [selectedProvider, setSelectedProvider] = useState<string>(() => searchParams.get('provider') || 'all');
  const [currentTab, setCurrentTab] = useState(() => {
    const tab = searchParams.get('tab');
    return tab ? parseInt(tab, 10) : 0;
  });
  const [page, setPage] = useState(() => {
    const pageParam = searchParams.get('page');
    return pageParam ? parseInt(pageParam, 10) : 0;
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    const rowsParam = searchParams.get('rowsPerPage');
    return rowsParam ? parseInt(rowsParam, 10) : 10;
  });
  const [densePadding, setDensePadding] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Load cable plans
  const loadCablePlans = useCallback(async () => {
    try {
      setLoading(true);
      const response = await cablePlansService.getCablePlans();
      console.log('📊 [CablePlans] Fetched plans:', response);
      
      // Check for duplicate IDs
      const ids = response.map(plan => plan.plan_id);
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      if (duplicateIds.length > 0) {
        console.warn('⚠️ [CablePlans] Duplicate IDs found:', duplicateIds);
      }
      
      setCablePlans(response);
    } catch (error: any) {
      console.error('Error fetching cable plans:', error);
      enqueueSnackbar(error.message || 'Error fetching cable plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadCablePlans();
  }, [loadCablePlans]);

  // Function to update URL params
  const updateURLParams = useCallback((updates: {
    page?: number;
    search?: string;
    tab?: number;
    provider?: string;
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
      if (updates.tab === 0) {
        newParams.delete('tab');
      } else {
        newParams.set('tab', updates.tab.toString());
      }
    }

    if (updates.provider !== undefined) {
      if (updates.provider === 'all') {
        newParams.delete('provider');
      } else {
        newParams.set('provider', updates.provider);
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

  // Get unique providers
  const uniqueProviders = Array.from(new Set(cablePlans.map(plan => plan.cable_name))).sort();

  // Provider options
  const providers = [
    { value: 'all', label: 'All Providers' },
    ...uniqueProviders.map(provider => ({ value: provider, label: provider }))
  ];

  // Get provider counts (filtered by selected status tab)
  const getProviderCount = (provider: string) => {
    let filtered = cablePlans;
    
    // Filter by status tab
    if (currentTab === 1) {
      filtered = filtered.filter(plan => isOn(plan.plan_status));
    } else if (currentTab === 2) {
      filtered = filtered.filter(plan => isOff(plan.plan_status));
    }
    
    // Count by provider
    if (provider === 'all') return filtered.length;
    return filtered.filter(plan => plan.cable_name === provider).length;
  };

  // Status tabs data
  const statusTabs = [
    { value: 0, label: 'All', count: cablePlans.length },
    { value: 1, label: 'Active', count: cablePlans.filter(plan => isOn(plan.plan_status)).length },
    { value: 2, label: 'Deactivated', count: cablePlans.filter(plan => isOff(plan.plan_status)).length }
  ];

  // Filter and paginate plans
  const filteredPlans = cablePlans.filter(plan => {
    // Filter by provider
    const matchesProvider = selectedProvider === 'all' || plan.cable_name === selectedProvider;

    // Filter by search
    const matchesSearch = plan.plan_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.cable_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.plan_id.toString().includes(searchTerm.toLowerCase());
    
    // Filter by tab based on plan status
    let matchesTab = false;
    if (currentTab === 0) {
      // All plans
      matchesTab = true;
    } else if (currentTab === 1) {
      // Active plans (plan_status = "1")
      matchesTab = isOn(plan.plan_status);
    } else if (currentTab === 2) {
      // Deactivated plans (plan_status = "0")
      matchesTab = isOff(plan.plan_status);
    }
    
    return matchesProvider && matchesSearch && matchesTab;
  });

  // Pagination (zero-indexed for MUI)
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
    setSearchTerm(value);
    setPage(0);
    updateURLParams({ search: value, page: 0 });
  };

  // Tab filtering
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
    setPage(0);
    setSelectedPlans([]); // Clear selection when changing tabs
    updateURLParams({ tab: newValue, page: 0 });
  };

  // Provider filtering
  const handleProviderChange = (provider: string) => {
    setSelectedProvider(provider);
    setPage(0);
    updateURLParams({ provider, page: 0 });
  };

  // Create unique key for each plan
  const getPlanKey = (plan: CablePlan) => `${plan.plan_id}`;

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      // Select only the plans on the current page
      const currentPageKeys = paginatedPlans.map(plan => getPlanKey(plan));
      const newSelected = Array.from(new Set([...selectedPlans, ...currentPageKeys]));
      setSelectedPlans(newSelected);
    } else {
      // Deselect only the plans on the current page
      const currentPageKeys = paginatedPlans.map(plan => getPlanKey(plan));
      const newSelected = selectedPlans.filter(key => !currentPageKeys.includes(key));
      setSelectedPlans(newSelected);
    }
  };

  const handleSelectPlan = (plan: CablePlan) => {
    const planKey = getPlanKey(plan);
    console.log('🔍 [CablePlans] Selecting plan:', planKey);
    console.log('🔍 [CablePlans] Current selected plans:', selectedPlans);
    
    const selectedIndex = selectedPlans.indexOf(planKey);
    
    if (selectedIndex === -1) {
      // Add to selection
      const newSelection = [...selectedPlans, planKey];
      console.log('✅ [CablePlans] Adding to selection. New selection:', newSelection);
      setSelectedPlans(newSelection);
    } else {
      // Remove from selection
      const newSelection = selectedPlans.filter(key => key !== planKey);
      console.log('❌ [CablePlans] Removing from selection. New selection:', newSelection);
      setSelectedPlans(newSelection);
    }
  };

  const isSelected = (plan: CablePlan) => selectedPlans.indexOf(getPlanKey(plan)) !== -1;

  const handleDeleteSelected = async () => {
    if (selectedPlans.length === 0) {
      enqueueSnackbar('Please select plans to delete', {
        variant: 'warning',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setDeleting(true);
      
      // Get plan_ids of selected plans
      const selectedPlanIds = cablePlans
        .filter(plan => selectedPlans.includes(getPlanKey(plan)))
        .map(plan => plan.plan_id.toString());

      await cablePlansService.deleteCablePlans(selectedPlanIds);
      
      enqueueSnackbar(`Successfully deleted ${selectedPlans.length} plan(s)`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Refresh the cable plans list
      await loadCablePlans();
      setSelectedPlans([]);
      setDeleteDialogOpen(false);
      
    } catch (error: any) {
      console.error('Error deleting plans:', error);
      enqueueSnackbar(error.message || 'Error deleting plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenDeleteDialog = () => {
    if (selectedPlans.length === 0) {
      enqueueSnackbar('Please select plans to delete', {
        variant: 'warning',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Cable Plans` : 'Cable Plans'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="Cable Plans"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            
            { name: 'List' },
          ]}
          action={
            <Button
              variant="contained"
              onClick={() => window.location.href = PATH_ADMIN.createCablePlan}
              startIcon={<Iconify icon="eva:plus-fill" />}
              sx={{ 
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              }}
            >
              New Cable Plan
            </Button>
          }
        />

        <Card sx={{ mt: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
              <TextField
                placeholder="Search plans..."
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  width: { xs: '100%', sm: '300px' },
                }}
              />
            </Stack>

            {/* Provider Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
              <Tabs
                value={selectedProvider}
                onChange={(e, value) => handleProviderChange(value)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{ mb: 2 }}
              >
                {providers.map((provider) => (
                  <Tab
                    key={provider.value}
                    value={provider.value}
                    label={`${provider.label} (${getProviderCount(provider.value)})`}
                  />
                ))}
              </Tabs>
            </Box>

            {/* Status Tabs */}
            <Tabs value={currentTab} onChange={handleTabChange} sx={{ mb: 3 }}>
              {statusTabs.map((tab) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  label={loading ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <span>{tab.label}</span>
                      <CircularProgress size={12} />
                    </Stack>
                  ) : `${tab.label} (${tab.count})`}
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
                  onClick={() => {
                    console.log('🗑️ [CablePlans] Delete button clicked. Selected plans:', selectedPlans);
                    handleOpenDeleteDialog();
                  }}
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
                      indeterminate={
                        paginatedPlans.some(plan => selectedPlans.includes(getPlanKey(plan))) &&
                        !paginatedPlans.every(plan => selectedPlans.includes(getPlanKey(plan)))
                      }
                      checked={
                        paginatedPlans.length > 0 && 
                        paginatedPlans.every(plan => selectedPlans.includes(getPlanKey(plan)))
                      }
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Provider</TableCell>
                  <TableCell>Plan Name</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                  <TableCell>Added By</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  // Loading skeletons
                  Array.from(new Array(rowsPerPage)).map((_, index) => (
                    <TableRow key={`skeleton-${index}`}>
                      <TableCell padding="checkbox">
                        <Skeleton variant="rectangular" width={18} height={18} />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: 1 }} />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant="text" width="80%" />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant="text" width={60} />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: 1 }} />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant="rectangular" width={70} height={32} sx={{ borderRadius: 1 }} />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant="text" width={80} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedPlans.length === 0 ? (
                  // No results
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 10 }}>
                      <Typography variant="h6" color="text.secondary">
                        {searchTerm ? 'No plans found matching your search' : 'No cable plans available'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {searchTerm ? 'Try adjusting your search terms' : 'Create a new plan to get started'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  // Actual data
                  paginatedPlans.map((plan, index) => {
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
                          <Checkbox
                            checked={isItemSelected}
                            onChange={() => handleSelectPlan(plan)}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={plan.cable_name}
                            color="primary"
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{plan.plan_name}</TableCell>
                        <TableCell>₦{plan.plan_price}</TableCell>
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
                              // Preserve current page state in URL when navigating to edit
                              const currentParams = searchParams.toString();
                              const returnUrl = currentParams ? `${location.pathname}?${currentParams}` : location.pathname;
                              const encodedReturnUrl = encodeURIComponent(returnUrl);
                              console.log('🔗 [CablePlans] Navigating to edit with returnTo:', returnUrl);
                              console.log('🔗 [CablePlans] Encoded returnTo:', encodedReturnUrl);
                              navigate(
                                `${PATH_ADMIN.editCablePlan(plan.plan_id.toString())}${currentParams ? `?returnTo=${encodedReturnUrl}` : ''}`
                              );
                            }}
                          >
                            Edit
                          </Button>
                        </TableCell>
                        <TableCell>{plan.username || plan.added_by || 'Admin'}</TableCell>
                      </TableRow>
                    );
                  })
                )}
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
              rowsPerPageOptions={[5, 10, 25, 50]}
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
        <Dialog
          open={deleteDialogOpen}
          onClose={handleCloseDeleteDialog}
          aria-labelledby="delete-dialog-title"
          aria-describedby="delete-dialog-description"
        >
          <DialogTitle id="delete-dialog-title">
            Delete Cable Plans
          </DialogTitle>
          <DialogContent>
            <DialogContentText id="delete-dialog-description">
              Are you sure you want to delete {selectedPlans.length} selected cable plan(s)? 
              This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteDialog} disabled={deleting}>
              Cancel
            </Button>
            <Button 
              onClick={handleDeleteSelected} 
              color="error" 
              variant="contained"
              disabled={deleting}
              startIcon={deleting ? <Iconify icon="eos-icons:loading" /> : <Iconify icon="eva:trash-2-fill" />}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
