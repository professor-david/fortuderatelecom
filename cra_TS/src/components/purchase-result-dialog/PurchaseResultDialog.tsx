import { useMemo, useState, ReactNode } from 'react';
// @mui
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
// components
import Iconify from '../iconify';
// hooks
import useCopyToClipboard from '../../hooks/useCopyToClipboard';
// utils (shared with voucher cards)
import { buildHowToLoad } from '../../sections/@dashboard/invoice/card/CardDisplay';
//
import { PurchaseResultDialogProps, PurchaseResultType } from './types';

// ----------------------------------------------------------------------

const STATUS: Record<
  PurchaseResultType,
  {
    color: 'success' | 'warning' | 'error';
    icon: string;
    defaultTitle: string;
    defaultSubtitle: string;
    cta: string;
  }
> = {
  success: {
    color: 'success',
    icon: 'eva:checkmark-circle-2-fill',
    defaultTitle: 'Purchase Successful',
    defaultSubtitle: 'Your purchase has been completed',
    cta: 'Done',
  },
  processing: {
    color: 'warning',
    icon: 'eva:clock-fill',
    defaultTitle: 'Processing',
    defaultSubtitle: 'Your purchase is being processed',
    cta: 'Got It',
  },
  error: {
    color: 'error',
    icon: 'eva:close-circle-fill',
    defaultTitle: 'Purchase Failed',
    defaultSubtitle: 'There was an issue with your purchase',
    cta: 'Try Again',
  },
};

function isInvalidTransactionPin(message?: string) {
  return (message || '').toLowerCase().includes('invalid transaction pin');
}

function MetaCell({ label, value }: { label: string; value: ReactNode }) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', lineHeight: 1.2 }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ fontWeight: 600, color: 'text.primary', wordBreak: 'break-all', lineHeight: 1.35 }}
      >
        {value}
      </Typography>
    </Box>
  );
}

// ----------------------------------------------------------------------

