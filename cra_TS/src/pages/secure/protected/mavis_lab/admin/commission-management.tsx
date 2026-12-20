import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';

import { useSettings } from '../../../../../hooks/useSettings';

import {
  Container,
  Typography,
  Stack,
  Card,
  Box,
  Button,
  CircularProgress,
  Alert,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  Tooltip,
  InputAdornment,
} from '@mui/material';

import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import ConfirmDialog from '../../../../../components/confirm-dialog';

import { PATH_ADMIN } from '../../../../../routes/paths';

import {
  commissionService,
  CommissionRow,
  SaveCommissionRequest,
} from '../../../../../services/admin/commission';

// ----------------------------------------------------------------------

const SERVICE_OPTIONS = [
  { value: 'data',        label: 'Data' },
  { value: 'airtime',     label: 'Airtime' },
  { value: 'cable',       label: 'Cable TV' },
  { value: 'electricity', label: 'Electricity' },
  { value: 'exam',        label: 'Exam' },
  { value: 'bulksms',     label: 'Bulk SMS' },
];

function serviceLabel(service: string): string {
  return SERVICE_OPTIONS.find((s) => s.value === service)?.label ?? service;
}

const EMPTY_FORM: SaveCommissionRequest = {
  service:  'data',
  type:     'percent',
  value:    null,
  status:   1,
};

// ----------------------------------------------------------------------

