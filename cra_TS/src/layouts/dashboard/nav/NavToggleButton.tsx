// @mui
import { IconButton, IconButtonProps } from '@mui/material';
// hooks
import useResponsive from '../../../hooks/useResponsive';
// components
import Iconify from '../../../components/iconify';
import { useSettingsContext } from '../../../components/settings';

// ----------------------------------------------------------------------

export default function NavToggleButton({ sx, ...other }: IconButtonProps) {
  const { themeLayout, onToggleLayout } = useSettingsContext();

  const isDesktop = useResponsive('up', 'lg');

  if (!isDesktop) {
    return null;
  }

  const isVertical = themeLayout === 'vertical';

  return (
    <IconButton
      size="small"
      onClick={onToggleLayout}
      aria-label={isVertical ? 'Collapse menu' : 'Expand menu'}
      sx={{
        p: 0.75,
        color: 'text.secondary',
        bgcolor: 'transparent',
        border: 'none',
        borderRadius: 1,
        '&:hover': {
          color: 'text.primary',
          bgcolor: 'action.hover',
        },
        ...sx,
      }}
      {...other}
    >
      <Iconify
        width={18}
        icon={isVertical ? 'eva:arrowhead-left-fill' : 'eva:arrowhead-right-fill'}
      />
    </IconButton>
  );
}
