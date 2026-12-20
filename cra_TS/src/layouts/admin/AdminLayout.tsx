import { useState } from 'react';
// react-router-dom
import { Outlet } from 'react-router-dom';
// @mui
import { Box } from '@mui/material';
// auth
import AdminGuard from '../../auth/AdminGuard';
//
import AdminMain from './AdminMain';
import AdminHeader from './header/AdminHeader';
import AdminNavVertical from './nav/AdminNavVertical';

// ----------------------------------------------------------------------

export default function AdminLayout() {

  const [open, setOpen] = useState(false);
  const [collapse, setCollapse] = useState(false);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleToggle = () => {
    setCollapse(!collapse);
  };

  const renderNavVertical = <AdminNavVertical openNav={open} onCloseNav={handleClose} onToggleNav={handleToggle} collapse={collapse} />;

  const renderContent = () => (
    <>
      <AdminHeader onOpenNav={handleOpen} collapse={collapse} />
      <Box
        sx={{
          display: { lg: 'flex' },
          minHeight: { lg: 1 },
        }}
      >
        {renderNavVertical}
        <AdminMain collapse={collapse}>
          <Outlet />
        </AdminMain>
      </Box>
    </>
  );

  return <AdminGuard>{renderContent()}</AdminGuard>;
}
