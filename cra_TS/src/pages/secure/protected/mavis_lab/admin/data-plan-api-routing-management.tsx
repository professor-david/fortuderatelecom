import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { useSettings } from '../../../../../hooks/useSettings';

import { 
  Container, 
  Typography, 
  Stack, 
  Card, 
  Box, 
  Button, 
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Skeleton,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  InputAdornment,
  Tabs,
  Tab,
  TablePagination
} from '@mui/material';

import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import ConfirmDialog from '../../../../../components/confirm-dialog';

import { PATH_ADMIN } from '../../../../../routes/paths';

import { 
  dataPlanApiRoutingService, 
  DataPlanApiRouting, 
  CreateDataPlanApiRoutingRequest,
  DataPlan
} from '../../../../../services/admin/data-plan-api-routing';

const API_OPTIONS = [
  { value: 'Adex1', label: 'ADEX 1' },
  { value: 'Adex2', label: 'ADEX 2' },
  { value: 'Adex3', label: 'ADEX 3' },
  { value: 'Adex4', label: 'ADEX 4' },
  { value: 'Adex5', label: 'ADEX 5' },
  { value: 'Autopilotng', label: 'AUTOPILOTNG' },
  { value: 'Easy', label: 'EASY' },
  { value: 'Email', label: 'EMAIL/MANUAL' },
  { value: 'Free1', label: 'FREE 1' },
  { value: 'Free2', label: 'FREE 2' },
  { value: 'Free3', label: 'FREE 3' },
  { value: 'Free4', label: 'FREE 4' },
  { value: 'Free5', label: 'FREE 5' },
  { value: 'Mega', label: 'MEGA' },
  { value: 'Megasubcloud', label: 'MEGASUBCLOUD' },
  { value: 'Msorg1', label: 'MSORG 1' },
  { value: 'Msorg2', label: 'MSORG 2' },
  { value: 'Msorg3', label: 'MSORG 3' },
  { value: 'Msorg4', label: 'MSORG 4' },
  { value: 'Msorg5', label: 'MSORG 5' },
  { value: 'Msplug', label: 'MSPLUG' },
  { value: 'Ogdamns', label: 'OGDAMNS' },
  { value: 'Simhosting', label: 'SIMHOSTING' },
  { value: 'Simserver', label: 'SIMSERVER' },
  { value: 'Smeplug', label: 'SMEPLUG' },
  { value: 'Virus1', label: 'VIRUS 1' },
  { value: 'Virus2', label: 'VIRUS 2' },
  { value: 'Virus3', label: 'VIRUS 3' },
  { value: 'Virus4', label: 'VIRUS 4' },
  { value: 'Virus5', label: 'VIRUS 5' },
];

const NETWORKS = [
  { value: 'MTN', label: 'MTN' },
  { value: 'AIRTEL', label: 'Airtel' },
  { value: 'GLO', label: 'Glo' },
  { value: '9MOBILE', label: '9mobile' },
];

const PLAN_TYPES = [
  { value: 'SME', label: 'SME' },
  { value: 'GIFTING', label: 'GIFTING' },
  { value: 'COOPERATE GIFTING', label: 'COOPERATE GIFTING' },
];

