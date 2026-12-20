import { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Container,
  Typography,
  Card,
  Box,
  Stack,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Skeleton,
  TablePagination,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  InputAdornment,
  useMediaQuery,
  Divider,
  alpha,
} from '@mui/material';
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import { PATH_ADMIN } from '../../../../../routes/paths';
import { useSettings } from '../../../../../hooks/useSettings';
import { userRequestsService, UserRequest } from '../../../../../services/admin/user-requests';

// ----------------------------------------------------------------------

export default function UserRequestsPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useMediaQuery('(max-width:900px)');

  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<UserRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTab, setCurrentTab] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState<UserRequest | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);
  const [densePadding, setDensePadding] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const data = await userRequestsService.getUserRequests(userToken);
      setRequests(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch user requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    let filtered = requests;

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(
        (request) =>
          request.username?.toLowerCase().includes(q) ||
          request.title?.toLowerCase().includes(q) ||
          request.message?.toLowerCase().includes(q) ||
          request.transid?.toLowerCase().includes(q)
      );
    }

    if (currentTab !== 'all') {
      filtered = filtered.filter((request) => {
        switch (currentTab) {
          case 'pending':
            return userRequestsService.isPending(request.status);
          case 'completed':
            return userRequestsService.isCompleted(request.status);
          case 'failed':
            return userRequestsService.isFailed(request.status);
          case 'cancelled':
            return userRequestsService.isCancelled(request.status);
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [requests, searchTerm, currentTab]);

  useEffect(() => {
    setPage(0);
  }, [searchTerm, currentTab]);

  const paginatedRequests = filteredRequests.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleViewRequest = (request: UserRequest) => {
    setSelectedRequest(request);
    setViewDialogOpen(true);
  };

  const handleClearAllRequests = async () => {
    try {
      setClearLoading(true);
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      await userRequestsService.clearAllRequests(userToken);
      enqueueSnackbar('All requests cleared successfully', { variant: 'success' });
      setClearDialogOpen(false);
      fetchRequests();
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to clear requests', { variant: 'error' });
    } finally {
      setClearLoading(false);
    }
  };

  const statusChip = (status: UserRequest['status']) => (
    <Chip
      label={userRequestsService.getStatusLabel(status)}
      color={userRequestsService.getStatusColor(status)}
      size="small"
      variant="outlined"
      sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
    />
  );

  const renderMobileCard = (request: UserRequest) => {
    const expanded = expandedId === request.id;

    return (
      <Card
        key={request.id}
        sx={{
          p: 2,
          border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.12)}`,
          boxShadow: 'none',
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          onClick={() => setExpandedId(expanded ? null : request.id)}
          sx={{ cursor: 'pointer' }}
        >
          <Avatar
            src={request.profile_image?.startsWith('http') ? request.profile_image : undefined}
            sx={{
              width: 36,
              height: 36,
              bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
              color: 'primary.main',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {(request.username || 'U').charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap>
              {request.username || 'Unknown'}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {request.title}
            </Typography>
          </Box>
          {statusChip(request.status)}
          <Iconify
            icon={expanded ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'}
            width={18}
          />
        </Stack>

        {expanded && (
          <Stack spacing={1.25} sx={{ mt: 2 }}>
            <Divider />
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
              {request.message}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {userRequestsService.formatDate(request.date)}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Iconify icon="eva:eye-fill" />}
              onClick={() => handleViewRequest(request)}
              sx={{ alignSelf: 'flex-start' }}
            >
              View details
            </Button>
          </Stack>
        )}
      </Card>
    );
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - User Requests` : 'User Requests'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="User Requests"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'User Requests' },
          ]}
          action={
            <Button
              variant="contained"
              color="error"
              startIcon={<Iconify icon="eva:trash-2-fill" />}
              onClick={() => setClearDialogOpen(true)}
              disabled={loading || requests.length === 0}
            >
              Clear All
            </Button>
          }
        />

        {error && (
          <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Card
          sx={{
            mb: 2.5,
            p: { xs: 2, sm: 2.5 },
            border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.12)}`,
            background: (t) =>
              `linear-gradient(90deg, ${alpha(t.palette.primary.main, 0.06)} 0%, ${alpha(
                t.palette.secondary.main,
                0.04
              )} 55%, transparent 100%)`,
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search username, title, message…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" width={18} sx={{ color: 'primary.light' }} />
                </InputAdornment>
              ),
              endAdornment: searchTerm ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchTerm('')}>
                    <Iconify icon="eva:close-fill" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />

          <Tabs
            value={currentTab}
            onChange={(_, value) => setCurrentTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mt: 1.5, minHeight: 40, '& .MuiTab-root': { minHeight: 40, py: 1 } }}
          >
            <Tab value="all" label="All" />
            <Tab value="pending" label="Pending" />
            <Tab value="completed" label="Completed" />
            <Tab value="failed" label="Failed" />
            <Tab value="cancelled" label="Cancelled" />
          </Tabs>
        </Card>

        {isMobile ? (
          <Stack spacing={2}>
            {loading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={88} />)
            ) : paginatedRequests.length === 0 ? (
              <Card sx={{ p: 4, textAlign: 'center', border: (t) => `1px solid ${t.palette.divider}` }}>
                <Typography variant="subtitle1">
                  {requests.length > 0 ? 'No requests match your filters' : 'No user requests found'}
                </Typography>
              </Card>
            ) : (
              paginatedRequests.map(renderMobileCard)
            )}
            <TablePagination
              rowsPerPageOptions={[10, 25, 50]}
              component="div"
              count={filteredRequests.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
            />
          </Stack>
        ) : (
          <Card
            sx={{
              border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.1)}`,
              overflow: 'hidden',
            }}
          >
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size={densePadding ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    {['User', 'Title', 'Message', 'Status', 'Date', ''].map((label) => (
                      <TableCell
                        key={label || 'actions'}
                        sx={{
                          fontWeight: 700,
                          bgcolor: (t) => alpha(t.palette.primary.main, 0.05),
                        }}
                      >
                        {label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <TableRow key={index}>
                        {Array.from({ length: 6 }).map((__, j) => (
                          <TableCell key={j}>
                            <Skeleton width={j === 0 ? 120 : 80} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : paginatedRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                        <Typography variant="subtitle1">
                          {requests.length > 0
                            ? 'No requests match your filters'
                            : 'No user requests found'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedRequests.map((request, index) => (
                      <TableRow
                        key={request.id}
                        hover
                        sx={{
                          bgcolor: (t) =>
                            index % 2 === 0 ? 'transparent' : alpha(t.palette.primary.main, 0.02),
                          '&:last-of-type td': { borderBottom: 0 },
                        }}
                      >
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar
                              src={
                                request.profile_image?.startsWith('http')
                                  ? request.profile_image
                                  : undefined
                              }
                              sx={{
                                width: 32,
                                height: 32,
                                bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
                                color: 'primary.main',
                                fontWeight: 700,
                                fontSize: 13,
                              }}
                            >
                              {(request.username || 'U').charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography variant="subtitle2" noWrap>
                              {request.username || 'Unknown'}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 180 }}>
                            {request.title}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 260 }} color="text.secondary">
                            {request.message}
                          </Typography>
                        </TableCell>
                        <TableCell>{statusChip(request.status)}</TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {userRequestsService.formatDate(request.date)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="View details">
                            <IconButton size="small" onClick={() => handleViewRequest(request)}>
                              <Iconify icon="eva:eye-fill" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                px: 2,
                py: 1,
                borderTop: 1,
                borderColor: 'divider',
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={densePadding}
                    onChange={(e) => setDensePadding(e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2" color="text.secondary">
                    Dense
                  </Typography>
                }
                sx={{ ml: 0 }}
              />
              <TablePagination
                rowsPerPageOptions={[10, 25, 50, 100]}
                component="div"
                count={filteredRequests.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
              />
            </Box>
          </Card>
        )}

        <Dialog
          open={viewDialogOpen}
          onClose={() => setViewDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ pr: 6 }}>
            Request Details
            <IconButton
              onClick={() => setViewDialogOpen(false)}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Iconify icon="eva:close-fill" />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {selectedRequest && (
              <Stack spacing={2.5} sx={{ mt: 0.5 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar
                    src={
                      selectedRequest.profile_image?.startsWith('http')
                        ? selectedRequest.profile_image
                        : undefined
                    }
                    sx={{
                      width: 44,
                      height: 44,
                      bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
                      color: 'primary.main',
                      fontWeight: 700,
                    }}
                  >
                    {(selectedRequest.username || 'U').charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={700}>
                      {selectedRequest.username}
                    </Typography>
                    {statusChip(selectedRequest.status)}
                  </Box>
                </Stack>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Title
                  </Typography>
                  <Typography variant="body1">{selectedRequest.title}</Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Message
                  </Typography>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedRequest.message}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Date
                  </Typography>
                  <Typography variant="body1">
                    {userRequestsService.formatDate(selectedRequest.date)}
                  </Typography>
                </Box>

                {selectedRequest.transid && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Transaction ID
                    </Typography>
                    <Typography variant="body2" fontFamily="monospace">
                      {selectedRequest.transid}
                    </Typography>
                  </Box>
                )}
              </Stack>
            )}
          </DialogContent>
        </Dialog>

        <Dialog
          open={clearDialogOpen}
          onClose={() => setClearDialogOpen(false)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle>Clear All Requests</DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ mb: 2 }}>
              This permanently deletes all user requests and cannot be undone.
            </Alert>
            <Typography variant="body2" color="text.secondary">
              Clear all {requests.length} request{requests.length === 1 ? '' : 's'}?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleClearAllRequests}
              color="error"
              variant="contained"
              disabled={clearLoading}
              startIcon={
                clearLoading ? <CircularProgress size={16} /> : <Iconify icon="eva:trash-2-fill" />
              }
            >
              {clearLoading ? 'Clearing…' : 'Clear All'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
