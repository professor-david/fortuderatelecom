import { ReactNode } from 'react';
// @mui
import { Box, TableContainer, SxProps, Theme } from '@mui/material';

// ----------------------------------------------------------------------

type Props = {
  children: ReactNode;
  /** Minimum table width so columns don’t crush on mobile */
  minWidth?: number | string;
  sx?: SxProps<Theme>;
};

/**
 * Mobile-friendly horizontal table scroller.
 * Uses a single scroll surface (avoids nested TableContainer + Scrollbar fighting on touch).
 */
export default function UserHistoryTableScroll({ children, minWidth = 960, sx }: Props) {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: '100%',
        overflowX: 'auto',
        overflowY: 'hidden',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-x pan-y',
        overscrollBehaviorX: 'contain',
        // Keep a usable scrollbar track on mobile so users can see/drag sideways
        pb: 0.75,
        '&::-webkit-scrollbar': {
          height: 8,
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: 'rgba(145, 158, 171, 0.48)',
          borderRadius: 8,
        },
        '&::-webkit-scrollbar-track': {
          backgroundColor: 'rgba(145, 158, 171, 0.12)',
          borderRadius: 8,
        },
        ...sx,
      }}
    >
      <TableContainer
        sx={{
          minWidth,
          // Critical: only the outer Box scrolls
          overflow: 'visible',
        }}
      >
        {children}
      </TableContainer>
    </Box>
  );
}
