import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import { alpha } from '@mui/material/styles';
import {
  Container,
  Grid,
  Card,
  Typography,
  Box,
  Stack,
  Button,
  Chip,
  Divider,
  Skeleton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
// auth
import { useAuthContext } from '../../../../../auth/useAuthContext';
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import Iconify from '../../../../../components/iconify';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// routes
import { PATH_ADMIN, PATH_DASHBOARD } from '../../../../../routes/paths';
// services
import { apiClient } from '../../../../../services/api-config';
import { analyticsService, AnalyticsData } from '../../../../../services/admin/analytics';

// ----------------------------------------------------------------------

type StatCardProps = {
  title: string;
  value: string;
  icon: string;
  loading?: boolean;
  accent?: 'primary' | 'secondary' | 'success';
};

function StatCard({ title, value, icon, loading, accent = 'primary' }: StatCardProps) {
  return (
    <Card
      sx={{
        height: '100%',
        p: 2.5,
        border: (theme) => `1px solid ${alpha(theme.palette[accent].main, 0.14)}`,
        background: (theme) =>
          `linear-gradient(135deg, ${alpha(theme.palette[accent].main, 0.08)} 0%, ${alpha(
            theme.palette.background.paper,
            1
          )} 70%)`,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 1.5,
            bgcolor: (theme) => alpha(theme.palette[accent].main, 0.14),
            color: `${accent}.main`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Iconify icon={icon} width={24} />
        </Box>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          {loading ? (
            <Skeleton variant="text" width="60%" height={32} />
          ) : (
            <Typography variant="h4" color={`${accent}.dark`} fontWeight={800} noWrap>
              {value}
            </Typography>
          )}
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}

type ActionItem = {
  title: string;
  description: string;
  icon: string;
  href: string;
};

type ActionCardProps = {
  title: string;
  description: string;
  icon: string;
  onClick: () => void;
};

function ActionCard({ title, description, icon, onClick }: ActionCardProps) {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: '100%',
        p: 2.25,
        cursor: 'pointer',
        border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.28),
          boxShadow: (theme) => `0 10px 24px ${alpha(theme.palette.primary.main, 0.12)}`,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
        },
      }}
    >
      <Stack spacing={1.75} sx={{ height: '100%' }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 1.5,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Iconify icon={icon} width={22} />
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="subtitle1" fontWeight={700} color="primary.dark" gutterBottom>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Box>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'secondary.dark' }}>
          <Typography variant="caption" fontWeight={700}>
            Open
          </Typography>
          <Iconify icon="eva:arrow-forward-fill" width={14} />
        </Stack>
      </Stack>
    </Card>
  );
}

// ----------------------------------------------------------------------

