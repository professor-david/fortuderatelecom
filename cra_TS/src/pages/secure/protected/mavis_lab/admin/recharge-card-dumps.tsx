import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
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
  MenuItem,
  Grid,
  FormControl,
  InputLabel,
  Select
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
import { rechargeCardDumpsService, RechargeCardDump, AddRechargeCardDumpRequest } from '../../../../../services/admin/recharge-card-dumps';
import { rechargeCardPlansService } from '../../../../../services/admin/recharge-card-plans';
import { isOn } from '../../../../../constants/statusFlags';

// ----------------------------------------------------------------------

export default function RechargeCardDumpsPage() {
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(true);
  const [rechargeCardDumps, setRechargeCardDumps] = useState<RechargeCardDump[]>([]);
  const [filteredDumps, setFilteredDumps] = useState<RechargeCardDump[]>([]);
  const [rechargeCardPlans, setRechargeCardPlans] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState('all');
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [selectedDumps, setSelectedDumps] = useState<RechargeCardDump[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [densePadding, setDensePadding] = useState(false);

  // Add dump form state
  const [addFormData, setAddFormData] = useState<AddRechargeCardDumpRequest>({
    network: '',
    pin: '',
    recharge_card_id: '',
    serial: '',
    plan_status: true,
    generate_serial: true
  });
  const [addLoading, setAddLoading] = useState(false);

  // Load data
  const loadRechargeCardDumps = useCallback(async () => {
    try {
      setLoading(true);
      const response = await rechargeCardDumpsService.getRechargeCardDumps();
      console.log('📊 [RechargeCardDumps] Fetched dumps:', response);
      setRechargeCardDumps(response.data);
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error loading dumps:', error);
      enqueueSnackbar(error.message || 'Error loading recharge card dumps', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  const loadRechargeCardPlans = useCallback(async () => {
    try {
      const response = await rechargeCardPlansService.getRechargeCardPlans();
      setRechargeCardPlans(response);
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error loading plans:', error);
    }
  }, []);

  useEffect(() => {
    loadRechargeCardDumps();
    loadRechargeCardPlans();
  }, [loadRechargeCardDumps, loadRechargeCardPlans]);

  // Filter dumps based on search, tab, network, and plan
  useEffect(() => {
    let filtered = rechargeCardDumps;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(dump =>
        dump.pin.toLowerCase().includes(query) ||
        dump.serial.toLowerCase().includes(query) ||
        (dump.plan_network && dump.plan_network.toLowerCase().includes(query)) ||
        (dump.plan_name && dump.plan_name.toLowerCase().includes(query)) ||
        (dump.buyer_username && dump.buyer_username.toLowerCase().includes(query))
      );
    }

    // Filter by network
    if (selectedNetwork) {
      filtered = filtered.filter(dump => dump.plan_network === selectedNetwork);
    }

    // Filter by plan
    if (selectedPlan) {
      filtered = filtered.filter(dump => dump.recharge_card_id === selectedPlan);
    }

    // Filter by tab
    if (currentTab === 'available') {
      filtered = filtered.filter(dump => isOn(dump.plan_status) && !dump.buyer_username);
    } else if (currentTab === 'sold') {
      filtered = filtered.filter(dump => dump.buyer_username !== null);
    }

    setFilteredDumps(filtered);
  }, [rechargeCardDumps, searchQuery, currentTab, selectedNetwork, selectedPlan]);

  // Pagination
  const paginatedDumps = filteredDumps.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handlePageChange = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Search and filters
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setPage(0);
  };

  const handleNetworkChange = (event: any) => {
    setSelectedNetwork(event.target.value);
    setPage(0);
  };

  const handlePlanChange = (event: any) => {
    setSelectedPlan(event.target.value);
    setPage(0);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
    setPage(0);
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

      enqueueSnackbar('Recharge card dumps deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      setSelectedDumps([]);
      setDeleteDialogOpen(false);
      loadRechargeCardDumps(); // Reload the list
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error deleting dumps:', error);
      enqueueSnackbar(error.message || 'Error deleting recharge card dumps', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Add dumps
  const handleAddDumps = async () => {
    if (!addFormData.network || !addFormData.pin || !addFormData.recharge_card_id) {
      enqueueSnackbar('Please fill in all required fields', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setAddLoading(true);
      console.log('📝 [RechargeCardDumps] Adding dumps:', addFormData);

      await rechargeCardDumpsService.addRechargeCardDump(addFormData);

      enqueueSnackbar('Recharge card dumps added successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      setAddDialogOpen(false);
      setAddFormData({
        network: '',
        pin: '',
        recharge_card_id: '',
        serial: '',
        plan_status: true,
        generate_serial: true
      });
      loadRechargeCardDumps(); // Reload the list
    } catch (error: any) {
      console.error('❌ [RechargeCardDumps] Error adding dumps:', error);
      enqueueSnackbar(error.message || 'Error adding recharge card dumps', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setAddLoading(false);
    }
  };

  // Tab options
  const tabs = [
    { value: 'all', label: 'All', count: filteredDumps.length },
    { value: 'available', label: 'Available', count: filteredDumps.filter(dump => isOn(dump.plan_status) && !dump.buyer_username).length },
    { value: 'sold', label: 'Sold', count: filteredDumps.filter(dump => dump.buyer_username !== null).length },
  ];

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Recharge Card Dumps` : 'Recharge Card Dumps'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Recharge Card Dumps"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Recharge Card Dumps' },
            ]}
            action={
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => setAddDialogOpen(true)}
              >
                Add Dumps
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
          {general?.app_name ? `${general.app_name} - Recharge Card Dumps` : 'Recharge Card Dumps'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Recharge Card Dumps"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Recharge Card Dumps' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => setAddDialogOpen(true)}
            >
              Add Dumps
            </Button>
          }
        />

        <Card sx={{ mt: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack spacing={2}>
              <Typography variant="h6">Recharge Card Dumps</Typography>

              {/* Filters Row */}
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    placeholder="Search by PIN, serial, buyer..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Network</InputLabel>
                    <Select
                      value={selectedNetwork}
                      onChange={handleNetworkChange}
                      label="Network"
                    >
                      <MenuItem value="">All Networks</MenuItem>
                      {rechargeCardDumpsService.getNetworkOptions().map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Plan</InputLabel>
                    <Select
                      value={selectedPlan}
                      onChange={handlePlanChange}
                      label="Plan"
                    >
                      <MenuItem value="">All Plans</MenuItem>
                      {rechargeCardPlans.map((plan) => (
                        <MenuItem key={plan.plan_id} value={plan.plan_id}>
                          {plan.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Tabs */}
              <Tabs value={currentTab} onChange={handleTabChange} sx={{ mt: 2 }}>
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
                  {selectedDumps.length} dump(s) selected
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
                        <Chip label={dump.plan_network || 'N/A'} color="primary" size="small" />
                      </TableCell>
                      <TableCell>{dump.plan_name || 'N/A'}</TableCell>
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
          <DialogTitle>Delete Recharge Card Dumps</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete {selectedDumps.length} selected dump(s)? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDeleteDumps} color="error" variant="contained">
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Add Dumps Dialog */}
        <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Add Recharge Card Dumps</DialogTitle>
          <DialogContent>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Network"
                  select
                  value={addFormData.network}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, network: e.target.value }))}
                  required
                >
                  {rechargeCardDumpsService.getNetworkOptions().map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Recharge Card Plan"
                  select
                  value={addFormData.recharge_card_id}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, recharge_card_id: e.target.value }))}
                  required
                >
                  {rechargeCardPlans.map((plan) => (
                    <MenuItem key={plan.plan_id} value={plan.plan_id}>
                      {plan.name} ({plan.network})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="PINs (comma-separated)"
                  multiline
                  rows={4}
                  value={addFormData.pin}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, pin: e.target.value }))}
                  placeholder="Enter multiple PINs separated by commas&#10;e.g., 123456789012, 987654321098, 456789012345"
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={addFormData.generate_serial}
                      onChange={(e) => setAddFormData(prev => ({
                        ...prev,
                        generate_serial: e.target.checked
                      }))}
                    />
                  }
                  label="Auto-generate serial numbers"
                />
              </Grid>

              {!addFormData.generate_serial && (
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Serial Numbers (comma-separated)"
                    multiline
                    rows={4}
                    value={addFormData.serial}
                    onChange={(e) => setAddFormData(prev => ({ ...prev, serial: e.target.value }))}
                    placeholder="Enter serial numbers separated by commas"
                  />
                </Grid>
              )}

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={addFormData.plan_status}
                      onChange={(e) => setAddFormData(prev => ({
                        ...prev,
                        plan_status: e.target.checked
                      }))}
                    />
                  }
                  label="Mark as available"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddDialogOpen(false)} disabled={addLoading}>
              Cancel
            </Button>
            <Button onClick={handleAddDumps} variant="contained" disabled={addLoading}>
              {addLoading ? <CircularProgress size={20} /> : 'Add Dumps'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
