import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { HiOutlineXMark, HiOutlineBellAlert } from 'react-icons/hi2';
import { isOn, type FlagValue } from '../../constants/statusFlags';

interface NotificationPopupProps {
  message: string;
  show: boolean;
  onClose: () => void;
  title?: string;
}

export default function NotificationPopup({ 
  message, 
  show, 
  onClose, 
  title = "Notification" 
}: NotificationPopupProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={show}
      onClose={onClose}
      maxWidth="xs"
      PaperProps={{
        sx: {
          borderRadius: 3,
          mx: 2,
          my: 2,
          minWidth: 280,
          maxWidth: 360,
          width: 'auto',
        }
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 2,
          px: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              color: 'white',
            }}
          >
            {HiOutlineBellAlert({ size: 16 })}
          </Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '1rem' }}>
            {title}
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: 'text.secondary',
            width: 28,
            height: 28,
            '&:hover': {
              bgcolor: 'action.hover',
            }
          }}
        >
          {HiOutlineXMark({ size: 16 })}
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ py: 2, px: 3 }}>
        <Typography
          variant="body2"
          sx={{
            textAlign: 'center',
            lineHeight: 1.5,
            color: 'text.primary',
            fontSize: '0.9rem'
          }}
        >
          {message}
        </Typography>
      </DialogContent>

      {/* Actions */}
      <DialogActions
        sx={{
          px: 3,
          pb: 2,
          pt: 0,
          justifyContent: 'center',
        }}
      >
        <Button
          onClick={onClose}
          variant="contained"
          size="medium"
          sx={{
            minWidth: 80,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            py: 0.75,
          }}
        >
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function hashMessage(message: string): string {
  let h = 0;
  for (let i = 0; i < message.length; i += 1) {
    h = (Math.imul(31, h) + message.charCodeAt(i)) % 2147483647;
  }
  return Math.abs(h).toString(36);
}

// Hook to manage notification popup state
export function useNotificationPopup() {
  const [showNotification, setShowNotification] = useState(false);

  // Show once per browser session per unique message
  const checkAndShowNotification = (notifShow: unknown, message: string) => {
    const sessionKey = `notification_shown_session_${hashMessage(message)}`;
    const shownInSession = sessionStorage.getItem(sessionKey);
    const plainText = message.replace(/<[^>]*>/g, '').trim();

    // Accept 1 / "1" / true from API (was broken: only string "1")
    if (isOn(notifShow as FlagValue) && plainText && !shownInSession) {
      setShowNotification(true);
    }
  };

  const closeNotification = (message?: string) => {
    setShowNotification(false);
    if (message) {
      const sessionKey = `notification_shown_session_${hashMessage(message)}`;
      sessionStorage.setItem(sessionKey, 'true');
    }
  };

  return {
    showNotification,
    checkAndShowNotification,
    closeNotification,
  };
}
