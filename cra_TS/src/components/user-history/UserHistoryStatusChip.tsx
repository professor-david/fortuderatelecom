import { Chip } from '@mui/material';
import { getTxStatusColor, getTxStatusLabel, type FlagValue } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

type Props = {
  status: FlagValue;
  size?: 'small' | 'medium';
};

export default function UserHistoryStatusChip({ status, size = 'small' }: Props) {
  return (
    <Chip
      label={getTxStatusLabel(status)}
      color={getTxStatusColor(status)}
      size={size}
      sx={{ fontWeight: 600, height: size === 'small' ? 24 : undefined }}
    />
  );
}
