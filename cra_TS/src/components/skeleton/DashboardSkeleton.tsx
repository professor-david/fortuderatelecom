import React from 'react';
import { Box, Skeleton } from '@mui/material';

export const DashboardSkeleton = () => (
  <Box>
    <Skeleton variant="rectangular" width="100%" height={200} sx={{ mb: 2 }} />
    <Skeleton variant="text" width="60%" />
    <Skeleton variant="text" width="40%" />
  </Box>
);

export const MetricCardSkeleton = () => (
  <Box>
    
    <Skeleton variant="rectangular" width="100%" height={120} sx={{ mb: 1 }} />
    <Skeleton variant="text" width="80%" />
    <Skeleton variant="text" width="60%" />
  </Box>
);

export const RecentActivitySkeleton = () => (
  <Box>
    {[...Array(5)].map((_, index) => (
      <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
        <Box sx={{ flexGrow: 1 }}>
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="50%" />
        </Box>
      </Box>
    ))}
  </Box>
);