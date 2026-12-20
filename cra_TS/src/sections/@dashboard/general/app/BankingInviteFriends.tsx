// react
import { useMemo } from 'react';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import { Box, Stack, Typography, Button, BoxProps, Chip, InputBase } from '@mui/material';
// components
import Iconify from '../../../../components/iconify';
import { useSnackbar } from '../../../../components/snackbar';
// hooks
import { useSettings } from '../../../../hooks/useSettings';

// ----------------------------------------------------------------------

interface Props extends BoxProps {
  title?: string;
  price?: string;
  description?: string;
  referralLink?: string;
  userToken?: string;
}

export default function BankingInviteFriends({
  price = '1%',
  title = 'Invite Friends & Earn',
  description,
  referralLink = '',
  sx,
  ...other
}: Props) {
  const theme = useTheme();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const commission = useMemo(() => String(price || '1%').replace(/\s+/g, ''), [price]);
  const appName = general?.app_name || 'fortuderatelecom';

  const resolvedDescription =
    description ||
    `Earn ${commission} of your friend's first deposit when they register on ${appName} using your referral link.`;

  const handleCopyLink = async () => {
    if (!referralLink) {
      enqueueSnackbar('No referral link available', { variant: 'error' });
      return;
    }

    if (navigator?.clipboard) {
      try {
        await navigator.clipboard.writeText(referralLink);
        enqueueSnackbar('Referral link copied successfully!', { variant: 'success' });
        return;
      } catch (err) {
        console.warn('Clipboard API failed, trying fallback:', err);
      }
    }

    try {
      const textArea = document.createElement('textarea');
      textArea.value = referralLink;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        enqueueSnackbar('Referral link copied successfully!', { variant: 'success' });
      } else {
        throw new Error('execCommand failed');
      }
    } catch (err) {
      console.error('Copy failed:', err);
      enqueueSnackbar('Failed to copy link. Please copy manually.', { variant: 'error' });
    }
  };

  return (
    <Box
      {...other}
      sx={{
        width: 1,
        position: 'relative',
        overflow: 'hidden',
        bgcolor: 'background.paper',
        borderRadius: 3,
        p: { xs: 2.5, sm: 3 },
        boxShadow: (t) =>
          t.palette.mode === 'light'
            ? '0 2px 16px rgba(145, 158, 171, 0.16)'
            : '0 2px 16px rgba(0, 0, 0, 0.35)',
        border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        ...sx,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          bgcolor: 'secondary.main',
        }}
      />
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 1.5 }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              flexShrink: 0,
            }}
          >
            <Iconify icon="mdi:account-group" width={22} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: 'primary.main',
              fontSize: { xs: '1rem', sm: '1.125rem' },
            }}
          >
            {title}
          </Typography>
        </Stack>

        <Chip
          icon={<Iconify icon="mdi:wallet-outline" width={16} />}
          label={`Earn ${commission} Commission`}
          size="small"
          sx={{
            height: 28,
            fontWeight: 600,
            fontSize: '0.75rem',
            color: 'primary.main',
            bgcolor: alpha(theme.palette.primary.main, 0.08),
            border: `1px solid ${alpha(theme.palette.primary.main, 0.28)}`,
            '& .MuiChip-icon': { color: 'primary.main', ml: 0.75 },
          }}
        />
      </Stack>

      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          mb: 2.5,
          maxWidth: 720,
          lineHeight: 1.6,
        }}
      >
        {resolvedDescription.includes(appName) ? (
          <>
            {resolvedDescription.split(appName)[0]}
            <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {appName}
            </Box>
            {resolvedDescription.split(appName)[1]}
          </>
        ) : (
          resolvedDescription
        )}
      </Typography>

      <Box
        sx={{
          p: { xs: 1.75, sm: 2.25 },
          borderRadius: 2,
          bgcolor: alpha(theme.palette.primary.main, 0.06),
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mb: 1,
            fontWeight: 600,
            color: 'text.secondary',
            letterSpacing: 0.2,
          }}
        >
          Your Unique Referral Link
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems="stretch">
          <InputBase
            readOnly
            value={referralLink}
            fullWidth
            sx={{
              px: 1.75,
              py: 1.1,
              borderRadius: 1.5,
              bgcolor: 'background.paper',
              border: `1px solid ${alpha(theme.palette.grey[500], 0.2)}`,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              color: 'text.primary',
              minHeight: 44,
            }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleCopyLink}
            startIcon={<Iconify icon="mdi:content-copy" width={18} />}
            sx={{
              flexShrink: 0,
              minWidth: { xs: '100%', sm: 140 },
              height: 44,
              borderRadius: 1.5,
              textTransform: 'none',
              fontWeight: 700,
              boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.28)}`,
            }}
          >
            Copy Link
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
