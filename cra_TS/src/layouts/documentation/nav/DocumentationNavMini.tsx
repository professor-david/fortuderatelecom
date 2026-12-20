import { useState, useCallback } from 'react';
// @mui
import { Stack, Box } from '@mui/material';
// config
import { NAV } from '../../../config-global';
// utils
import { hideScrollbarX } from '../../../utils/cssStyles';
// components
import Logo from '../../../components/logo';
import { NavSectionMini, NavSectionVertical } from '../../../components/nav-section';
//
import docNavConfig from '../config-documentation-nav';
import NavToggleButton from '../../dashboard/nav/NavToggleButton';

// ----------------------------------------------------------------------

export default function DocumentationNavMini() {
  const [hovered, setHovered] = useState(false);

  const isOpen = hovered;
  const width = isOpen ? NAV.W_DASHBOARD : NAV.W_DASHBOARD_MINI;

  const handleEnter = useCallback(() => setHovered(true), []);
  const handleLeave = useCallback(() => setHovered(false), []);

  return (
    <Box
      component="nav"
      sx={{
        flexShrink: { lg: 0 },
        width: { lg: NAV.W_DASHBOARD_MINI },
      }}
    >
      <Stack
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        sx={{
          pb: 2,
          height: 1,
          position: 'fixed',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          width,
          bgcolor: 'background.default',
          borderRight: (theme) => `dashed 1px ${theme.palette.divider}`,
          boxShadow: isOpen ? (theme) => theme.customShadows.z8 : 'none',
          transition: (theme) =>
            theme.transitions.create(['width', 'box-shadow'], {
              duration: theme.transitions.duration.shorter,
            }),
          ...hideScrollbarX,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent={isOpen ? 'space-between' : 'center'}
          sx={{
            px: isOpen ? 2.5 : 1,
            py: 2.5,
            minHeight: 88,
          }}
        >
          <Logo
            sx={{
              width: isOpen ? 56 : 48,
              height: isOpen ? 56 : 48,
              transition: (theme) =>
                theme.transitions.create(['width', 'height'], {
                  duration: theme.transitions.duration.shorter,
                }),
            }}
          />
          {isOpen && <NavToggleButton />}
        </Stack>

        {isOpen ? (
          <NavSectionVertical data={docNavConfig} />
        ) : (
          <NavSectionMini data={docNavConfig} />
        )}
      </Stack>
    </Box>
  );
}
