// react
import { Helmet } from 'react-helmet-async';
import React, { useState, useEffect } from 'react';
// @mui
import {
  Container,
  Stack,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  FormControlLabel,
  Switch,
  Card,
  TablePagination,
  Alert,
} from '@mui/material';
// components
import Iconify from '../../components/iconify';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
// hooks
import { useSettings } from '../../hooks/useSettings';
// services
import deviceFetchApi, { SystemApp } from '../../services/user/deviceFetch';

// ----------------------------------------------------------------------

export default function DevicePage() {
  const { general } = useSettings();
  const [isDensePadding, setIsDensePadding] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState<SystemApp[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await deviceFetchApi.getSystemApps();
        if (response.status === 'success' && response.app) {
          // Only show active apps
          const activeApps = response.app.filter(app => deviceFetchApi.isAppActive(app.status));
          setApps(activeApps);
        } else {
          setApps([]);
        }
      } catch (err) {
        console.error('Error fetching apps:', err);
        setError('Failed to load system apps. Please try again later.');
        setApps([]);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDownload = (app: SystemApp) => {
    if (app.download_url) {
      window.open(app.download_url, '_blank');
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - System Apps` : 'System Apps'}
        </title>
      </Helmet>

      <Container maxWidth="lg">
        <Stack spacing={3}>
          <CustomBreadcrumbs
            heading="System Apps"
            links={[
              { name: 'Dashboard', href: '/dashboard/app' },
              { name: 'Download App' },
            ]}
          />

          {/* Error Alert */}
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* System Apps Table Card */}
          <Card>
            <TableContainer>
              <Table size={isDensePadding ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ whiteSpace: 'nowrap', py: 1 }}>APP NAME</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', py: 1 }}>APP VERSION</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', py: 1 }}>PLATFORM</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', py: 1 }}>DOWNLOAD</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {apps.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                          No apps available
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    apps
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((app) => (
                        <TableRow key={app.id} hover>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Iconify
                                icon="mdi:cellphone"
                                width={24}
                                sx={{ color: 'primary.main' }}
                              />
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {app.app_name}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={app.app_version || 'N/A'}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={deviceFetchApi.formatPlatform(app.platform)}
                              size="small"
                              color={deviceFetchApi.formatPlatform(app.platform) === 'Both' ? 'success' : 'default'}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton
                              color="primary"
                              onClick={() => handleDownload(app)}
                              size="small"
                              disabled={!app.download_url}
                            >
                              <Iconify icon="mdi:download" width={20} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Dense Padding Toggle */}
            <Box sx={{ px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isDensePadding}
                    onChange={(e) => setIsDensePadding(e.target.checked)}
                    size="medium"
                    color="primary"
                  />
                }
                label="Dense padding"
              />
            </Box>

            {/* Pagination */}
            <TablePagination
              component="div"
              count={apps.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </Card>
        </Stack>
      </Container>
    </>
  );
}