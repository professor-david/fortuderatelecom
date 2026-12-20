import { useState } from 'react';
// react-router-dom
import { Outlet } from 'react-router-dom';
// @mui
import { Box } from '@mui/material';
// hooks
import useResponsive from '../../hooks/useResponsive';
// auth
import AuthGuard from '../../auth/AuthGuard';
// components
import { useSettingsContext } from '../../components/settings';
// dashboard components
import Main from '../dashboard/Main';
import Header from '../dashboard/header';
import NavHorizontal from '../dashboard/nav/NavHorizontal';
// documentation components
import DocumentationNav from './nav/DocumentationNav';
import DocumentationNavMini from './nav/DocumentationNavMini';

// ----------------------------------------------------------------------

export default function DocumentationLayout() {
  const isDesktop = useResponsive('up', 'lg');
  const { themeLayout } = useSettingsContext();

  const isNavHorizontal = themeLayout === 'horizontal';
  const isNavMini = themeLayout === 'mini';

  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const renderNavVertical = <DocumentationNav openNav={open} onCloseNav={handleClose} />;

  const renderContent = () => {
    if (isNavHorizontal) {
      return (
        <>
          <Header onOpenNav={handleOpen} />

          {isDesktop ? <NavHorizontal /> : renderNavVertical}

          <Main><Outlet /></Main>
        </>
      );
    }

    if (isNavMini) {
      return (
        <>
          <Header onOpenNav={handleOpen} />

          <Box
            sx={{
              display: { lg: 'flex' },
              minHeight: { lg: 1 },
            }}
          >
            {isDesktop ? <DocumentationNavMini /> : renderNavVertical}

            <Main><Outlet /></Main>
          </Box>
        </>
      );
    }

    return (
      <>
        <Header onOpenNav={handleOpen} />

        <Box
          sx={{
            display: { lg: 'flex' },
            minHeight: { lg: 1 },
          }}
        >
          {renderNavVertical}

          <Main><Outlet /></Main>
        </Box>
      </>
    );
  };

  return <AuthGuard>{renderContent()}</AuthGuard>;
}
