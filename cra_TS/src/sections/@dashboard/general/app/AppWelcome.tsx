import React from 'react';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Typography,
  CardProps,
  Stack,
  Box,
  Button,
  Avatar,
} from '@mui/material';
import Iconify from '../../../../components/iconify';

// ----------------------------------------------------------------------

interface Props extends CardProps {
  greeting: string;
  userName: string;
  subtitle?: string;
  needsVerification?: boolean;
  verifyHref?: string;
  actions?: React.ReactNode;
  img?: React.ReactNode;
}

function greetingIcon(greeting: string): string {
  const g = greeting.toLowerCase();
  if (g.includes('morning')) return '☀️';
  if (g.includes('evening')) return '🌙';
  return '🌤️';
}

export default function AppWelcome({
  greeting,
  userName,
  subtitle = 'Ready to explore your dashboard?',
  needsVerification = false,
  verifyHref = '/dashboard/user/kyc',
  actions,
  img,
  sx,
  ...other
}: Props) {
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const gold = theme.palette.secondary.main;
  const goldDark = theme.palette.secondary.dark;

  return (
    <Box
      {...other}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 3,
        height: '100%',
        minHeight: { xs: 'auto', xl: 320 },
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: 'stretch',
        bgcolor: 'background.paper',
        border: `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
        boxShadow: (t) =>
          t.palette.mode === 'light'
            ? '0 2px 16px rgba(145, 158, 171, 0.16)'
            : '0 2px 16px rgba(0, 0, 0, 0.35)',
        ...sx,
      }}
    >
      {/* Gold accent bar */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          bgcolor: gold,
          zIndex: 2,
        }}
      />

      <Stack
        flexGrow={1}
        justifyContent="center"
        spacing={{ xs: 1.25, md: 2 }}
        sx={{
          p: { xs: 2, md: 3.5 },
          py: { xs: 2.25, md: 4 },
          pl: { xs: 2.5, md: 4 },
          pr: { md: 2 },
          zIndex: 1,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Avatar
            sx={{
              width: { xs: 38, md: 44 },
              height: { xs: 38, md: 44 },
              bgcolor: alpha(gold, 0.16),
              fontSize: { xs: '1.15rem', md: '1.35rem' },
            }}
          >
            {greetingIcon(greeting)}
          </Avatar>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                lineHeight: 1.3,
                color: 'text.primary',
                fontSize: { xs: '1rem', sm: '1.35rem' },
              }}
            >
              Good {greeting},{' '}
              <Box component="span" sx={{ color: primary, fontWeight: 800 }}>
                {userName}!
              </Box>
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
              {subtitle}
            </Typography>
          </Box>
        </Stack>

        {needsVerification && (
          <Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1, maxWidth: 420 }}>
              Complete your account verification to unlock full access to the platform.
            </Typography>
            <Button
              variant="contained"
              href={verifyHref}
              startIcon={<Iconify icon="mdi:shield-check" width={22} />}
              sx={{
                bgcolor: gold,
                color: theme.palette.secondary.contrastText,
                fontWeight: 700,
                textTransform: 'none',
                borderRadius: 2,
                minWidth: { xs: '100%', sm: 220 },
                px: { xs: 3, md: 4 },
                py: { xs: 1.15, md: 1.35 },
                fontSize: { xs: '0.9rem', md: '0.95rem' },
                boxShadow: `0 4px 14px ${alpha(gold, 0.4)}`,
                '&:hover': {
                  bgcolor: goldDark,
                  color: '#FFFFFF',
                  boxShadow: `0 6px 18px ${alpha(gold, 0.45)}`,
                },
              }}
            >
              Verify Account
            </Button>
          </Box>
        )}

        {actions && (
          <Stack direction="row" flexWrap="wrap" gap={1} sx={{ pt: needsVerification ? 0.5 : 0 }}>
            {actions}
          </Stack>
        )}
      </Stack>

      {img && (
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-end', md: 'center' },
            justifyContent: { xs: 'center', md: 'flex-end' },
            flexShrink: 0,
            px: { xs: 1.25, md: 3 },
            pb: { xs: 1.25, md: 0 },
            pt: { xs: 0, md: 1 },
            zIndex: 1,
          }}
        >
          {img}
        </Box>
      )}

      <Box
        sx={{
          position: 'absolute',
          top: -36,
          right: -36,
          width: 140,
          height: 140,
          borderRadius: '50%',
          bgcolor: alpha(gold, 0.1),
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -48,
          right: 80,
          width: 100,
          height: 100,
          borderRadius: '50%',
          bgcolor: alpha(primary, 0.06),
          pointerEvents: 'none',
        }}
      />
    </Box>
  );
}
