import { useEffect } from 'react';
// react-router-dom
import { useLocation } from 'react-router-dom';
// @mui
import { Box, Stack, Drawer, IconButton, Typography } from '@mui/material';
// hooks
import useResponsive from '../../../hooks/useResponsive';
// config
import { NAV } from '../../../config-global';
// components
import Logo from '../../../components/logo';
import Scrollbar from '../../../components/scrollbar';
import { NavSectionVertical } from '../../../components/nav-section';
//
import adminNavConfig from './config-admin-navigation';
import AdminNavAccount from './AdminNavAccount';
import AdminNavToggleButton from './AdminNavToggleButton';
import AdminNavMini from './AdminNavMini';

// ----------------------------------------------------------------------

type Props = {
  openNav: boolean;
  onCloseNav: VoidFunction;
  onToggleNav?: VoidFunction;
  collapse?: boolean;
};

export default function AdminNavVertical({ openNav, onCloseNav, onToggleNav, collapse = false }: Props) {
  const { pathname } = useLocation();

  const isDesktop = useResponsive('up', 'lg');

  useEffect(() => {
    if (openNav) {
      onCloseNav();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const renderContent = (
    <Scrollbar
      sx={{
        height: 1,
        '& .simplebar-content': {
          height: 1,
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <Stack
        spacing={3}
        sx={{
          pt: 3,
          pb: 2,
          px: 2.5,
          flexShrink: 0,
        }}
      >
        <Logo />
        <AdminNavAccount />
      </Stack>

      <NavSectionVertical data={adminNavConfig} />

      <Box sx={{ flexGrow: 1 }} />
    </Scrollbar>
  );

  // If collapsed, show mini navigation
  if (collapse && isDesktop) {
    return <AdminNavMini onToggleNav={onToggleNav} />;
  }

  return (
    <Box
      component="nav"
      sx={{
        flexShrink: { lg: 0 },
        width: { lg: NAV.W_DASHBOARD },
      }}
    >
      {isDesktop ? (
        <>
          <Drawer
            open
            variant="permanent"
            PaperProps={{
              sx: {
                width: NAV.W_DASHBOARD,
                bgcolor: 'transparent',
                borderRightStyle: 'dashed',
              },
            }}
          >
            {renderContent}
          </Drawer>

          {onToggleNav && (
            <AdminNavToggleButton onToggle={onToggleNav} isCollapsed={collapse} />
          )}
        </>
      ) : (
        <Drawer
          open={openNav}
          onClose={onCloseNav}
          ModalProps={{
            keepMounted: true,
          }}
          PaperProps={{
            sx: {
              width: NAV.W_DASHBOARD,
            },
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </Box>
  );
}
