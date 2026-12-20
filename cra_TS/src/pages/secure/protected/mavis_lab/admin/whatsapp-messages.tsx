import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';

// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// @mui
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Stack,
  Box,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Button,
  FormControl,
  FormControlLabel,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  useMediaQuery,
  Skeleton,
  InputAdornment,
  Tooltip,
  Paper,
  Switch,
  Chip as MuiChip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  CircularProgress,
} from '@mui/material';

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
import { 
  whatsappMessagesService, 
  WhatsAppMessage, 
  WhatsAppMessagesFilters 
} from '../../../../../services/admin/whatsapp-messages';

// ----------------------------------------------------------------------

export default function WhatsAppMessagesPage() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { user } = useAuthContext();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [total, setTotal] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [dense, setDense] = useState(false);
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<WhatsAppMessage | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [filters, setFilters] = useState<WhatsAppMessagesFilters>({
    phone: '',
    direction: '', // default to all directions to avoid hiding outgoing records
  });

  // Load WhatsApp messages
  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      if (!userToken) {
        setError('User authentication required');
        return;
      }

      const response = await whatsappMessagesService.getMessages(userToken, {
        ...filters,
        page: page + 1,
        per_page: rowsPerPage,
      });

      setMessages(response.messages);
      setTotal(response.pagination.total);
      setLastPage(response.pagination.last_page);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load WhatsApp messages');
      enqueueSnackbar(error.message || 'Failed to load WhatsApp messages', { 
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  }, [filters, page, rowsPerPage, enqueueSnackbar]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterChange = (key: keyof WhatsAppMessagesFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const handleRefresh = () => {
    loadMessages();
  };

  const getStatusColor = (status?: string | null) => {
    if (!status) return 'default';
    const value = status.toLowerCase();
    if (['sent', 'delivered', 'read', 'success'].includes(value)) return 'success';
    if (['processing', 'process', 'pending'].includes(value)) return 'warning';
    if (['failed', 'fail', 'error'].includes(value)) return 'error';
    return 'default';
  };

  const handleReplyClick = (message: WhatsAppMessage) => {
    setSelectedMessage(message);
    setReplyMessage('');
    setReplyDialogOpen(true);
  };

  const handleCloseReplyDialog = () => {
    setReplyDialogOpen(false);
    setSelectedMessage(null);
    setReplyMessage('');
  };

  const handleSendReply = async () => {
    if (!selectedMessage || !replyMessage.trim()) {
      enqueueSnackbar('Please enter a message', { variant: 'warning' });
      return;
    }

    try {
      setSending(true);
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      if (!userToken) {
        throw new Error('User authentication required');
      }

      await whatsappMessagesService.sendMessage(userToken, {
        to: selectedMessage.from_phone,
        message: replyMessage.trim(),
      });

      enqueueSnackbar('Message sent successfully', { 
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      handleCloseReplyDialog();
      
      // Refresh messages after a short delay to show the sent message
      setTimeout(() => {
        loadMessages();
      }, 1000);
      
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to send message', { 
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Helmet>
        <title> WhatsApp Messages | Admin Dashboard</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="WhatsApp Messages"
          links={[
            { name: 'Admin', href: PATH_ADMIN.root },
            { name: 'WhatsApp Messages' },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:refresh-fill" />}
              onClick={handleRefresh}
              disabled={loading}
            >
              Refresh
            </Button>
          }
        />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Filters */}
          <Grid item xs={12}>
            <Card sx={{ p: 3 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    placeholder="Search by phone number..."
                    value={filters.phone}
                    onChange={(e) => handleFilterChange('phone', e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify icon="eva:search-fill" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Direction</InputLabel>
                    <Select
                      value={filters.direction}
                      label="Direction"
                      onChange={(e) => handleFilterChange('direction', e.target.value)}
                    >
                      <MenuItem value="">All</MenuItem>
                      <MenuItem value="incoming">Incoming</MenuItem>
                      <MenuItem value="outgoing">Outgoing</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Card>
          </Grid>

          {/* Messages Table */}
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: 0 }}>
                <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
                  {loading ? (
                    <Stack spacing={2} sx={{ p: 3 }}>
                      {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} variant="rectangular" height={60} />
                      ))}
                    </Stack>
                  ) : messages.length === 0 ? (
                    <Box sx={{ p: 3 }}>
                      <Alert severity="info">No messages found</Alert>
                    </Box>
                  ) : (
                    <Table size={dense ? 'small' : 'medium'}>
                      <TableHead>
                        <TableRow>
                          <TableCell>From</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Type</TableCell>
                          <TableCell>Direction</TableCell>
                          <TableCell>Message</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Date / Time</TableCell>
                          <TableCell>Message ID</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {messages.map((message, index) => (
                          <TableRow
                            key={message.id}
                            hover
                            sx={{
                              backgroundColor: index % 2 === 0 ? 'background.paper' : 'background.neutral',
                              '&:hover': {
                                backgroundColor: 'action.hover',
                              },
                            }}
                          >
                            <TableCell>
                              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                {whatsappMessagesService.formatPhoneNumber(message.from_phone)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {message.from_name || 'Unknown'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={whatsappMessagesService.getMessageTypeLabel(message.message_type)}
                                color={whatsappMessagesService.getMessageTypeColor(message.message_type)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <MuiChip
                                label={message.direction || 'N/A'}
                                size="small"
                                color={message.direction === 'incoming' ? 'primary' : 'secondary'}
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1} alignItems="center">
                                {message.media_url && ['image', 'video', 'sticker'].includes(message.message_type) ? (
                                  <Stack direction="row" spacing={1.5} alignItems="center">
                                    <Box
                                      component="img"
                                      src={message.media_url}
                                      alt="Media"
                                      onClick={() => setImagePreview(message.media_url)}
                                      sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 1,
                                        objectFit: 'cover',
                                        cursor: 'pointer',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        '&:hover': { opacity: 0.8, boxShadow: 2 },
                                      }}
                                    />
                                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {message.message_content && message.message_content !== '[image]'
                                        ? message.message_content
                                        : '📷 Image'}
                                    </Typography>
                                  </Stack>
                                ) : (
                                  <Tooltip title={message.message_content || 'N/A'}>
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        maxWidth: message.direction === 'incoming' ? 280 : 320,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                      }}
                                    >
                                      {whatsappMessagesService.parseMessageContent(
                                        message.message_content,
                                        message.message_type
                                      )}
                                    </Typography>
                                  </Tooltip>
                                )}
                                {message.direction === 'incoming' && (
                                  <Tooltip title="Reply to this message">
                                    <IconButton
                                      size="small"
                                      color="primary"
                                      onClick={() => handleReplyClick(message)}
                                      sx={{ p: 0.5, ml: 'auto' }}
                                    >
                                      <Iconify icon="eva:message-circle-fill" width={20} />
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={message.status || 'N/A'}
                                size="small"
                                color={getStatusColor(message.status)}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {whatsappMessagesService.formatDate(message.whatsapp_timestamp || message.created_at)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                {message.message_id}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </TableContainer>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={2}
                  sx={{ p: 2 }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={dense}
                        onChange={(e) => setDense(e.target.checked)}
                      />
                    }
                    label="Dense padding"
                  />

                  <TablePagination
                    component="div"
                    count={total}
                    page={page}
                    onPageChange={handleChangePage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    rowsPerPageOptions={[25, 50, 100]}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Reply Dialog */}
        <Dialog 
          open={replyDialogOpen} 
          onClose={handleCloseReplyDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Iconify icon="eva:message-circle-fill" width={24} />
              <Typography variant="h6">Reply to Message</Typography>
            </Stack>
          </DialogTitle>
          <DialogContent>
            {selectedMessage && (
              <Stack spacing={3} sx={{ mt: 1 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    To:
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 'medium' }}>
                    {whatsappMessagesService.formatPhoneNumber(selectedMessage.from_phone)}
                  </Typography>
                  {selectedMessage.from_name && (
                    <Typography variant="body2" color="text.secondary">
                      {selectedMessage.from_name}
                    </Typography>
                  )}
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Original Message:
                  </Typography>
                  <Paper sx={{ p: 2, mt: 1, bgcolor: 'background.neutral' }}>
                    {selectedMessage.media_url && ['image', 'video', 'sticker'].includes(selectedMessage.message_type) && (
                      <Box
                        component="img"
                        src={selectedMessage.media_url}
                        alt="Attachment"
                        sx={{
                          maxWidth: '100%',
                          maxHeight: 300,
                          borderRadius: 1,
                          mb: selectedMessage.message_content ? 1.5 : 0,
                          cursor: 'pointer',
                        }}
                        onClick={() => setImagePreview(selectedMessage.media_url)}
                      />
                    )}
                    <Typography variant="body2">
                      {whatsappMessagesService.parseMessageContent(
                        selectedMessage.message_content,
                        selectedMessage.message_type
                      )}
                    </Typography>
                  </Paper>
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  label="Your Reply"
                  placeholder="Type your message here..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  disabled={sending}
                  helperText={`${replyMessage.length}/4096 characters`}
                  inputProps={{ maxLength: 4096 }}
                />
              </Stack>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseReplyDialog} disabled={sending}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSendReply}
              disabled={sending || !replyMessage.trim()}
              startIcon={sending ? <CircularProgress size={16} /> : <Iconify icon="eva:send-fill" />}
            >
              {sending ? 'Sending...' : 'Send'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Image Preview Lightbox */}
        <Dialog
          open={!!imagePreview}
          onClose={() => setImagePreview(null)}
          maxWidth="md"
          PaperProps={{ sx: { bgcolor: 'transparent', boxShadow: 'none', overflow: 'visible' } }}
        >
          <Box sx={{ position: 'relative' }}>
            <IconButton
              onClick={() => setImagePreview(null)}
              sx={{
                position: 'absolute',
                top: -40,
                right: 0,
                color: 'white',
                bgcolor: 'rgba(0,0,0,0.5)',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
              }}
            >
              <Iconify icon="eva:close-fill" width={24} />
            </IconButton>
            {imagePreview && (
              <Box
                component="img"
                src={imagePreview}
                alt="Preview"
                sx={{
                  maxWidth: '90vw',
                  maxHeight: '80vh',
                  borderRadius: 2,
                  objectFit: 'contain',
                }}
              />
            )}
          </Box>
        </Dialog>
      </Container>
    </>
  );
}

