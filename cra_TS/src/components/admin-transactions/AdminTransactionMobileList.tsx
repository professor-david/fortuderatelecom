import { Link as RouterLink } from 'react-router-dom';
// @mui
import {
  Box,
  Stack,
  Typography,
  Chip,
  Checkbox,
  IconButton,
  Tooltip,
  CircularProgress,
  Divider,
  FormControlLabel,
} from '@mui/material';
import type { ChipProps } from '@mui/material';
// components
import Iconify from '../iconify';
import EmptyContent from '../empty-content';

// ----------------------------------------------------------------------

export type AdminTxnMobileField = {
  label: string;
  value?: React.ReactNode;
  mono?: boolean;
  copyValue?: string;
  fullWidth?: boolean;
};

export type AdminTxnMobileItem = {
  key: string;
  id?: string | number;
  username?: string;
  usernameHref?: string;
  secondaryLabel?: string;
  secondaryUser?: string;
  secondaryUserHref?: string;
  amount?: React.ReactNode;
  statusLabel?: string;
  statusColor?: ChipProps['color'];
  date?: string;
  reference?: string;
  selected?: boolean;
  onSelect?: () => void;
  selectable?: boolean;
  chips?: Array<string | null | undefined>;
  fields?: AdminTxnMobileField[];
  extra?: React.ReactNode;
};

type Props = {
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyImg?: string;
  items: AdminTxnMobileItem[];
  selectable?: boolean;
  selectAllChecked?: boolean;
  selectAllIndeterminate?: boolean;
  onSelectAll?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onCopy?: (value: string, label: string) => void | Promise<void>;
};

const mutedChipSx = {
  fontWeight: 600,
  color: 'text.secondary',
  borderColor: 'divider',
  bgcolor: 'background.neutral',
};

// ----------------------------------------------------------------------

