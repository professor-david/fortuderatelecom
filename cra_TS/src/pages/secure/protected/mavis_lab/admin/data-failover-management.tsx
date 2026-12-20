import { useState, useEffect, useCallback, useMemo } from 'react';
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
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  TablePagination,
  Tooltip,
  Divider,
  Grid,
  alpha,
  useTheme,
  useMediaQuery,
  Tab,
  Tabs,
} from '@mui/material';

import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import ConfirmDialog from '../../../../../components/confirm-dialog';

import { PATH_ADMIN } from '../../../../../routes/paths';

import {
  dataFailoverService,
  DataFailoverRow,
  CreateDataFailoverRequest,
} from '../../../../../services/admin/data-failover';
import type { DataPlan, DataPlanApiRouting } from '../../../../../services/admin/data-plan-api-routing';
import { dataPlanApiRoutingService } from '../../../../../services/admin/data-plan-api-routing';
import { dataSelService, DataSelData } from '../../../../../services/admin/data-sel';

const MAX_FAILOVERS_PER_PLAN = 3;

const PRIORITY_PRESETS = [
  { value: 10, label: '1st backup', hint: 'Tried first after routing fails' },
  { value: 20, label: '2nd backup', hint: 'Tried if the 1st backup fails' },
  { value: 30, label: '3rd backup', hint: 'Tried if the 2nd backup fails' },
];

function formatPlanLabel(plan: DataPlan): string {
  const name = String(plan.plan_name ?? '').trim();
  const size = String(plan.plan_size ?? '').trim();
  const bundle = `${name}${size}`.trim() || 'Plan';
  const type = String(plan.plan_type ?? '').trim();
  const days =
    plan.plan_day !== undefined && plan.plan_day !== null && plan.plan_day !== ''
      ? `${plan.plan_day} ${Number(plan.plan_day) === 1 ? 'day' : 'days'}`
      : '';
  return [bundle, type, days].filter(Boolean).join(' · ');
}

function apiDisplayLabel(value: string | null | undefined): string {
  if (!value) return 'Not configured';
  return API_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function extractPlanSize(plan: DataPlan): string | null {
  const size = String(plan.plan_size ?? '').trim();
  if (size) return size.toUpperCase();
  const combined = `${String(plan.plan_name ?? '').trim()}${size}`.trim();
  const match = combined.match(/(\d+(?:\.\d+)?)\s*(GB|MB|TB)/i);
  return match ? `${match[1]}${match[2]}`.toUpperCase() : null;
}

function resolveVendingKey(network: string, planType: string): string | null {
  const pt = planType.toUpperCase();
  const prefix = network === '9MOBILE' ? 'mobile' : network.toLowerCase();
  if (pt === 'GIFTING') return `${prefix}_g`;
  if (pt === 'COOPERATE GIFTING') return `${prefix}_cg`;
  if (pt === 'SME') return `${prefix}_sme`;
  return null;
}

function isRoutingRuleActive(rule: DataPlanApiRouting): boolean {
  return Number(rule.status) === 1;
}

function pickRoutingRule(rules: DataPlanApiRouting[]): DataPlanApiRouting | undefined {
  return [...rules].sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100))[0];
}

/** Match backend routing table lookup only (not data_sel). */
function resolveRoutingTableProvider(
  rules: DataPlanApiRouting[],
  network: string,
  planId: number,
  planType: string,
  planSize: string | null
): DataPlanApiRouting | null {
  const active = rules.filter(isRoutingRuleActive);

  const exact = pickRoutingRule(
    active.filter(
      (r) =>
        r.network === network &&
        r.plan_id != null &&
        Number(r.plan_id) === planId &&
        r.plan_type === planType
    )
  );
  if (exact) return exact;

  if (planSize) {
    const sizeMatch = pickRoutingRule(
      active.filter(
        (r) =>
          r.network === network &&
          (r.plan_id === null || r.plan_id === undefined) &&
          r.plan_type === planType &&
          r.plan_size === planSize
      )
    );
    if (sizeMatch) return sizeMatch;
  }

  const typeMatch = pickRoutingRule(
    active.filter(
      (r) =>
        r.network === network &&
        (r.plan_id === null || r.plan_id === undefined) &&
        r.plan_type === planType &&
        (r.plan_size === null || r.plan_size === undefined || r.plan_size === '')
    )
  );
  if (typeMatch) return typeMatch;

  const networkMatch = pickRoutingRule(
    active.filter(
      (r) =>
        r.network === network &&
        (r.plan_id === null || r.plan_id === undefined) &&
        (r.plan_type === null || r.plan_type === undefined || r.plan_type === '') &&
        (r.plan_size === null || r.plan_size === undefined || r.plan_size === '')
    )
  );
  return networkMatch ?? null;
}

