import { ReactNode } from 'react';
// @mui
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Stack,
  Typography,
  alpha,
} from '@mui/material';
// components
import Iconify from '../iconify';

// ----------------------------------------------------------------------

export type PurchaseConfirmRow = {
  label: string;
  value: ReactNode;
  fullWidth?: boolean;
};

export type PurchaseConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
  title?: string;
  subtitle?: string;
  rows: PurchaseConfirmRow[];
  amountLabel?: string;
  amount?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Optional note under the rows (e.g. savings) */
  note?: ReactNode;
};

// ----------------------------------------------------------------------

export default function PurchaseConfirmDialog({
  open,
  onClose,
  onConfirm,
  loading = false,
  title = 'Confirm Purchase',
  subtitle = 'Review your details',
  rows,
  amountLabel = 'Total',
  amount,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  note,
}: PurchaseConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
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
      {/* Compact header */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          px: 2.5,
          pt: 2.25,
          pb: 1.5,
          background: (theme) =>
            `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, transparent 100%)`,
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
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
            color: 'primary.main',
          }}
        >
          <Iconify icon="eva:shopping-bag-fill" width={22} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>
      </Stack>

      <DialogContent sx={{ px: 2.5, pt: 1, pb: 0.5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            columnGap: 1.5,
            rowGap: 1.25,
          }}
        >
          {rows.map((row) => (
            <Box
              key={row.label}
              sx={{ gridColumn: row.fullWidth ? '1 / -1' : 'auto', minWidth: 0 }}
            >
              <Typography
                variant="caption"
                sx={{ color: 'text.disabled', display: 'block', lineHeight: 1.2 }}
              >
                {row.label}
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: 'text.primary', wordBreak: 'break-word', lineHeight: 1.35 }}
              >
                {row.value}
              </Typography>
            </Box>
          ))}
        </Box>

        {note && (
          <Typography variant="caption" sx={{ display: 'block', mt: 1.25, color: 'success.main', fontWeight: 600 }}>
            {note}
          </Typography>
        )}

        {amount !== undefined && amount !== null && amount !== '' && (
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              mt: 1.5,
              px: 1.5,
              py: 1.15,
              borderRadius: 1.5,
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05),
              border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              {amountLabel}
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'primary.main', lineHeight: 1.2 }}>
              {amount}
            </Typography>
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2.5, pb: 2.25, pt: 1.5 }}>
        <Stack direction="row" spacing={1} sx={{ width: 1 }}>
          <Button
            onClick={onClose}
            variant="outlined"
            color="inherit"
            fullWidth
            disabled={loading}
            sx={{ py: 1, fontWeight: 600 }}
          >
            {cancelLabel}
          </Button>
          <Button
            onClick={onConfirm}
            variant="contained"
            color="primary"
            fullWidth
            disabled={loading}
            sx={{ py: 1, fontWeight: 700 }}
          >
            {loading ? (
              <Stack direction="row" alignItems="center" spacing={1}>
                <CircularProgress size={14} color="inherit" />
                <span>Processing...</span>
              </Stack>
            ) : (
              confirmLabel
            )}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