export default function AdminPanelPage() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();

  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await analyticsService.getAnalytics();
        setAnalyticsData(data);

        const userToken = localStorage.getItem('accessToken');
        if (userToken) {
          try {
            const response = await apiClient.get(`/system/notification/user/${userToken}/request`);
            if (response.data?.status === 'success' && response.data?.notif) {
              setRecentActivity(response.data.notif.slice(0, 5));
            }
          } catch (error) {
            console.error('Error fetching recent activity:', error);
            setRecentActivity([]);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const adminSections: { title: string; description: string; actions: ActionItem[] }[] = [
    {
      title: 'User Management',
      description: 'Manage users, roles, and wallets',
      actions: [
        {
          title: 'All Transactions',
          description: 'View all system transactions',
          icon: 'eva:file-text-fill',
          href: PATH_ADMIN.transactions,
        },
        {
          title: 'All Users',
          description: 'View and manage all users',
          icon: 'eva:people-fill',
          href: PATH_ADMIN.users,
        },
        {
          title: 'Credit/Debit',
          description: 'Manage user wallet balances',
          icon: 'eva:credit-card-fill',
          href: PATH_ADMIN.wallet.creditDebit,
        },
        {
          title: 'Upgrade User',
          description: 'Upgrade user account types',
          icon: 'eva:arrow-upward-fill',
          href: PATH_ADMIN.upgradeUser,
        },
      ],
    },
    {
      title: 'Service Management',
      description: 'Configure services and plans',
      actions: [
        {
          title: 'Data Plans',
          description: 'Manage data bundle plans',
          icon: 'eva:wifi-fill',
          href: PATH_ADMIN.dataPlans,
        },
        {
          title: 'Cable Plans',
          description: 'Manage cable TV plans',
          icon: 'eva:tv-fill',
          href: PATH_ADMIN.cablePlans,
        },
        {
          title: 'Bill Plans',
          description: 'Manage electricity plans',
          icon: 'eva:flash-fill',
          href: PATH_ADMIN.billPlans,
        },
      ],
    },
    {
      title: 'Transactions & Reports',
      description: 'View transactions and analytics',
      actions: [
        {
          title: 'Data Transactions',
          description: 'View data purchase history',
          icon: 'eva:wifi-fill',
          href: PATH_ADMIN.dataTransactions,
        },
        {
          title: 'Analytics',
          description: 'View system analytics',
          icon: 'eva:bar-chart-2-fill',
          href: PATH_ADMIN.analytics,
        },
      ],
    },
  ];

  const firstName = user?.name?.split(' ')[0] || user?.username || 'Admin';

  return (
    <>
      <Helmet>
        <title>{general?.app_name ? `${general.app_name} - Admin Panel` : 'Admin Panel'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="Admin Panel"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Admin Panel' },
          ]}
          action={
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Iconify icon="eva:arrow-back-fill" width={18} />}
              onClick={() => navigate(PATH_DASHBOARD.root)}
              sx={{ fontWeight: 600 }}
            >
              Back to Dashboard
            </Button>
          }
        />

        {/* Welcome strip */}
        <Card
          sx={{
            mb: 3,
            p: { xs: 2.5, sm: 3 },
            border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.14)}`,
            background: (theme) =>
              `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(
                theme.palette.secondary.main,
                0.08
              )} 55%, transparent 100%)`,
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            spacing={1.5}
          >
            <Box>
              <Typography variant="h5" fontWeight={800} color="primary.dark">
                Welcome, {firstName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage users, services, and reports from one place.
              </Typography>
            </Box>
            <Chip
              label="ADMIN"
              size="small"
              sx={{
                fontWeight: 800,
                bgcolor: 'secondary.main',
                color: 'secondary.contrastText',
              }}
            />
          </Stack>
        </Card>

        {/* Quick Stats */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Users"
              value={loading ? '--' : analyticsData?.all_user?.toLocaleString() || '0'}
              icon="eva:people-fill"
              accent="primary"
              loading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Active Users"
              value={loading ? '--' : analyticsData?.active_user?.toLocaleString() || '0'}
              icon="eva:checkmark-circle-2-fill"
              accent="success"
              loading={loading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Wallet Balance"
              value={loading ? '--' : `₦${analyticsData?.wallet_balance?.toLocaleString() || '0'}`}
              icon="eva:credit-card-fill"
              accent="secondary"
              loading={loading}
            />
          </Grid>
        </Grid>

        {/* Admin Sections */}
        <Stack spacing={4}>
          {adminSections.map((section) => (
            <Box key={section.title}>
              <Stack spacing={0.5} sx={{ mb: 2 }}>
                <Typography variant="h6" fontWeight={800} color="primary.dark">
                  {section.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {section.description}
                </Typography>
              </Stack>

              <Grid container spacing={2}>
                {section.actions.map((action) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={action.title}>
                    <ActionCard {...action} onClick={() => navigate(action.href)} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))}
        </Stack>

        {/* Recent Activity */}
        <Card
          sx={{
            mt: 4,
            p: { xs: 2, sm: 3 },
            border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
            <Typography variant="h6" fontWeight={800} color="primary.dark">
              Recent Activity
            </Typography>
            <Button
              size="small"
              onClick={() => navigate(PATH_ADMIN.userRequests)}
              endIcon={<Iconify icon="eva:arrow-forward-fill" width={14} />}
              sx={{ fontWeight: 700, color: 'secondary.dark' }}
            >
              View all
            </Button>
          </Stack>
          <Divider sx={{ mb: 1.5, borderColor: (theme) => alpha(theme.palette.primary.main, 0.12) }} />

          {loading ? (
            <List dense disablePadding>
              {[1, 2, 3].map((item) => (
                <ListItem key={item} sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Skeleton variant="circular" width={18} height={18} />
                  </ListItemIcon>
                  <ListItemText
                    primary={<Skeleton variant="text" width="55%" />}
                    secondary={<Skeleton variant="text" width="35%" />}
                  />
                </ListItem>
              ))}
            </List>
          ) : recentActivity.length > 0 ? (
            <List dense disablePadding>
              {recentActivity.map((activity, index) => {
                const pending = activity.status === 'pending';
                return (
                  <ListItem
                    key={index}
                    button
                    onClick={() => navigate(PATH_ADMIN.userRequests)}
                    sx={{
                      px: 1,
                      borderRadius: 1,
                      mb: 0.5,
                      '&:hover': {
                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05),
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <Iconify
                        icon={pending ? 'eva:clock-fill' : 'eva:checkmark-circle-fill'}
                        width={18}
                        sx={{ color: pending ? 'secondary.main' : 'success.main' }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={activity.title || 'User Request'}
                      secondary={`${activity.username} • ${activity.date}`}
                      primaryTypographyProps={{ fontWeight: 600, variant: 'body2' }}
                      secondaryTypographyProps={{ variant: 'caption' }}
                    />
                  </ListItem>
                );
              })}
            </List>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No recent activity
            </Typography>
          )}
        </Card>
      </Container>
    </>
  );
}
