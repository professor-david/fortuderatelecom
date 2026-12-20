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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  Chip,
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Checkbox,
  Tooltip,
  Tabs,
  Tab,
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
import { billPlansService, BillPlan } from '../../../../../services/admin/bill-plans';

// ----------------------------------------------------------------------

export default function BillPlansPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  // Initialize state from URL params or defaults
  const [loading, setLoading] = useState(true);
  const [billPlans, setBillPlans] = useState<BillPlan[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<BillPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [currentTab, setCurrentTab] = useState(() => searchParams.get('tab') || 'active');
  const [selectedPlans, setSelectedPlans] = useState<BillPlan[]>([]);
  const [page, setPage] = useState(() => {
    const pageParam = searchParams.get('page');
    return pageParam ? parseInt(pageParam, 10) : 0;
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    const rowsParam = searchParams.get('rowsPerPage');
    return rowsParam ? parseInt(rowsParam, 10) : 10;
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Load bill plans
  const loadBillPlans = useCallback(async () => {
    try {
      setLoading(true);
      const plans = await billPlansService.getBillPlans();
      setBillPlans(plans);
      console.log('✅ [BillPlans] Loaded plans:', plans.length);
    } catch (error: any) {
      console.error('❌ [BillPlans] Error loading plans:', error);
      enqueueSnackbar(error.message || 'Error loading bill plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadBillPlans();
  }, [loadBillPlans]);

  // Function to update URL params
  const updateURLParams = useCallback((updates: {
    page?: number;
    search?: string;
    tab?: string;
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
      if (updates.tab === 'active') {
        newParams.delete('tab');
      } else {
        newParams.set('tab', updates.tab);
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

  // Status tabs data (only Active and Inactive)
  const tabs = [
    { value: 'active', label: 'Active', count: billPlans.filter(plan => isOn(plan.plan_status)).length },
    { value: 'deactivated', label: 'Inactive', count: billPlans.filter(plan => isOff(plan.plan_status)).length }
  ];

  // Filter plans based on search and tab
  useEffect(() => {
    let filtered = billPlans;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(plan =>
        plan.disco_name.toLowerCase().includes(query) ||
        plan.plan_id.toString().includes(query)
      );
    }

    // Filter by tab (always filter - no 'all' option)
    if (currentTab === 'active') {
      filtered = filtered.filter(plan => isOn(plan.plan_status));
    } else {
      // deactivated/inactive
      filtered = filtered.filter(plan => isOff(plan.plan_status));
    }

    setFilteredPlans(filtered);
  }, [billPlans, searchQuery, currentTab]);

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

  // Tab filtering
  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
    setPage(0);
    setSelectedPlans([]); // Clear selection when changing tabs
    updateURLParams({ tab: newValue, page: 0 });
  };

  // Selection
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedPlans(paginatedPlans);
    } else {
      setSelectedPlans([]);
    }
  };

  const handleSelectPlan = (plan: BillPlan) => {
    const isSelected = selectedPlans.some(p => p.plan_id === plan.plan_id);
    if (isSelected) {
      setSelectedPlans(selectedPlans.filter(p => p.plan_id !== plan.plan_id));
    } else {
      setSelectedPlans([...selectedPlans, plan]);
    }
  };

  const isSelected = (plan: BillPlan) => selectedPlans.some(p => p.plan_id === plan.plan_id);

  const getPlanKey = (plan: BillPlan) => plan.plan_id;

  // Delete plans
  const handleDeletePlans = async () => {
    if (selectedPlans.length === 0) return;

    try {
      const planIds = selectedPlans.map(plan => plan.plan_id.toString());
      await billPlansService.deleteBillPlans(planIds);
      
      enqueueSnackbar('Bill plans deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      
      setSelectedPlans([]);
      setDeleteDialogOpen(false);
      loadBillPlans(); // Reload the list
    } catch (error: any) {
      console.error('❌ [BillPlans] Error deleting plans:', error);
      enqueueSnackbar(error.message || 'Error deleting bill plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Bill Plans` : 'Bill Plans'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Bill Plans"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Bill Plans' },
            ]}
            action={
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => navigate(PATH_ADMIN.createBillPlan)}
              >
                New Bill Plan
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
          {general?.app_name ? `${general.app_name} - Bill Plans` : 'Bill Plans'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Bill Plans"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Bill Plans' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => navigate(PATH_ADMIN.createBillPlan)}
            >
              New Bill Plan
            </Button>
          }
        />

        <Card sx={{ mt: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
              <Typography variant="h6">Electricity/Disco Plans</Typography>
              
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
                  width: { xs: '100%', sm: '300px' },
                }}
              />
            </Stack>

            {/* Status Tabs */}
            <Tabs value={currentTab} onChange={handleTabChange} sx={{ mb: 3 }}>
              {tabs.map((tab) => (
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
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selectedPlans.length > 0 && selectedPlans.length < paginatedPlans.length}
                      checked={paginatedPlans.length > 0 && selectedPlans.length === paginatedPlans.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Provider</TableCell>
                  <TableCell>Plan ID</TableCell>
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
                    <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
                      <Typography variant="h6" color="text.secondary">
                        {searchQuery ? 'No plans found matching your search' : 'No bill plans available'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {searchQuery ? 'Try adjusting your search terms' : 'Create a new plan to get started'}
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
                          <Checkbox checked={isItemSelected} onChange={() => handleSelectPlan(plan)} />
                        </TableCell>
                        <TableCell>
                          <Chip label={plan.disco_name} color="primary" size="small" />
                        </TableCell>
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
                              // Preserve current page state in URL when navigating to edit
                              const currentParams = searchParams.toString();
                              const returnUrl = currentParams ? `${location.pathname}?${currentParams}` : location.pathname;
                              const encodedReturnUrl = encodeURIComponent(returnUrl);
                              console.log('🔗 [BillPlans] Navigating to edit with returnTo:', returnUrl);
                              navigate(
                                `${PATH_ADMIN.editBillPlan(plan.plan_id.toString())}${currentParams ? `?returnTo=${encodedReturnUrl}` : ''}`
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
        </Card>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          title="Delete Bill Plans"
          content={
            <Box>
              <Typography variant="body1" sx={{ mb: 2 }}>
                You are about to delete {selectedPlans.length} selected bill plan(s). This action cannot be undone.
              </Typography>
              {selectedPlans.length > 0 && (
                <>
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
                            {index + 1}. {plan.disco_name} - Plan ID: {plan.plan_id}
                          </Typography>
                          <Stack direction="row" spacing={2} sx={{ mt: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              Status: {isOn(plan.plan_status) ? 'Active' : 'Inactive'}
                            </Typography>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                </>
              )}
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
