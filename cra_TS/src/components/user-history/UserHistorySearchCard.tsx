import { Stack, TextField, InputAdornment } from '@mui/material';
import Iconify from '../iconify';

// ----------------------------------------------------------------------

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  placeholder?: string;
  loading?: boolean;
};

/** Search row under status pills (Enter to search). */
export default function UserHistorySearchCard({
  value,
  onChange,
  onSearch,
  placeholder = 'Search …',
  loading: _loading,
}: Props) {
  return (
    <Stack direction="row" alignItems="center">
      <TextField
        size="medium"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSearch();
        }}
        placeholder={placeholder}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="eva:search-fill" width={20} sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        }}
        sx={{
          width: 320,
          '& .MuiOutlinedInput-root': {
            borderRadius: 1.5,
            bgcolor: 'background.paper',
            minHeight: 48,
          },
          '& .MuiInputBase-input': {
            fontSize: 15,
            py: 1.25,
          },
        }}
      />
    </Stack>
  );
}
