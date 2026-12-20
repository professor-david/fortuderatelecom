// @mui
import { Box, BoxProps } from '@mui/material';
// hooks
import useResponsive from '../../hooks/useResponsive';
// config
import { HEADER, NAV } from '../../config-global';

// ----------------------------------------------------------------------

const SPACING = 8;

interface AdminMainProps extends BoxProps {
  collapse?: boolean;
}

export default function AdminMain({ children, sx, collapse = false, ...other }: AdminMainProps) {
  const isDesktop = useResponsive('up', 'lg');

  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        py: `${HEADER.H_MOBILE + SPACING}px`,
        ...(isDesktop && {
          px: 2,
          py: `${HEADER.H_DASHBOARD_DESKTOP + SPACING}px`,
          width: collapse
            ? `calc(100% - ${NAV.W_DASHBOARD_MINI}px)`
            : `calc(100% - ${NAV.W_DASHBOARD}px)`,
        }),
        ...sx,
      }}
      {...other}
    >
      {children}
    </Box>
  );
}