export default function CommissionManagementPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar }  = useSnackbar();
  const { general }          = useSettings();

  const [rows,           setRows]           = useState<CommissionRow[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving,         setSaving]         = useState(false);
  const [togglingId,     setTogglingId]     = useState<number | null>(null);
  const [openDialog,     setOpenDialog]     = useState(false);
  const [editing,        setEditing]        = useState<CommissionRow | null>(null);
  const [deleteOpen,     setDeleteOpen]     = useState(false);
  const [toDelete,       setToDelete]       = useState<CommissionRow | null>(null);
  const [formData,       setFormData]       = useState<SaveCommissionRequest>(EMPTY_FORM);

  // ---- data loading --------------------------------------------------------

  const loadRows = useCallback(async () => {
    try {
      const data = await commissionService.getAll();
      setRows(data);
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to load commission rules', { variant: 'error' });
    } finally {
      setInitialLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => { loadRows(); }, [loadRows]);

  // ---- dialog helpers ------------------------------------------------------

  const openAdd = () => {
    setEditing(null);
    setFormData(EMPTY_FORM);
    setOpenDialog(true);
  };

  const openEdit = (row: CommissionRow) => {
    setEditing(row);
    setFormData({
      service: row.service,
      type:    row.type,
      value:   row.value,
      status:  row.status as 0 | 1,
    });
    setOpenDialog(true);
  };

  const closeDialog = () => {
    setOpenDialog(false);
    setEditing(null);
  };

  // ---- save ----------------------------------------------------------------

  const handleSave = async () => {
    if (!formData.service) {
      enqueueSnackbar('Please select a service', { variant: 'warning' });
      return;
    }
    if (formData.value === null || formData.value === undefined || formData.value < 0) {
      enqueueSnackbar('Please enter a valid commission value', { variant: 'warning' });
      return;
    }

    setSaving(true);
    try {
      await commissionService.save(formData);
      enqueueSnackbar(`${serviceLabel(formData.service)} commission saved`, { variant: 'success' });
      closeDialog();
      await loadRows();
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to save', { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  // ---- toggle status -------------------------------------------------------

  const handleToggle = async (row: CommissionRow) => {
    setTogglingId(row.id);
    try {
      await commissionService.save({
        service: row.service,
        type:    row.type,
        value:   row.value,
        status:  row.status === 1 ? 0 : 1,
      });
      enqueueSnackbar(`${serviceLabel(row.service)} commission ${row.status === 1 ? 'disabled' : 'enabled'}`, { variant: 'success' });
      await loadRows();
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Toggle failed', { variant: 'error' });
    } finally {
      setTogglingId(null);
    }
  };

  // ---- delete --------------------------------------------------------------

  const confirmDelete = (row: CommissionRow) => {
    setToDelete(row);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await commissionService.delete(toDelete.id);
      enqueueSnackbar(`${serviceLabel(toDelete.service)} commission rule deleted`, { variant: 'success' });
      setDeleteOpen(false);
      setToDelete(null);
      await loadRows();
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Delete failed', { variant: 'error' });
    }
  };

  // ---- render --------------------------------------------------------------

  return (
    <>
      <Helmet>
        <title>Commission Management | {general?.app_name ?? 'Admin'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Referral Commission Management"
          links={[
            { name: 'Admin', href: PATH_ADMIN.root },
            { name: 'Commission Management' },
          ]}
        />

        <Alert severity="info" sx={{ mb: 3 }}>
          Configure per-service referral commissions. When a referred user completes a purchase,
          the referrer's referral balance is credited by the amount defined here.
          Requires <strong>Referral</strong> to be enabled in Settings.
        </Alert>

        <Card>
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={openAdd}
            >
              Add Commission Rule
            </Button>
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Service</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Value</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Added By</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {initialLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((__, j) => (
                        <TableCell key={j}><Skeleton /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                      <Typography variant="body2" color="text.secondary">
                        No commission rules yet. Click "Add Commission Rule" to get started.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2">{serviceLabel(row.service)}</Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={row.type === 'percent' ? 'Percent (%)' : 'Flat (₦)'}
                          size="small"
                          color={row.type === 'percent' ? 'info' : 'secondary'}
                          variant="soft"
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {row.value !== null
                            ? row.type === 'percent'
                              ? `${row.value}%`
                              : `₦${Number(row.value).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
                            : '—'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        {togglingId === row.id ? (
                          <CircularProgress size={20} />
                        ) : (
                          <Switch
                            checked={row.status === 1}
                            onChange={() => handleToggle(row)}
                            color="success"
                          />
                        )}
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {row.added_by ?? '—'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {row.date ?? '—'}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => openEdit(row)}>
                              <Iconify icon="eva:edit-fill" width={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" color="error" onClick={() => confirmDelete(row)}>
                              <Iconify icon="eva:trash-2-fill" width={18} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Container>

      {/* Add / Edit Dialog */}
      <Dialog open={openDialog} onClose={closeDialog} maxWidth="xs" fullWidth>
        <DialogTitle>
          {editing ? `Edit ${serviceLabel(editing.service)} Commission` : 'Add Commission Rule'}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {/* Service */}
            <FormControl fullWidth size="small" disabled={!!editing}>
              <InputLabel>Service</InputLabel>
              <Select
                label="Service"
                value={formData.service}
                onChange={(e) => setFormData((p) => ({ ...p, service: e.target.value }))}
              >
                {SERVICE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Type */}
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Commission Type
              </Typography>
              <ToggleButtonGroup
                exclusive
                fullWidth
                size="small"
                value={formData.type}
                onChange={(_, v) => { if (v) setFormData((p) => ({ ...p, type: v })); }}
              >
                <ToggleButton value="percent">Percent (%)</ToggleButton>
                <ToggleButton value="flat">Flat (₦)</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Value */}
            <TextField
              label={formData.type === 'percent' ? 'Commission (%)' : 'Commission (₦)'}
              type="number"
              size="small"
              fullWidth
              inputProps={{ min: 0, step: formData.type === 'percent' ? 0.01 : 1 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    {formData.type === 'percent' ? '%' : '₦'}
                  </InputAdornment>
                ),
              }}
              value={formData.value ?? ''}
              onChange={(e) => setFormData((p) => ({
                ...p,
                value: e.target.value === '' ? null : parseFloat(e.target.value),
              }))}
            />

            {/* Status */}
            <FormControlLabel
              control={
                <Switch
                  checked={formData.status === 1}
                  onChange={(e) => setFormData((p) => ({ ...p, status: e.target.checked ? 1 : 0 }))}
                  color="success"
                />
              }
              label="Active"
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDialog} disabled={saving}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} /> : undefined}
          >
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => { setDeleteOpen(false); setToDelete(null); }}
        title="Delete Commission Rule"
        content={
          toDelete
            ? `Remove the commission rule for ${serviceLabel(toDelete.service)}? This stops future commissions for this service.`
            : ''
        }
        action={
          <Button variant="contained" color="error" onClick={handleDelete}>
            Delete
          </Button>
        }
      />
    </>
  );
}