export default function PurchaseResultDialog({
  open,
  onClose,
  type,
  message,
  subtitle,
  title,
  details,
  formatAmount,
  onResetPin,
  secondaryAction,
}: PurchaseResultDialogProps) {
  const status = STATUS[type];
  const { copy } = useCopyToClipboard();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const howToLoad = useMemo(() => {
    if (!details?.load_pin) return null;
    const line = buildHowToLoad(details.load_pin, details.pin);
    return line?.replace(/^How to load:\s*/i, '') || null;
  }, [details?.load_pin, details?.pin]);

  const qtyLabel = details?.quantityLabel || 'Card';
  const showPinReset = type === 'error' && isInvalidTransactionPin(message) && !!onResetPin;
  const showDetails = type === 'success' && !!details?.pin;

  const handleCopy = async (key: string, value?: string) => {
    if (!value) return;
    const ok = await copy(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const amountDisplay =
    details?.amount !== undefined && details?.amount !== null && details?.amount !== ''
      ? formatAmount
        ? formatAmount(details.amount)
        : String(details.amount)
      : null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          boxShadow: (theme) => theme.customShadows?.dialog || theme.shadows[24],
        },
      }}
    >
      {/* Compact status header */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          px: 2.5,
          pt: 2.25,
          pb: 1.5,
          background: (theme) =>
            `linear-gradient(90deg, ${alpha(theme.palette[status.color].main, 0.1)} 0%, transparent 100%)`,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: (theme) => alpha(theme.palette[status.color].main, 0.14),
            color: `${status.color}.main`,
          }}
        >
          <Iconify icon={status.icon} width={24} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {title || status.defaultTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {subtitle || status.defaultSubtitle}
          </Typography>
        </Box>
      </Stack>

      <DialogContent sx={{ px: 2.5, pt: 1, pb: 0.5 }}>
        {message && !showDetails && (
          <Box
            sx={{
              px: 1.75,
              py: 1.5,
              borderRadius: 1.5,
              bgcolor: 'background.neutral',
            }}
          >
            <Typography
              variant="body2"
              sx={{
                textAlign: 'center',
                color: 'text.primary',
                lineHeight: 1.55,
                fontWeight: 500,
              }}
            >
              {message}
            </Typography>
          </Box>
        )}

        {showPinReset && (
          <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: 'text.secondary', mt: 1 }}>
            Forgot your PIN? Reset it from account settings.
          </Typography>
        )}

        {showDetails && (
          <Stack spacing={1.25}>
            <Box
              sx={{
                px: 1.5,
                py: 1.25,
                borderRadius: 1.5,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
                border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                textAlign: 'center',
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: 'text.disabled', letterSpacing: 0.5, textTransform: 'uppercase' }}
              >
                {qtyLabel} PIN
              </Typography>
              <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.25}>
                <Typography
                  sx={{
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    letterSpacing: 1.2,
                    color: 'primary.main',
                    lineHeight: 1.3,
                  }}
                >
                  {details.pin}
                </Typography>
                <Tooltip title={copiedKey === 'pin' ? 'Copied' : 'Copy PIN'}>
                  <IconButton
                    size="small"
                    onClick={() => handleCopy('pin', details.pin)}
                    sx={{ color: 'primary.main' }}
                  >
                    <Iconify icon={copiedKey === 'pin' ? 'eva:checkmark-fill' : 'eva:copy-fill'} width={16} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>

            {details.serial && (
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                    Serial
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      fontWeight: 600,
                      wordBreak: 'break-all',
                      lineHeight: 1.3,
                    }}
                  >
                    {details.serial}
                  </Typography>
                </Box>
                <Tooltip title={copiedKey === 'serial' ? 'Copied' : 'Copy'}>
                  <IconButton size="small" onClick={() => handleCopy('serial', details.serial)}>
                    <Iconify
                      icon={copiedKey === 'serial' ? 'eva:checkmark-fill' : 'eva:copy-outline'}
                      width={16}
                    />
                  </IconButton>
                </Tooltip>
              </Stack>
            )}

            {howToLoad && (
              <Box sx={{ px: 1.5, py: 1, borderRadius: 1.25, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block' }}>
                  How to load
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    fontWeight: 700,
                    letterSpacing: 0.3,
                    lineHeight: 1.35,
                  }}
                >
                  {howToLoad}
                </Typography>
              </Box>
            )}

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                columnGap: 1.5,
                rowGap: 1,
                pt: 0.25,
              }}
            >
              <MetaCell label="Network" value={details.network} />
              <MetaCell label="Amount" value={amountDisplay} />
              <MetaCell
                label="Qty"
                value={
                  details.quantity !== undefined
                    ? `${details.quantity} ${qtyLabel}${details.quantity === 1 ? '' : 's'}`
                    : null
                }
              />
              <MetaCell label="Ref" value={details.transid} />
            </Box>
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2.5, pb: 2.25, pt: 1.5 }}>
        {showPinReset ? (
          <Stack direction="row" spacing={1} sx={{ width: 1 }}>
            <Button onClick={onClose} variant="outlined" color="inherit" fullWidth sx={{ py: 1, fontWeight: 600 }}>
              Try Again
            </Button>
            <Button
              onClick={onResetPin}
              variant="contained"
              color="secondary"
              fullWidth
              sx={{ py: 1, fontWeight: 700, color: 'secondary.contrastText' }}
            >
              Reset Pin
            </Button>
          </Stack>
        ) : (
          <Stack direction="row" spacing={1} sx={{ width: 1 }}>
            {type === 'success' && secondaryAction && (
              <Button
                onClick={secondaryAction.onClick}
                variant="outlined"
                color="inherit"
                fullWidth
                sx={{ py: 1, fontWeight: 600 }}
              >
                {secondaryAction.label}
              </Button>
            )}
            <Button
              onClick={onClose}
              variant="contained"
              color={status.color === 'error' ? 'primary' : status.color}
              fullWidth
              sx={{ py: 1, fontWeight: 700 }}
            >
              {status.cta}
            </Button>
          </Stack>
        )}
      </DialogActions>
    </Dialog>
  );
}
