import { noCase } from 'change-case';
import { useState } from 'react';
// react-router-dom
import { useNavigate } from 'react-router-dom';
// @mui
import {
  Box,
  Stack,
  List,
  Badge,
  Button,
  Avatar,
  Tooltip,
  Divider,
  IconButton,
  Typography,
  ListItemText,
  ListSubheader,
  ListItemAvatar,
  ListItemButton,
  CircularProgress,
} from '@mui/material';
// utils
import { fToNow } from '../../../utils/formatTime';
// hooks
import { useNotifications } from '../../../hooks/useNotifications';
// auth
import { useAuthContext } from '../../../auth/useAuthContext';
// services
import notificationApi, { UserNotification } from '../../../services/user/notifications';
// components
import Iconify from '../../../components/iconify';
import Scrollbar from '../../../components/scrollbar';
import MenuPopover from '../../../components/menu-popover';
import { IconButtonAnimate } from '../../../components/animate';

// ----------------------------------------------------------------------

export default function NotificationsPopover() {
  const { user } = useAuthContext();
  const navigate = useNavigate();

  const renderNotificationContent = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
          <CircularProgress size={24} />
        </Box>
      );
    }

    if (error) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="error">
            {error}
          </Typography>
          <Button size="small" onClick={refreshNotifications} sx={{ mt: 1 }}>
            Retry
          </Button>
        </Box>
      );
    }

    if (notifications.length === 0) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No notifications yet
          </Typography>
        </Box>
      );
    }

    return (
      <List
        disablePadding
        subheader={
          <ListSubheader disableSticky sx={{ py: 1, px: 2.5, typography: 'overline' }}>
            Recent
          </ListSubheader>
        }
      >
        {notifications.slice(0, 5).map((notification) => (
          <NotificationItem key={notification.id} notification={notification} />
        ))}
      </List>
    );
  };
  
  const {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    markAllAsRead,
    clearAllNotifications
  } = useNotifications();

  const [openPopover, setOpenPopover] = useState<HTMLElement | null>(null);

  const totalUnRead = unreadCount;

  const handleOpenPopover = (event: React.MouseEvent<HTMLElement>) => {
    setOpenPopover(event.currentTarget);
  };

  const handleClosePopover = () => {
    setOpenPopover(null);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  return (
    <>
      <IconButtonAnimate
        color={openPopover ? 'primary' : 'default'}
        onClick={handleOpenPopover}
        sx={{ width: 40, height: 40 }}
      >
        <Badge badgeContent={totalUnRead} color="error">
          <Iconify icon="mdi:bell" width={24} />
        </Badge>
      </IconButtonAnimate>

      <MenuPopover open={openPopover} onClose={handleClosePopover} sx={{ width: 360, p: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', py: 2, px: 2.5 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">Notifications</Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              You have {totalUnRead} unread messages
            </Typography>
          </Box>

          {totalUnRead > 0 && (
            <Tooltip title=" Mark all as read">
              <IconButton color="primary" onClick={handleMarkAllAsRead}>
                <Iconify icon="eva:done-all-fill" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Scrollbar sx={{ height: { xs: 340, sm: 'auto' } }}>
          {renderNotificationContent()}
        </Scrollbar>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Box sx={{ p: 1 }}>
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              disableRipple
              onClick={() => {
                handleClosePopover();
                navigate('/dashboard/notifications');
              }}
            >
              View All
            </Button>
            {notifications.length > 0 && (
              <Button
                variant="outlined"
                color="error"
                onClick={clearAllNotifications}
                disabled={loading}
                sx={{ minWidth: 'auto', px: 2 }}
              >
                Clear
              </Button>
            )}
          </Stack>
        </Box>
      </MenuPopover>
    </>
  );
}

// ----------------------------------------------------------------------

function NotificationItem({ notification }: { notification: UserNotification }) {
  const { avatar, title } = renderContent(notification);

  return (
    <ListItemButton
      sx={{
        py: 1.5,
        px: 2.5,
        mt: '1px',
        ...(notification.isUnRead && {
          bgcolor: 'action.selected',
        }),
      }}
    >
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: 'background.neutral' }}>{avatar}</Avatar>
      </ListItemAvatar>

      <ListItemText
        disableTypography
        primary={title}
        secondary={
          <Stack direction="row" sx={{ mt: 0.5, typography: 'caption', color: 'text.disabled' }}>
            <Iconify icon="eva:clock-fill" width={16} sx={{ mr: 0.5 }} />
            <Typography variant="caption">{notificationApi.formatTime(notification.createdAt)}</Typography>
          </Stack>
        }
      />
    </ListItemButton>
  );
}

// ----------------------------------------------------------------------

function renderContent(notification: UserNotification) {
  const title = (
    <Typography variant="subtitle2">
      {notification.title}
      <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
        &nbsp; {notification.message}
      </Typography>
    </Typography>
  );

  // Get icon based on notification type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <Iconify icon="eva:checkmark-circle-2-fill" sx={{ color: 'success.main' }} />;
      case 'warning':
        return <Iconify icon="eva:alert-triangle-fill" sx={{ color: 'warning.main' }} />;
      case 'error':
        return <Iconify icon="eva:close-circle-fill" sx={{ color: 'error.main' }} />;
      case 'info':
      default:
        return <Iconify icon="eva:info-fill" sx={{ color: 'info.main' }} />;
    }
  };

  return {
    avatar: notification.avatar ?
      <img alt={notification.title} src={notification.avatar} /> :
      getNotificationIcon(notification.type),
    title,
  };
}