export default function DataPlanApiRoutingManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [routingRules, setRoutingRules] = useState<DataPlanApiRouting[]>([]);
  const [filteredRules, setFilteredRules] = useState<DataPlanApiRouting[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingRule, setEditingRule] = useState<DataPlanApiRouting | null>(null);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [availablePlans, setAvailablePlans] = useState<DataPlan[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<DataPlanApiRouting | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('all');
  const [selectedPlanType, setSelectedPlanType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [densePadding, setDensePadding] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [formData, setFormData] = useState<CreateDataPlanApiRoutingRequest>({
    network: 'MTN',
    plan_id: null,
    plan_type: null,
    plan_size: null,
    api_provider: 'Adex1',
    priority: 100,
    status: 1
  });

  useEffect(() => {
    loadRoutingRules();
  }, []);

  const loadRoutingRules = async () => {
    try {
      setLoading(true);
      const data = await dataPlanApiRoutingService.getRoutingRules();
      setRoutingRules(data);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error loading routing rules', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...routingRules];

    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(rule => rule.network.toUpperCase() === selectedNetwork.toUpperCase());
    }

    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(rule => 
        rule.plan_type && rule.plan_type.toUpperCase() === selectedPlanType.toUpperCase()
      );
    }

    if (selectedStatus !== 'all') {
      if (selectedStatus === 'active') {
        filtered = filtered.filter(rule => Number(rule.status) === 1);
      } else if (selectedStatus === 'inactive') {
        filtered = filtered.filter(rule => Number(rule.status) !== 1);
      }
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(rule =>
        rule.network.toLowerCase().includes(query) ||
        rule.api_provider.toLowerCase().includes(query) ||
        (rule.plan_type && rule.plan_type.toLowerCase().includes(query)) ||
        (rule.plan_size && rule.plan_size.toLowerCase().includes(query)) ||
        (rule.plan_id && rule.plan_id.toString().includes(query))
      );
    }

    setFilteredRules(filtered);
    setPage(0);
  }, [routingRules, selectedNetwork, selectedPlanType, selectedStatus, searchQuery]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleNetworkChange = (value: string) => {
    setSelectedNetwork(value);
  };

  const handlePlanTypeChange = (value: string) => {
    setSelectedPlanType(value);
  };

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value);
  };

  const handlePageChange = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getNetworkCount = (network: string) => {
    let filtered = routingRules;
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(rule => 
        rule.plan_type && rule.plan_type.toUpperCase() === selectedPlanType.toUpperCase()
      );
    }
    if (selectedStatus !== 'all') {
      if (selectedStatus === 'active') {
        filtered = filtered.filter(rule => Number(rule.status) === 1);
      } else if (selectedStatus === 'inactive') {
        filtered = filtered.filter(rule => Number(rule.status) !== 1);
      }
    }
    if (network === 'all') return filtered.length;
    return filtered.filter(rule => rule.network.toUpperCase() === network.toUpperCase()).length;
  };

  const getPlanTypeCount = (planType: string) => {
    let filtered = routingRules;
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(rule => rule.network.toUpperCase() === selectedNetwork.toUpperCase());
    }
    if (selectedStatus !== 'all') {
      if (selectedStatus === 'active') {
        filtered = filtered.filter(rule => Number(rule.status) === 1);
      } else if (selectedStatus === 'inactive') {
        filtered = filtered.filter(rule => Number(rule.status) !== 1);
      }
    }
    if (planType === 'all') return filtered.length;
    return filtered.filter(rule => 
      rule.plan_type && rule.plan_type.toUpperCase() === planType.toUpperCase()
    ).length;
  };

  const getStatusCount = (status: string) => {
    let filtered = routingRules;
    if (selectedNetwork !== 'all') {
      filtered = filtered.filter(rule => rule.network.toUpperCase() === selectedNetwork.toUpperCase());
    }
    if (selectedPlanType !== 'all') {
      filtered = filtered.filter(rule => 
        rule.plan_type && rule.plan_type.toUpperCase() === selectedPlanType.toUpperCase()
      );
    }
    if (status === 'all') return filtered.length;
    if (status === 'active') return filtered.filter(rule => Number(rule.status) === 1).length;
    if (status === 'inactive') return filtered.filter(rule => Number(rule.status) !== 1).length;
    return 0;
  };

  const paginatedRules = filteredRules.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const networks = [
    { value: 'all', label: 'All Networks' },
    { value: 'MTN', label: 'MTN' },
    { value: 'AIRTEL', label: 'Airtel' },
    { value: 'GLO', label: 'Glo' },
    { value: '9MOBILE', label: '9Mobile' },
  ];

  const planTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'SME', label: 'SME' },
    { value: 'COOPERATE GIFTING', label: 'CG' },
    { value: 'GIFTING', label: 'Gifting' },
  ];

  const statusTabs = [
    { value: 'all', label: 'All', count: getStatusCount('all') },
    { value: 'active', label: 'Active', count: getStatusCount('active') },
    { value: 'inactive', label: 'Inactive', count: getStatusCount('inactive') },
  ];

  const handleOpenDialog = async (rule?: DataPlanApiRouting) => {
    if (rule) {
      setEditingRule(rule);
      setFormData({
        network: rule.network,
        plan_id: rule.plan_id,
        plan_type: rule.plan_type,
        plan_size: rule.plan_size,
        api_provider: rule.api_provider,
        priority: rule.priority,
        status: Number(rule.status),
        routing_id: rule.id
      });
      await loadPlansForNetwork(rule.network);
    } else {
      setEditingRule(null);
      setFormData({
        network: 'MTN',
        plan_id: null,
        plan_type: null,
        plan_size: null,
        api_provider: 'Adex1',
        priority: 100,
        status: 1
      });
      await loadPlansForNetwork('MTN');
    }
    setOpenDialog(true);
  };

  const loadPlansForNetwork = async (network: string) => {
    try {
      setLoadingPlans(true);
      const plans = await dataPlanApiRoutingService.getDataPlansByNetwork(network);
      setAvailablePlans(plans);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error loading data plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setAvailablePlans([]);
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleFormNetworkChange = async (network: string) => {
    setFormData({ ...formData, network, plan_id: null, plan_type: null, plan_size: null });
    await loadPlansForNetwork(network);
  };

  const extractPlanSize = (planName: string, planSize: string): string | null => {
    const fullText = (planName + planSize).toUpperCase();
    const match = fullText.match(/(\d+(?:\.\d+)?)\s*(GB|MB|TB)/i);
    return match ? match[1] + match[2] : null;
  };

  const handlePlanChange = (planId: string) => {
    const selectedPlan = availablePlans.find(p => p.plan_id.toString() === planId);
    if (selectedPlan) {
      const planSize = extractPlanSize(selectedPlan.plan_name, selectedPlan.plan_size);

      setFormData({
        ...formData,
        plan_id: selectedPlan.plan_id,
        plan_type: selectedPlan.plan_type,
        plan_size: planSize,
        priority: 100
      });
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingRule(null);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const dataToSave = {
        ...formData,
        priority: 100
      };
      await dataPlanApiRoutingService.createOrUpdateRoutingRule(dataToSave);
      enqueueSnackbar(editingRule ? 'Routing rule updated successfully!' : 'Routing rule created successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      handleCloseDialog();
      loadRoutingRules();
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error saving routing rule', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDeleteDialog = (rule: DataPlanApiRouting) => {
    setRuleToDelete(rule);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setRuleToDelete(null);
  };

  const handleDelete = async () => {
    if (!ruleToDelete) return;

    try {
      setDeleting(ruleToDelete.id);
      await dataPlanApiRoutingService.deleteRoutingRule(ruleToDelete.id);
      enqueueSnackbar('Routing rule deleted successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      handleCloseDeleteDialog();
      loadRoutingRules();
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error deleting routing rule', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setDeleting(null);
    }
  };

  const getRuleDescription = (rule: DataPlanApiRouting) => {
    const parts = [];
    if (rule.plan_id) parts.push(`Plan ID: ${rule.plan_id}`);
    if (rule.plan_type) parts.push(`Type: ${rule.plan_type}`);
    if (rule.plan_size) parts.push(`Size: ${rule.plan_size}`);
    if (parts.length === 0) return 'All plans';
    return parts.join(', ');
  };

  if (initialLoading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Data Plan API Routing` : 'Data Plan API Routing'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'xl'}>
          <CustomBreadcrumbs
            heading="Data Plan API Routing"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Data Plan API Routing' },
            ]}
          />

          <Card sx={{ mt: 3 }}>
            <Box sx={{ p: 3 }}>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="rectangular" height={400} sx={{ mt: 2 }} />
            </Box>
          </Card>
        </Container>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Data Plan API Routing` : 'Data Plan API Routing'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="Data Plan API Routing"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Plan API Routing' },
          ]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
              <Typography variant="h6">
                Data Plan API Routing Rules
              </Typography>
              <Button
                variant="contained"
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => handleOpenDialog()}
              >
                Add New Rule
              </Button>
            </Stack>

            <Alert severity="info" sx={{ mb: 3 }}>
              Select the network and the plan with the API provider you want to use.
            </Alert>

            {/* Search */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
              <TextField
                placeholder="Search rules..."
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
            <Tabs value={selectedStatus} onChange={(e, value) => handleStatusChange(value)} sx={{ mb: 3 }}>
              {statusTabs.map((tab) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  label={`${tab.label} (${tab.count})`}
                />
              ))}
            </Tabs>
          </Box>

          <Box sx={{ p: 3, pt: 0 }}>

            {loading ? (
              <Skeleton variant="rectangular" height={400} />
            ) : filteredRules.length === 0 ? (
              <Alert severity="warning">
                {routingRules.length === 0 
                  ? 'No routing rules found. Create a rule to override default API selection for specific plans.'
                  : 'No routing rules match your filters.'}
              </Alert>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size={densePadding ? 'small' : 'medium'}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Network</TableCell>
                      <TableCell>Plan Details</TableCell>
                      <TableCell>API Provider</TableCell>
                      <TableCell align="center">Priority</TableCell>
                      <TableCell align="center">Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedRules.map((rule) => (
                      <TableRow key={rule.id}>
                        <TableCell>
                          <Typography variant="subtitle2">{rule.network}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {getRuleDescription(rule)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={rule.api_provider} size="small" color="primary" variant="outlined" />
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">{rule.priority}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={Number(rule.status) === 1 ? 'Active' : 'Inactive'} 
                            size="small"
                            color={Number(rule.status) === 1 ? 'success' : 'default'} 
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(rule)}
                            color="primary"
                          >
                            <Iconify icon="eva:edit-fill" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDeleteDialog(rule)}
                            color="error"
                            disabled={deleting === rule.id}
                          >
                            <Iconify icon="eva:trash-2-fill" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Table Options and Pagination */}
            {filteredRules.length > 0 && (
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
                  count={filteredRules.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handlePageChange}
                  onRowsPerPageChange={handleRowsPerPageChange}
                />
              </Stack>
            )}
          </Box>
        </Card>

        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>
            {editingRule ? 'Edit Routing Rule' : 'Create New Routing Rule'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <FormControl fullWidth>
                <InputLabel>Network</InputLabel>
                <Select
                  value={formData.network}
                  label="Network"
                  onChange={(e) => handleFormNetworkChange(e.target.value)}
                  disabled={loadingPlans}
                >
                  {NETWORKS.map((network) => (
                    <MenuItem key={network.value} value={network.value}>
                      {network.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {loadingPlans ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={24} />
                </Box>
              ) : (
                <FormControl fullWidth>
                  <InputLabel>Select Data Plan (optional)</InputLabel>
                  <Select
                    value={formData.plan_id?.toString() || ''}
                    label="Select Data Plan (optional)"
                    onChange={(e) => handlePlanChange(e.target.value)}
                  >
                    <MenuItem value="">All Plans</MenuItem>
                    {availablePlans.map((plan) => (
                      <MenuItem key={plan.plan_id} value={plan.plan_id.toString()}>
                        {plan.plan_name} {plan.plan_size} {plan.plan_type} - {plan.plan_day} {plan.plan_day === 1 ? 'day' : 'days'}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              {formData.plan_id && (
                <>
                  <TextField
                    fullWidth
                    label="Plan ID"
                    value={formData.plan_id || ''}
                    disabled
                    helperText="Auto-filled from selected plan"
                  />

                  <TextField
                    fullWidth
                    label="Plan Type"
                    value={formData.plan_type || ''}
                    disabled
                    helperText="Auto-filled from selected plan"
                  />

                  <TextField
                    fullWidth
                    label="Plan Size"
                    value={formData.plan_size || ''}
                    disabled
                    helperText="Auto-filled from selected plan"
                  />
                </>
              )}

              <FormControl fullWidth>
                <InputLabel>API Provider</InputLabel>
                <Select
                  value={formData.api_provider}
                  label="API Provider"
                  onChange={(e) => setFormData({ ...formData, api_provider: e.target.value })}
                >
                  {API_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>


              <FormControlLabel
                control={
                  <Switch
                    checked={Number(formData.status) === 1}
                    onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 1 : 0 })}
                  />
                }
                label="Active"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} /> : <Iconify icon="eva:save-fill" />}
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={deleteDialogOpen}
          onClose={handleCloseDeleteDialog}
          title="Delete Routing Rule"
          content={
            ruleToDelete ? (
              <Box>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  Are you sure you want to delete this routing rule? This action cannot be undone.
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'background.neutral',
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                    Rule Details:
                  </Typography>
                  <Stack spacing={0.5}>
                    <Typography variant="body2">
                      <strong>Network:</strong> {ruleToDelete.network}
                    </Typography>
                    {ruleToDelete.plan_id && (
                      <Typography variant="body2">
                        <strong>Plan ID:</strong> {ruleToDelete.plan_id}
                      </Typography>
                    )}
                    {ruleToDelete.plan_type && (
                      <Typography variant="body2">
                        <strong>Plan Type:</strong> {ruleToDelete.plan_type}
                      </Typography>
                    )}
                    {ruleToDelete.plan_size && (
                      <Typography variant="body2">
                        <strong>Plan Size:</strong> {ruleToDelete.plan_size}
                      </Typography>
                    )}
                    <Typography variant="body2">
                      <strong>API Provider:</strong> {ruleToDelete.api_provider}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Priority:</strong> {ruleToDelete.priority}
                    </Typography>
                  </Stack>
                </Box>
              </Box>
            ) : null
          }
          action={
            <Button
              onClick={handleDelete}
              color="error"
              variant="contained"
              disabled={deleting !== null}
            >
              {deleting !== null ? 'Deleting...' : 'Delete'}
            </Button>
          }
        />
      </Container>
    </>
  );
}