function priorityOrderLabel(priority: number | null | undefined): string {
  const value = priority ?? 100;
  if (value <= 10) return '1st backup';
  if (value <= 20) return '2nd backup';
  if (value <= 30) return '3rd backup';
  return `Priority ${value}`;
}

function resolveRowPrimaryRouting(
  rule: DataFailoverRow,
  routingRules: DataPlanApiRouting[],
  dataSel: DataSelData | null,
  catalog: Record<string, DataPlan[]>
): { api: string; source: string } {
  const plans = catalog[rule.network] ?? [];
  const plan = plans.find(
    (p) =>
      Number(p.plan_id) === Number(rule.plan_id) &&
      String(p.plan_type ?? '').trim().toLowerCase() === rule.plan_type.trim().toLowerCase()
  );
  const planSize = plan ? extractPlanSize(plan) : null;
  const routingRule = resolveRoutingTableProvider(
    routingRules,
    rule.network,
    rule.plan_id,
    rule.plan_type,
    planSize
  );

  if (routingRule) {
    return { api: apiDisplayLabel(routingRule.api_provider), source: 'Routing table' };
  }

  const vendingKey = resolveVendingKey(rule.network, rule.plan_type);
  const dataSelProvider =
    vendingKey && dataSel
      ? (dataSel[vendingKey as keyof DataSelData] as string | null | undefined)
      : null;

  if (dataSelProvider) {
    return { api: apiDisplayLabel(String(dataSelProvider)), source: 'Data Selection' };
  }

  return { api: 'Not configured', source: '—' };
}

const FILTER_NETWORKS = [
  { value: 'all', label: 'All networks' },
  { value: 'MTN', label: 'MTN' },
  { value: 'AIRTEL', label: 'Airtel' },
  { value: 'GLO', label: 'Glo' },
  { value: '9MOBILE', label: '9mobile' },
];

type PreviewStep = {
  key: string;
  orderLabel: string;
  title: string;
  api: string;
  meta?: string;
  highlight?: boolean;
};

