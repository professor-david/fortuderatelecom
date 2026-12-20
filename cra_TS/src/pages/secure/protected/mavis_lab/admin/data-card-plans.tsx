import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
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
import { dataCardPlansService, DataCardPlan } from '../../../../../services/admin/data-card-plans';

// ----------------------------------------------------------------------

export default function DataCardPlansPage() {
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(true);
  const [dataCardPlans, setDataCardPlans] = useState<DataCardPlan[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<DataCardPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState('all');
  const [selectedPlans, setSelectedPlans] = useState<DataCardPlan[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [densePadding, setDensePadding] = useState(false);

  // Load data card plans
  const loadDataCardPlans = useCallback(async () => {
    try {
      setLoading(true);
      const response = await dataCardPlansService.getDataCardPlans();
      console.log('📊 [DataCardPlans] Fetched plans:', response);
      setDataCardPlans(response);
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error loading plans:', error);
      enqueueSnackbar(error.message || 'Error loading data card plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadDataCardPlans();
  }, [loadDataCardPlans]);

  // Filter plans based on search and tab
  useEffect(() => {
    let filtered = dataCardPlans;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(plan =>
        plan.name.toLowerCase().includes(query) ||
        plan.network.toLowerCase().includes(query) ||
        plan.plan_type.toLowerCase().includes(query) ||
        plan.plan_id.toLowerCase().includes(query) ||
        plan.load_pin.toLowerCase().includes(query)
      );
    }

    // Filter by tab
    if (currentTab === 'active') {
      filtered = filtered.filter(plan => isOn(plan.plan_status));
    } else if (currentTab === 'deactivated') {
      filtered = filtered.filter(plan => isOff(plan.plan_status));
    }

    setFilteredPlans(filtered);
  }, [dataCardPlans, searchQuery, currentTab]);

  // Pagination
  const paginatedPlans = filteredPlans.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handlePageChange = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Search
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setPage(0);
  };

  // Tab filtering
  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
    setPage(0);
  };

  // Selection
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedPlans(paginatedPlans);
    } else {
      setSelectedPlans([]);
    }
  };

  const handleSelectPlan = (plan: DataCardPlan) => {
    const isSelected = selectedPlans.some(p => p.id === plan.id);
    if (isSelected) {
      setSelectedPlans(selectedPlans.filter(p => p.id !== plan.id));
    } else {
      setSelectedPlans([...selectedPlans, plan]);
    }
  };

  const isSelected = (plan: DataCardPlan) => selectedPlans.some(p => p.id === plan.id);

  const getPlanKey = (plan: DataCardPlan) => plan.id;

  // Delete plans
  const handleDeletePlans = async () => {
    if (selectedPlans.length === 0) return;

    try {
      const planIds = selectedPlans.map(plan => plan.plan_id);
      await dataCardPlansService.deleteDataCardPlans(planIds);
      
      enqueueSnackbar('Data card plans deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      
      setSelectedPlans([]);
      setDeleteDialogOpen(false);
      loadDataCardPlans(); // Reload the list
    } catch (error: any) {
      console.error('❌ [DataCardPlans] Error deleting plans:', error);
      enqueueSnackbar(error.message || 'Error deleting data card plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Tab options
  const tabs = [
    { value: 'all', label: 'All', count: dataCardPlans.length },
    { value: 'active', label: 'Active', count: dataCardPlans.filter(plan => isOn(plan.plan_status)).length },
    { value: 'deactivated', label: 'Deactivated', count: dataCardPlans.filter(plan => isOff(plan.plan_status)).length },
  ];

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Data Card Plans` : 'Data Card Plans'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Data Card Plans"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Data Card Plans' },
            ]}
            action={
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => navigate(PATH_ADMIN.createDataCardPlan)}
              >
                New Data Card Plan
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
          {general?.app_name ? `${general.app_name} - Data Card Plans` : 'Data Card Plans'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Data Card Plans"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Card Plans' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => navigate(PATH_ADMIN.createDataCardPlan)}
            >
              New Data Card Plan
            </Button>
          }
        />

        <Card sx={{ mt: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
              <Typography variant="h6">Data Card Plans</Typography>
              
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

            {/* Tabs */}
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
                  <TableCell>Plan Size</TableCell>
                  <TableCell>Plan Type</TableCell>
                  <TableCell>Plan Day</TableCell>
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
                      <TableCell>{plan.plan_size}</TableCell>
                      <TableCell>
                        <Chip
                          label={plan.plan_type}
                          color="secondary"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{plan.plan_day}</TableCell>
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
                          onClick={() => navigate(PATH_ADMIN.editDataCardPlan(plan.plan_id.toString()))}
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
        </Card>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Data Card Plans</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete {selectedPlans.length} selected data card plan(s)? This action cannot be undone.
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
