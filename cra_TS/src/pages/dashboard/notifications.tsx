import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

// @mui
import {
  Container,
  Typography,
  Card,
  Box,
  Stack,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Skeleton,
  Divider,
  Tabs,
  Tab,
} from '@mui/material';

// layouts
import DashboardLayout from '../../layouts/dashboard';

// components
import { useSettingsContext } from '../../components/settings';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import { useSnackbar } from '../../components/snackbar';
import Iconify from '../../components/iconify';

// routes
import { PATH_DASHBOARD } from '../../routes/paths';

// hooks
import { useSettings } from '../../hooks/useSettings';

// services
import { userNotificationsService, UserNotification } from '../../services/user-notifications';
import { matchesStatus } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

// dasboard layout 

// ----------------------------------------------------------------------

export default function NotificationsPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();

  // State
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<UserNotification[]>([]);
  const [currentTab, setCurrentTab] = useState('all');
  const [selectedNotification, setSelectedNotification] = useState<UserNotification | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);

  // Fetch user notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      const data = await userNotificationsService.getUserNotifications(userToken);
      setNotifications(data);
      setFilteredNotifications(data);
    } catch (error: any) {
      console.error('Error fetching notifications:', error);
      enqueueSnackbar(error.message || 'Failed to fetch notifications', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Filter notifications based on type
  useEffect(() => {
    let filtered = notifications;

    // Filter by type
    if (currentTab !== 'all') {
      filtered = filtered.filter(notification => {
        const type = userNotificationsService.getNotificationType(notification.message);
        return type.toLowerCase() === currentTab.toLowerCase();
      });
    }

    setFilteredNotifications(filtered);
  }, [notifications, currentTab]);

  // Handle view notification details
  const handleViewNotification = async (notification: UserNotification) => {
    console.log('🔍 [Notifications] handleViewNotification called with:', notification);
    console.log('🔍 [Notifications] Notification status:', notification.status);
    
    // Mark notification as read if it's unread
    if (matchesStatus(notification.status, '0')) {
      console.log('🔍 [Notifications] Notification is unread, calling API...');
      try {
        const userToken = localStorage.getItem('accessToken');
        console.log('🔍 [Notifications] User token:', userToken ? 'Found' : 'Not found');
        
        if (!userToken) {
          throw new Error('No access token found');
        }

        console.log('🔍 [Notifications] Calling markSingleAsRead with token and notification ID:', notification.id);
        await userNotificationsService.markSingleAsRead(userToken, notification.id);
        console.log('🔍 [Notifications] API call successful, updating local state...');
        
        // Update local state after successful API call
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, status: '1' } 
              : n
          )
        );
        setFilteredNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, status: '1' } 
              : n
          )
        );
        console.log('🔍 [Notifications] Local state updated successfully');
      } catch (error: any) {
        console.error('❌ [Notifications] Error marking notification as read:', error);
        enqueueSnackbar(error.message || 'Failed to mark notification as read', { variant: 'error' });
      }
    } else {
      console.log('🔍 [Notifications] Notification is already read, skipping API call');
    }
    
    setSelectedNotification(notification);
    setViewDialogOpen(true);
  };

  // Handle clear all notifications
  const handleClearAllNotifications = async () => {
    try {
      setClearLoading(true);
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('No access token found');
      }

      await userNotificationsService.clearAllNotifications(userToken);
      enqueueSnackbar('All notifications cleared successfully', { variant: 'success' });
      setClearDialogOpen(false);
      fetchNotifications(); // Refresh the list
    } catch (error: any) {
      console.error('Error clearing notifications:', error);
      enqueueSnackbar(error.message || 'Failed to clear notifications', { variant: 'error' });
    } finally {
      setClearLoading(false);
    }
  };

  // Get notification types for tabs
  const getNotificationTypes = () => {
    const types = new Set<string>();
    notifications.forEach(notification => {
      types.add(userNotificationsService.getNotificationType(notification.message));
    });
    return Array.from(types);
  };

  const notificationTypes = getNotificationTypes();

  // Get unread count
  const unreadCount = notifications.filter(n => matchesStatus(n.status, '0')).length;

  return (
    <>
      <Helmet>
        <title>Notifications | {general?.app_name || 'Dashboard'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Notifications"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Notifications' },
          ]}
          action={
              <Button
                variant="contained"
                color="error"
                startIcon={<Iconify icon="eva:trash-2-fill" />}
                onClick={() => setClearDialogOpen(true)}
                disabled={loading || notifications.length === 0}
              >
                Clear All
              </Button>
          }
        />

      

        {/* Filters */}
        <Card sx={{ mb: 3, p: 3 }}>
          {/* Tabs */}
          <Tabs value={currentTab} onChange={(e, newValue) => setCurrentTab(newValue)}>
            <Tab value="all" label={`ALL NOTIFICATION (${notifications.length})`} />
            {notificationTypes.map((type) => (
              <Tab 
                key={type} 
                value={type.toLowerCase()} 
                label={`${type.toUpperCase()} (${notifications.filter(n => 
                  userNotificationsService.getNotificationType(n.message) === type
                ).length})`} 
              />
            ))}
          </Tabs>
        </Card>

        {/* Notifications List */}
        <Card>
          {loading ? (
            <Box sx={{ p: 3 }}>
              <Stack spacing={2}>
                {[1, 2, 3, 4, 5].map((item) => (
                  <Stack key={item} direction="row" spacing={2} alignItems="center">
                    <Skeleton variant="circular" width={40} height={40} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Skeleton variant="text" width="60%" />
                      <Skeleton variant="text" width="40%" />
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Box>
          ) : filteredNotifications.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Iconify icon="eva:bell-off-fill" sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No notifications found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {notifications.length === 0 
                  ? 'You have no notifications yet'
                  : 'No notifications match your filters'
                }
              </Typography>
            </Box>
          ) : (
            <List>
              {filteredNotifications.map((notification, index) => {
                const notificationType = userNotificationsService.getNotificationType(notification.message);
                const notificationIcon = userNotificationsService.getNotificationIcon(notification.message);
                const notificationColor = userNotificationsService.getNotificationColor(notification.message);
                
                return (
                  <Box key={notification.id}>
                    <ListItem
                      button
                      onClick={() => handleViewNotification(notification)}
                      sx={{
                        cursor: 'pointer',
                        backgroundColor: index % 2 === 0 ? 'background.paper' : 'background.neutral',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <ListItemIcon>
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: `${notificationColor}15`,
                            color: notificationColor,
                          }}
                        >
                          <Iconify icon={notificationIcon} sx={{ fontSize: 20 }} />
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="subtitle2" fontWeight="bold">
                              {notificationType.toUpperCase()} NOTIFICATION
                            </Typography>
                            {matchesStatus(notification.status, '0') && (
                              <Chip 
                                label="NEW" 
                                size="small" 
                                color="warning" 
                                sx={{ fontSize: '0.75rem' }}
                              />
                            )}
                          </Stack>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              {notification.message}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {userNotificationsService.formatDate(notification.date)}
                            </Typography>
                          </Box>
                        }
                      />
                      <Tooltip title="View Details">
                        <IconButton size="small">
                          <Iconify icon="eva:eye-fill" />
                        </IconButton>
                      </Tooltip>
                    </ListItem>
                    {index < filteredNotifications.length - 1 && <Divider />}
                  </Box>
                );
              })}
            </List>
          )}
        </Card>

        {/* View Notification Dialog */}
        <Dialog
          open={viewDialogOpen}
          onClose={() => setViewDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Notification Details
            <IconButton
              onClick={() => setViewDialogOpen(false)}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Iconify icon="eva:close-fill" />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {selectedNotification && (
              <Stack spacing={3} sx={{ mt: 1 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Type
                  </Typography>
                  <Chip
                    label={userNotificationsService.getNotificationType(selectedNotification.message).toUpperCase()}
                    color="primary"
                    size="small"
                  />
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Message
                  </Typography>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedNotification.message}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Date
                  </Typography>
                  <Typography variant="body1">
                    {userNotificationsService.formatDate(selectedNotification.date)}
                  </Typography>
                </Box>

                {selectedNotification && matchesStatus(selectedNotification.status, '0') && (
                  <Alert severity="info">
                    This is an unread notification
                  </Alert>
                )}
              </Stack>
            )}
          </DialogContent>
        </Dialog>

        {/* Clear All Dialog */}
        <Dialog
          open={clearDialogOpen}
          onClose={() => setClearDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Clear All Notifications</DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ mb: 2 }}>
              This action will permanently delete all your notifications. This cannot be undone.
            </Alert>
            <Typography variant="body2" color="text.secondary">
              Are you sure you want to clear all {notifications.length} notifications?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setClearDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleClearAllNotifications}
              color="error"
              variant="contained"
              disabled={clearLoading}
              startIcon={clearLoading ? <CircularProgress size={16} /> : <Iconify icon="eva:trash-2-fill" />}
            >
              {clearLoading ? 'Clearing...' : 'Clear All'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