const API_OPTIONS = [
  { value: 'Adex1', label: 'ADEX 1' },
  { value: 'Adex2', label: 'ADEX 2' },
  { value: 'Adex3', label: 'ADEX 3' },
  { value: 'Adex4', label: 'ADEX 4' },
  { value: 'Adex5', label: 'ADEX 5' },
  { value: 'Autopilotng', label: 'AUTOPILOTNG' },
  { value: 'Easy', label: 'EASY' },
  { value: 'Free1', label: 'FREE 1' },
  { value: 'Free2', label: 'FREE 2' },
  { value: 'Free3', label: 'FREE 3' },
  { value: 'Free4', label: 'FREE 4' },
  { value: 'Free5', label: 'FREE 5' },
  { value: 'Msorg1', label: 'MSORG 1' },
  { value: 'Msorg2', label: 'MSORG 2' },
  { value: 'Msorg3', label: 'MSORG 3' },
  { value: 'Msorg4', label: 'MSORG 4' },
  { value: 'Msorg5', label: 'MSORG 5' },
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

function rowEnabled(row: DataFailoverRow): boolean {
  if (row.enabled !== undefined && row.enabled !== null) {
    return Boolean(row.enabled) && Number(row.enabled) !== 0;
  }
  return Number(row.status) === 1;
}

/** e.g. "1GB" from API join (data_plan.plan_name + plan_size) */
function planNameSizeLabel(row: DataFailoverRow): string {
  const name = row.plan_name != null && row.plan_name !== '' ? String(row.plan_name).trim() : '';
  const size = row.plan_size != null && row.plan_size !== '' ? String(row.plan_size).trim() : '';
  const combined = `${name}${size}`.trim();
  return combined || '—';
}

/** Same bundle label, but if the SQL join missed, resolve from loaded catalogue (1GB, 2GB, …). */
function resolvePlanBundleLabel(
  row: DataFailoverRow,
  catalogByNetwork: Record<string, DataPlan[]>
): string {
  const fromApi = planNameSizeLabel(row);
  if (fromApi !== '—') return fromApi;

  const plans = catalogByNetwork[row.network];
  if (!plans?.length) return '—';

  const match = plans.find(
    (p) =>
      Number(p.plan_id) === Number(row.plan_id) &&
      String(p.plan_type ?? '')
        .trim()
        .toLowerCase() === row.plan_type.trim().toLowerCase()
  );
  if (!match) return '—';
  const name = String(match.plan_name ?? '').trim();
  const size = String(match.plan_size ?? '').trim();
  return `${name}${size}`.trim() || '—';
}

export default function DataFailoverManagementPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [rows, setRows] = useState<DataFailoverRow[]>([]);
  const [routingRules, setRoutingRules] = useState<DataPlanApiRouting[]>([]);
  const [dataSel, setDataSel] = useState<DataSelData | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState<DataFailoverRow | null>(null);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [availablePlans, setAvailablePlans] = useState<DataPlan[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [toDelete, setToDelete] = useState<DataFailoverRow | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [densePadding, setDensePadding] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  /** Loaded data plans per network — used to show 1GB / 2GB in the table even if SQL join returns null */
  const [planCatalogByNetwork, setPlanCatalogByNetwork] = useState<Record<string, DataPlan[]>>({});

  const [formData, setFormData] = useState<CreateDataFailoverRequest>({
    network: 'MTN',
    plan_id: 0,
    plan_type: '',
    api_provider: 'Adex1',
    priority: 100,
    enabled: true,
    status: 1,
  });

  const loadRows = useCallback(async () => {
    try {
      setLoading(true);
      const [data, rules, sel] = await Promise.all([
        dataFailoverService.getFailoverRules(),
        dataPlanApiRoutingService.getRoutingRules().catch(() => [] as DataPlanApiRouting[]),
        dataSelService.getDataSel().catch(() => null),
      ]);
      setRows(data);
      setRoutingRules(rules);
      setDataSel(sel);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error loading failover rules', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  useEffect(() => {
    const networks = Array.from(new Set(rows.map((r) => r.network).filter(Boolean)));
    if (networks.length === 0) return undefined;

    let cancelled = false;
    (async () => {
      const results = await Promise.all(
        networks.map(async (nw) => {
          try {
            const plans = await dataFailoverService.getDataPlansByNetwork(nw);
            return [nw, plans] as const;
          } catch {
            return [nw, [] as DataPlan[]] as const;
          }
        })
      );
      if (cancelled) return;
      setPlanCatalogByNetwork((prev) => {
        const next = { ...prev };
        for (const [nw, plans] of results) {
          next[nw] = plans;
        }
        return next;
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [rows]);

  const loadPlansForNetwork = async (network: string) => {
    try {
      setLoadingPlans(true);
      const plans = await dataFailoverService.getDataPlansByNetwork(network);
      setAvailablePlans(plans);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error loading data plans', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      setAvailablePlans([]);
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleOpenDialog = async (rule?: DataFailoverRow) => {
    if (rule) {
      setEditing(rule);
      setFormData({
        network: rule.network,
        plan_id: rule.plan_id,
        plan_type: rule.plan_type,
        api_provider: rule.api_provider,
        priority: rule.priority != null ? Number(rule.priority) : 100,
        enabled: rowEnabled(rule),
        status: Number(rule.status) === 1 ? 1 : 0,
        failover_id: rule.id,
      });
      await loadPlansForNetwork(rule.network);
    } else {
      setEditing(null);
      setFormData({
        network: 'MTN',
        plan_id: 0,
        plan_type: '',
        api_provider: 'Adex1',
        priority: 100,
        enabled: true,
        status: 1,
      });
      await loadPlansForNetwork('MTN');
    }
    setOpenDialog(true);
  };

  const handleFormNetworkChange = async (network: string) => {
    setFormData((prev) => ({ ...prev, network, plan_id: 0, plan_type: '' }));
    await loadPlansForNetwork(network);
  };

  const handlePlanChange = (planId: string) => {
    const selected = availablePlans.find((p) => p.plan_id.toString() === planId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        plan_id: selected.plan_id,
        plan_type: selected.plan_type,
      }));
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditing(null);
  };

  const handleSave = async () => {
    if (!formData.plan_id || !formData.plan_type) {
      enqueueSnackbar('Select a data plan first', { variant: 'warning' });
      return;
    }
    if (atFailoverLimit) {
      enqueueSnackbar(
        `This plan already has ${MAX_FAILOVERS_PER_PLAN} backup APIs. Remove one before adding another.`,
        { variant: 'warning' }
      );
      return;
    }
    try {
      setSaving(true);
      await dataFailoverService.createOrUpdateFailover({
        ...formData,
        failover_id: editing?.id,
      });
      enqueueSnackbar(editing ? 'Failover updated' : 'Failover created', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      handleCloseDialog();
      loadRows();
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error saving', { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (rule: DataFailoverRow) => {
    try {
      setTogglingId(rule.id);
      const next = !rowEnabled(rule);
      await dataFailoverService.createOrUpdateFailover({
        network: rule.network,
        plan_id: rule.plan_id,
        plan_type: rule.plan_type,
        api_provider: rule.api_provider,
        priority: rule.priority != null ? Number(rule.priority) : 100,
        enabled: next,
        status: Number(rule.status) === 1 ? 1 : 0,
        failover_id: rule.id,
      });
      enqueueSnackbar(next ? 'Failover enabled' : 'Failover disabled', { variant: 'success' });
      loadRows();
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error updating', { variant: 'error' });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      setDeleting(toDelete.id);
      await dataFailoverService.deleteFailover(toDelete.id);
      enqueueSnackbar('Deleted', { variant: 'success' });
      setDeleteOpen(false);
      setToDelete(null);
      loadRows();
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Error deleting', { variant: 'error' });
    } finally {
      setDeleting(null);
    }
  };

  const filtered = useMemo(() => {
    let list = [...rows];

    if (selectedNetwork !== 'all') {
      list = list.filter((r) => r.network.toUpperCase() === selectedNetwork.toUpperCase());
    }

    if (selectedStatus === 'active') {
      list = list.filter((r) => rowEnabled(r));
    } else if (selectedStatus === 'inactive') {
      list = list.filter((r) => !rowEnabled(r));
    }

    const q = searchQuery.toLowerCase().trim();
    if (q) {
      list = list.filter((r) => {
        const bundleLabel = resolvePlanBundleLabel(r, planCatalogByNetwork);
        const bundle = `${bundleLabel !== '—' ? `${bundleLabel} ` : ''}${r.plan_type}`.trim();
        const routing = resolveRowPrimaryRouting(r, routingRules, dataSel, planCatalogByNetwork);
        return (
          r.network.toLowerCase().includes(q) ||
          r.api_provider.toLowerCase().includes(q) ||
          r.plan_type.toLowerCase().includes(q) ||
          String(r.plan_id).includes(q) ||
          bundle.toLowerCase().includes(q) ||
          routing.api.toLowerCase().includes(q) ||
          (bundleLabel !== '—' && bundleLabel.toLowerCase().includes(q))
        );
      });
    }

    list.sort((a, b) => {
      const networkCmp = a.network.localeCompare(b.network);
      if (networkCmp !== 0) return networkCmp;
      const planCmp = Number(a.plan_id) - Number(b.plan_id);
      if (planCmp !== 0) return planCmp;
      const typeCmp = a.plan_type.localeCompare(b.plan_type);
      if (typeCmp !== 0) return typeCmp;
      return (a.priority ?? 100) - (b.priority ?? 100);
    });

    return list;
  }, [rows, searchQuery, planCatalogByNetwork, selectedNetwork, selectedStatus, routingRules, dataSel]);

  const getNetworkCount = (network: string) => {
    if (network === 'all') return rows.length;
    return rows.filter((r) => r.network.toUpperCase() === network.toUpperCase()).length;
  };

  const getStatusCount = (status: 'all' | 'active' | 'inactive') => {
    let list = rows;
    if (selectedNetwork !== 'all') {
      list = list.filter((r) => r.network.toUpperCase() === selectedNetwork.toUpperCase());
    }
    if (status === 'active') return list.filter((r) => rowEnabled(r)).length;
    if (status === 'inactive') return list.filter((r) => !rowEnabled(r)).length;
    return list.length;
  };

  const statusTabs = [
    { value: 'all' as const, label: 'All rules', count: getStatusCount('all') },
    { value: 'active' as const, label: 'Active', count: getStatusCount('active') },
    { value: 'inactive' as const, label: 'Paused', count: getStatusCount('inactive') },
  ];

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const selectedPlan = useMemo(
    () => availablePlans.find((p) => Number(p.plan_id) === Number(formData.plan_id)),
    [availablePlans, formData.plan_id]
  );

  const existingForSelectedPlan = useMemo(() => {
    if (!formData.plan_id || !formData.network || !formData.plan_type) return [];
    return rows.filter(
      (r) =>
        r.network === formData.network &&
        Number(r.plan_id) === Number(formData.plan_id) &&
        r.plan_type === formData.plan_type &&
        (!editing || r.id !== editing.id)
    );
  }, [formData.network, formData.plan_id, formData.plan_type, rows, editing]);

  const atFailoverLimit = !editing && existingForSelectedPlan.length >= MAX_FAILOVERS_PER_PLAN;

  const selectedApiLabel =
    API_OPTIONS.find((o) => o.value === formData.api_provider)?.label ?? formData.api_provider;

  const planBundleLabel = selectedPlan
    ? `${String(selectedPlan.plan_name ?? '').trim()}${String(selectedPlan.plan_size ?? '').trim()}`
    : '';

  const purchasePreviewSteps = useMemo((): PreviewStep[] => {
    if (!formData.plan_id || !formData.plan_type || !formData.network) return [];

    const planSize = selectedPlan ? extractPlanSize(selectedPlan) : null;
    const routingRule = resolveRoutingTableProvider(
      routingRules,
      formData.network,
      Number(formData.plan_id),
      formData.plan_type,
      planSize
    );

    const vendingKey = resolveVendingKey(formData.network, formData.plan_type);
    const dataSelProvider =
      vendingKey && dataSel
        ? (dataSel[vendingKey as keyof DataSelData] as string | null | undefined)
        : null;

    const steps: PreviewStep[] = [];

    if (routingRule) {
      steps.push({
        key: 'routing',
        orderLabel: '1',
        title: 'API Routing',
        api: apiDisplayLabel(routingRule.api_provider),
        meta: `Routing table · priority ${routingRule.priority ?? 100}`,
      });
    } else if (dataSelProvider) {
      steps.push({
        key: 'routing',
        orderLabel: '1',
        title: 'API Routing',
        api: apiDisplayLabel(dataSelProvider),
        meta: `Data Selection · ${vendingKey}`,
      });
    } else {
      steps.push({
        key: 'routing',
        orderLabel: '1',
        title: 'API Routing',
        api: 'Not configured',
        meta: 'Add a routing rule or set Data Selection for this plan type',
      });
    }

    const backupRows = [...existingForSelectedPlan]
      .filter(rowEnabled)
      .sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100));

    backupRows.forEach((row) => {
      steps.push({
        key: `backup-${row.id}`,
        orderLabel: String(steps.length + 1),
        title: 'Backup API',
        api: apiDisplayLabel(row.api_provider),
        meta: `Priority ${row.priority ?? 100}`,
      });
    });

    if (formData.api_provider) {
      steps.push({
        key: editing ? `edit-${editing.id}` : 'draft-backup',
        orderLabel: String(steps.length + 1),
        title: editing ? 'Backup API (this rule)' : 'Backup API (new)',
        api: selectedApiLabel,
        meta: `Priority ${formData.priority ?? 100}${formData.enabled === false ? ' · paused' : ''}`,
        highlight: true,
      });
    }

    return steps;
  }, [
    formData.plan_id,
    formData.plan_type,
    formData.network,
    formData.api_provider,
    formData.priority,
    formData.enabled,
    selectedPlan,
    routingRules,
    dataSel,
    existingForSelectedPlan,
    editing,
    selectedApiLabel,
  ]);

  if (initialLoading) {
    return (
      <>
        <Helmet>
          <title>{general?.app_name ? `${general.app_name} - Data Failover` : 'Data Failover'}</title>
        </Helmet>
        <Container maxWidth={themeStretch ? false : 'xl'}>
          <CustomBreadcrumbs
            heading="Data Failover"
            links={[{ name: 'Dashboard', href: PATH_ADMIN.root }, { name: 'Data Failover' }]}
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
        <title>{general?.app_name ? `${general.app_name} - Data Failover` : 'Data Failover'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="Data Failover"
          links={[{ name: 'Dashboard', href: PATH_ADMIN.root }, { name: 'Data Failover' }]}
        />

        <Card sx={{ mt: 3 }}>
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'center' }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6">Backup API rules</Typography>
                <Typography variant="body2" color="text.secondary">
                  {rows.length} rule{rows.length === 1 ? '' : 's'} · up to {MAX_FAILOVERS_PER_PLAN} backups per plan
                </Typography>
              </Box>
              <Button
                variant="contained"
                fullWidth={isMobile}
                startIcon={<Iconify icon="eva:plus-fill" />}
                onClick={() => handleOpenDialog()}
              >
                Add backup API
              </Button>
            </Stack>

            <Alert severity="info" sx={{ mb: 3 }}>
              Each row is a <strong>backup API</strong> for one data plan. Purchases try{' '}
              <strong>API Routing first</strong>, then backups here (lowest priority number first).
            </Alert>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'stretch', sm: 'center' }}
              justifyContent="space-between"
              spacing={2}
              sx={{ mb: 2 }}
            >
              <TextField
                placeholder="Search network, plan, API…"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: { xs: '100%', sm: 280 } }}
              />
              <Stack direction="row" flexWrap="wrap" gap={1}>
                <Chip
                  size="small"
                  label={`Showing ${filtered.length}`}
                  variant="outlined"
                />
                <Chip
                  size="small"
                  color="success"
                  variant="outlined"
                  label={`${getStatusCount('active')} active`}
                />
                <Chip
                  size="small"
                  color="default"
                  variant="outlined"
                  label={`${getStatusCount('inactive')} paused`}
                />
              </Stack>
            </Stack>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
              <Tabs
                value={selectedNetwork}
                onChange={(_, value) => {
                  setSelectedNetwork(value);
                  setPage(0);
                }}
                variant="scrollable"
                scrollButtons="auto"
              >
                {FILTER_NETWORKS.map((network) => (
                  <Tab
                    key={network.value}
                    value={network.value}
                    label={`${network.label} (${getNetworkCount(network.value)})`}
                  />
                ))}
              </Tabs>
            </Box>

            <Tabs
              value={selectedStatus}
              onChange={(_, value) => {
                setSelectedStatus(value);
                setPage(0);
              }}
              sx={{ mb: 2 }}
            >
              {statusTabs.map((tab) => (
                <Tab key={tab.value} value={tab.value} label={`${tab.label} (${tab.count})`} />
              ))}
            </Tabs>
          </Box>

          <Box sx={{ px: 3, pb: 3 }}>
            {loading ? (
              <Skeleton variant="rectangular" height={360} />
            ) : filtered.length === 0 ? (
              <Alert severity="warning">
                {rows.length === 0
                  ? 'No backup rules yet. Click “Add backup API” to set which provider runs after routing fails.'
                  : 'No rules match your filters or search.'}
              </Alert>
            ) : (
              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{ overflowX: 'auto', borderRadius: 1.5 }}
              >
                <Table size={densePadding ? 'small' : 'medium'}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'background.neutral' }}>
                      <TableCell>
                        <Tooltip title="Mobile network for this data plan">
                          <Typography variant="subtitle2">Network</Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={{ minWidth: 200 }}>
                        <Tooltip title="Data bundle, plan type, and internal plan ID">
                          <Typography variant="subtitle2">Plan details</Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={{ minWidth: 140 }}>
                        <Tooltip title="Main API from routing table or Data Selection — runs first on purchase">
                          <Typography variant="subtitle2">Routing API (1st)</Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={{ minWidth: 130 }}>
                        <Tooltip title="Backup API on this row — runs if routing fails">
                          <Typography variant="subtitle2">Backup API</Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center" sx={{ minWidth: 110 }}>
                        <Tooltip title="Lower number = tried earlier among backups">
                          <Typography variant="subtitle2">Try order</Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center" sx={{ minWidth: 100 }}>
                        <Typography variant="subtitle2">Status</Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ minWidth: 96 }}>
                        <Typography variant="subtitle2">Actions</Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginated.map((rule, index) => {
                      const bundleLabel = resolvePlanBundleLabel(rule, planCatalogByNetwork);
                      const routing = resolveRowPrimaryRouting(
                        rule,
                        routingRules,
                        dataSel,
                        planCatalogByNetwork
                      );
                      const enabled = rowEnabled(rule);
                      const priority = rule.priority ?? 100;

                      return (
                        <TableRow
                          key={rule.id}
                          hover
                          sx={{
                            bgcolor: index % 2 === 0 ? 'background.paper' : 'background.neutral',
                            opacity: enabled ? 1 : 0.72,
                          }}
                        >
                          <TableCell>
                            <Chip label={rule.network} size="small" color="primary" variant="outlined" />
                          </TableCell>
                          <TableCell>
                            <Typography variant="subtitle2">{bundleLabel}</Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {rule.plan_type} · Plan ID {rule.plan_id}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={routing.api}
                              size="small"
                              color="primary"
                              variant="filled"
                              sx={{ maxWidth: '100%' }}
                            />
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                              {routing.source}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={apiDisplayLabel(rule.api_provider)}
                              size="small"
                              color="secondary"
                              variant="outlined"
                              sx={{ maxWidth: '100%' }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Typography variant="subtitle2">{priority}</Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {priorityOrderLabel(priority)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Stack alignItems="center" spacing={0.5}>
                              <Chip
                                label={enabled ? 'Active' : 'Paused'}
                                size="small"
                                color={enabled ? 'success' : 'default'}
                                variant={enabled ? 'filled' : 'outlined'}
                              />
                              <Tooltip title={enabled ? 'Pause this backup' : 'Enable this backup'}>
                                <Switch
                                  checked={enabled}
                                  disabled={togglingId === rule.id}
                                  onChange={() => handleToggleEnabled(rule)}
                                  size="small"
                                />
                              </Tooltip>
                            </Stack>
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Edit rule">
                              <IconButton size="small" color="primary" onClick={() => handleOpenDialog(rule)}>
                                <Iconify icon="eva:edit-fill" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete rule">
                              <IconButton
                                size="small"
                                color="error"
                                disabled={deleting === rule.id}
                                onClick={() => {
                                  setToDelete(rule);
                                  setDeleteOpen(true);
                                }}
                              >
                                <Iconify icon="eva:trash-2-fill" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {filtered.length > 0 && (
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
                spacing={1}
                sx={{ mt: 2 }}
              >
                <FormControlLabel
                  control={
                    <Switch
                      checked={densePadding}
                      onChange={(e) => setDensePadding(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Compact table rows"
                />
                <TablePagination
                  component="div"
                  count={filtered.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={(_, p) => setPage(p)}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[5, 10, 25]}
                />
              </Stack>
            )}
          </Box>
        </Card>

        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          fullScreen={isMobile}
          scroll="paper"
          PaperProps={{
            sx: { borderRadius: isMobile ? 0 : 2 },
          }}
        >
          <DialogTitle sx={{ pb: 1, px: { xs: 2, sm: 3 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1.5}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: 'primary.main',
                }}
              >
                <Iconify icon={editing ? 'eva:edit-fill' : 'eva:plus-fill'} width={22} />
              </Box>
              <Box>
                <Typography variant="h6">
                  {editing ? 'Edit backup API' : 'Add backup API'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Backup APIs run only when the main routing API fails for this plan.
                </Typography>
              </Box>
            </Stack>
          </DialogTitle>

          <Divider />

          <DialogContent sx={{ pt: 3, px: { xs: 2, sm: 3 } }}>
            <Stack spacing={3}>
              <Alert severity="info" icon={<Iconify icon="eva:info-outline" width={22} />}>
                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                  Purchase attempt order
                </Typography>
                <Typography variant="body2" component="div">
                  1. <strong>API Routing</strong> (main provider) → 2. <strong>Backup APIs</strong>{' '}
                  (this screen, lowest priority first) → 3. <strong>Data Selection</strong> (global default)
                </Typography>
              </Alert>

              {/* Step 1 — Plan */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                  Step 1 — Choose the data plan
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Network</InputLabel>
                      <Select
                        value={formData.network}
                        label="Network"
                        onChange={(e) => handleFormNetworkChange(e.target.value)}
                        disabled={!!editing || loadingPlans}
                      >
                        {NETWORKS.map((n) => (
                          <MenuItem key={n.value} value={n.value}>
                            {n.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    {loadingPlans ? (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minHeight: 40,
                          border: '1px dashed',
                          borderColor: 'divider',
                          borderRadius: 1,
                        }}
                      >
                        <CircularProgress size={22} />
                      </Box>
                    ) : (
                      <FormControl fullWidth size="small" required>
                        <InputLabel>Data plan</InputLabel>
                        <Select
                          value={formData.plan_id ? String(formData.plan_id) : ''}
                          label="Data plan"
                          onChange={(e) => handlePlanChange(e.target.value)}
                          disabled={!!editing}
                        >
                          <MenuItem value="" disabled>
                            <em>Select a plan…</em>
                          </MenuItem>
                          {availablePlans.map((plan) => (
                            <MenuItem key={plan.plan_id} value={String(plan.plan_id)}>
                              {formatPlanLabel(plan)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  </Grid>
                </Grid>

                {editing && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Network and plan cannot be changed when editing. Delete this rule and create a new one to
                    move it to another plan.
                  </Typography>
                )}

                {formData.plan_id > 0 && (
                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: alpha(theme.palette.grey[500], 0.08),
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Grid container spacing={1}>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Network
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {formData.network}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Bundle
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {selectedPlan
                            ? `${String(selectedPlan.plan_name ?? '').trim()}${String(selectedPlan.plan_size ?? '').trim()}`
                            : '—'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Plan type
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {formData.plan_type || '—'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Plan ID
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {formData.plan_id}
                        </Typography>
                      </Grid>
                    </Grid>

                    {!editing && (
                      <Typography
                        variant="caption"
                        color={atFailoverLimit ? 'error.main' : 'text.secondary'}
                        sx={{ mt: 1.5, display: 'block' }}
                      >
                        {existingForSelectedPlan.length} of {MAX_FAILOVERS_PER_PLAN} backup slots used for this
                        plan
                        {atFailoverLimit ? ' — remove one before adding another.' : '.'}
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>

              <Divider />

              {/* Step 2 — API */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                  Step 2 — Pick the backup API provider
                </Typography>
                <FormControl fullWidth size="small">
                  <InputLabel>Backup API</InputLabel>
                  <Select
                    value={formData.api_provider}
                    label="Backup API"
                    onChange={(e) => setFormData((p) => ({ ...p, api_provider: e.target.value }))}
                  >
                    {API_OPTIONS.map((o) => (
                      <MenuItem key={o.value} value={o.value}>
                        {o.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Do not pick the same API as routing unless you intend to retry it as a backup.
                </Typography>
              </Box>

              <Divider />

              {/* Step 3 — Priority */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                  Step 3 — Set try order (priority)
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                  {PRIORITY_PRESETS.map((preset) => (
                    <Chip
                      key={preset.value}
                      label={`${preset.label} (${preset.value})`}
                      onClick={() => setFormData((p) => ({ ...p, priority: preset.value }))}
                      color={formData.priority === preset.value ? 'primary' : 'default'}
                      variant={formData.priority === preset.value ? 'filled' : 'outlined'}
                      title={preset.hint}
                    />
                  ))}
                </Stack>
                <TextField
                  label="Priority number"
                  type="number"
                  fullWidth
                  size="small"
                  value={formData.priority ?? 100}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      priority: e.target.value === '' ? undefined : Math.max(1, Number(e.target.value)),
                    }))
                  }
                  helperText="Lower number = tried earlier. Use 10, 20, 30 for up to 3 backups."
                  inputProps={{ min: 1, max: 1000 }}
                />
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={!!formData.enabled}
                    onChange={(e) => setFormData((p) => ({ ...p, enabled: e.target.checked }))}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2">Rule is active</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Turn off to pause this backup without deleting it.
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', m: 0 }}
              />

              {purchasePreviewSteps.length > 0 && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'success.light',
                    bgcolor: alpha(theme.palette.success.main, 0.08),
                  }}
                >
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Purchase flow preview
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                    {formData.network} {planBundleLabel} ({formData.plan_type}) — top to bottom, first to last
                  </Typography>

                  <Stack spacing={1}>
                    {purchasePreviewSteps.map((step, index) => (
                      <Box key={step.key}>
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={1}
                          alignItems={{ xs: 'stretch', sm: 'center' }}
                          sx={{
                            p: 1.5,
                            borderRadius: 1,
                            bgcolor: step.highlight
                              ? alpha(theme.palette.primary.main, 0.1)
                              : 'background.paper',
                            border: '1px solid',
                            borderColor: step.highlight ? 'primary.light' : 'divider',
                          }}
                        >
                          <Chip
                            label={step.orderLabel}
                            size="small"
                            color={step.orderLabel === '1' ? 'primary' : step.highlight ? 'secondary' : 'default'}
                            sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, minWidth: 32 }}
                          />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {step.title}
                            </Typography>
                            <Typography variant="subtitle2" sx={{ wordBreak: 'break-word' }}>
                              {step.api}
                            </Typography>
                            {step.meta && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {step.meta}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                        {index < purchasePreviewSteps.length - 1 && (
                          <Box sx={{ display: 'flex', justifyContent: 'center', py: 0.5 }}>
                            <Iconify icon="eva:arrow-down-fill" width={18} sx={{ color: 'text.disabled' }} />
                          </Box>
                        )}
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
          </DialogContent>

          <Divider />

          <DialogActions
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              gap: 1,
              '& > :not(:first-of-type)': { ml: { xs: 0, sm: 1 } },
            }}
          >
            <Button onClick={handleCloseDialog} color="inherit" fullWidth={isMobile}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving || !formData.plan_id || atFailoverLimit}
              fullWidth={isMobile}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="eva:save-fill" />}
            >
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add backup'}
            </Button>
          </DialogActions>
        </Dialog>

        <ConfirmDialog
          open={deleteOpen}
          onClose={() => {
            setDeleteOpen(false);
            setToDelete(null);
          }}
          title="Delete backup API"
          content={
            toDelete ? (
              <Box>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  Remove this backup API rule? Purchases will skip it on the next attempt chain.
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'background.neutral',
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Stack spacing={0.5}>
                    <Typography variant="body2">
                      <strong>Network:</strong> {toDelete.network}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Plan:</strong> {resolvePlanBundleLabel(toDelete, planCatalogByNetwork)} ({toDelete.plan_type})
                    </Typography>
                    <Typography variant="body2">
                      <strong>Plan ID:</strong> {toDelete.plan_id}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Backup API:</strong> {toDelete.api_provider}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Priority:</strong> {toDelete.priority ?? 100}
                    </Typography>
                  </Stack>
                </Box>
              </Box>
            ) : null
          }
          action={
            <Button color="error" variant="contained" onClick={handleDelete} disabled={deleting !== null}>
              {deleting !== null ? 'Deleting…' : 'Delete'}
            </Button>
          }
        />
      </Container>
    </>
  );
}