export default function AdminTransactionMobileList({
  loading = false,
  emptyTitle = 'No transactions found',
  emptyDescription = 'There are no transactions yet.',
  emptyImg = '/assets/illustrations/illustration_empty_content.svg',
  items,
  selectable = false,
  selectAllChecked = false,
  selectAllIndeterminate = false,
  onSelectAll,
  onCopy,
}: Props) {
  if (loading) {
    return (
      <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress size={32} />
      </Box>
    );
  }

  if (!items.length) {
    return (
      <EmptyContent
        title={emptyTitle}
        description={emptyDescription}
        img={emptyImg}
        sx={{
          height: 'auto',
          py: 4,
          px: 2,
          '& .wrapper, & img, & span': { maxHeight: 180 },
          '& img': { height: 160, objectFit: 'contain' },
        }}
      />
    );
  }

  return (
    <Box>
      {selectable && onSelectAll ? (
        <Box
          sx={{
            px: 2,
            py: 1,
            borderBottom: 1,
            borderColor: 'divider',
            bgcolor: 'background.neutral',
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                indeterminate={selectAllIndeterminate}
                checked={selectAllChecked}
                onChange={onSelectAll}
              />
            }
            label={
              <Typography variant="body2" fontWeight={600}>
                Select all on this page
              </Typography>
            }
            sx={{ ml: 0, mr: 0 }}
          />
        </Box>
      ) : null}

      <Stack
        spacing={0}
        divider={
          <Divider
            sx={{
              borderColor: 'rgba(26, 26, 26, 0.16)',
              borderBottomWidth: 2,
            }}
          />
        }
      >
        {items.map((item) => {
          const chips = (item.chips || []).filter(Boolean) as string[];

          return (
            <Box
              key={item.key}
              sx={{
                px: 2,
                py: 1.75,
                bgcolor: item.selected ? 'action.selected' : 'background.paper',
              }}
            >
              <Stack spacing={1.25}>
                <Stack direction="row" alignItems="flex-start" spacing={1}>
                  {item.selectable && item.onSelect ? (
                    <Checkbox
                      size="small"
                      checked={!!item.selected}
                      onChange={item.onSelect}
                      sx={{ mt: -0.5, ml: -0.75 }}
                    />
                  ) : null}

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack
                      direction="row"
                      alignItems="flex-start"
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        {item.usernameHref && item.username ? (
                          <Typography
                            component={RouterLink}
                            to={item.usernameHref}
                            variant="subtitle2"
                            sx={{
                              fontWeight: 700,
                              color: 'primary.main',
                              textDecoration: 'none',
                              wordBreak: 'break-word',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                          >
                            {item.username}
                          </Typography>
                        ) : (
                          <Typography variant="subtitle2" fontWeight={700}>
                            {item.username || '—'}
                          </Typography>
                        )}

                        {item.secondaryUser ? (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {item.secondaryLabel || 'From'}{' '}
                            {item.secondaryUserHref ? (
                              <Typography
                                component={RouterLink}
                                to={item.secondaryUserHref}
                                variant="caption"
                                sx={{
                                  fontWeight: 700,
                                  color: 'primary.main',
                                  textDecoration: 'none',
                                  '&:hover': { textDecoration: 'underline' },
                                }}
                              >
                                {item.secondaryUser}
                              </Typography>
                            ) : (
                              <Box component="span" sx={{ fontWeight: 700 }}>
                                {item.secondaryUser}
                              </Box>
                            )}
                          </Typography>
                        ) : null}

                        {item.id !== undefined && item.id !== null && item.id !== '' ? (
                          <Typography variant="caption" color="text.disabled">
                            ID {item.id}
                          </Typography>
                        ) : null}
                      </Box>

                      <Stack alignItems="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
                        {item.statusLabel ? (
                          <Chip
                            label={item.statusLabel}
                            color={item.statusColor || 'default'}
                            size="small"
                            variant="soft"
                            sx={{ fontWeight: 600 }}
                          />
                        ) : null}
                        {item.amount ? (
                          <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                            {item.amount}
                          </Typography>
                        ) : null}
                      </Stack>
                    </Stack>
                  </Box>
                </Stack>

                {chips.length > 0 ? (
                  <Stack direction="row" flexWrap="wrap" gap={0.75}>
                    {chips.map((chip) => (
                      <Chip key={chip} label={chip} size="small" variant="outlined" sx={mutedChipSx} />
                    ))}
                  </Stack>
                ) : null}

                {item.fields && item.fields.length > 0 ? (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 1,
                    }}
                  >
                    {item.fields.map((field) => (
                      <Box
                        key={field.label}
                        sx={{ gridColumn: field.fullWidth ? '1 / -1' : undefined, minWidth: 0 }}
                      >
                        <Typography
                          variant="caption"
                          color="text.disabled"
                          sx={{ display: 'block', mb: 0.25 }}
                        >
                          {field.label}
                        </Typography>
                        <Stack direction="row" alignItems="center" spacing={0.25} sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 600,
                              fontFamily: field.mono ? 'monospace' : undefined,
                              wordBreak: 'break-word',
                              minWidth: 0,
                            }}
                          >
                            {field.value ?? '—'}
                          </Typography>
                          {field.copyValue && onCopy ? (
                            <Tooltip title={`Copy ${field.label.toLowerCase()}`}>
                              <IconButton
                                size="small"
                                onClick={() => onCopy(field.copyValue as string, field.label)}
                              >
                                <Iconify icon="eva:copy-fill" width={14} />
                              </IconButton>
                            </Tooltip>
                          ) : null}
                        </Stack>
                      </Box>
                    ))}
                  </Box>
                ) : null}

                {(item.reference || item.date) && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                    sx={{ pt: 0.25 }}
                  >
                    <Stack direction="row" alignItems="center" spacing={0.25} sx={{ minWidth: 0 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: 'monospace',
                          fontWeight: 700,
                          color: 'text.secondary',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.reference || '—'}
                      </Typography>
                      {item.reference && onCopy ? (
                        <Tooltip title="Copy reference">
                          <IconButton size="small" onClick={() => onCopy(item.reference as string, 'Reference')}>
                            <Iconify icon="eva:copy-fill" width={14} />
                          </IconButton>
                        </Tooltip>
                      ) : null}
                    </Stack>
                    {item.date ? (
                      <Typography
                        variant="caption"
                        color="text.disabled"
                        sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                      >
                        {item.date}
                      </Typography>
                    ) : null}
                  </Stack>
                )}

                {item.extra ? <Box sx={{ pt: 0.25 }}>{item.extra}</Box> : null}
              </Stack>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
