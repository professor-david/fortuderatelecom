import { Box, Tabs, Tab } from '@mui/material';
import { USER_HISTORY_STATUS_TABS } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

type Props = {
  value: string;
  onChange: (value: string) => void;
};

/**
 * Compact pill filter — scrollable on mobile so tabs aren’t cut off.
 */
export default function UserHistoryStatusTabs({ value, onChange }: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: { xs: 'flex-start', sm: 'center' },
        width: 1,
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        // Keep horizontal swipe usable on phones
        touchAction: 'pan-x',
        mx: { xs: -0.5, sm: 0 },
        px: { xs: 0.5, sm: 0 },
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      <Box
        sx={{
          display: 'inline-flex',
          p: '4px',
          borderRadius: 999,
          bgcolor: 'background.neutral',
          flexShrink: 0,
          maxWidth: 'none',
        }}
      >
        <Tabs
          value={value}
          onChange={(_, next) => onChange(String(next))}
          variant="scrollable"
          scrollButtons={false}
          allowScrollButtonsMobile
          sx={{
            minHeight: 48,
            '& .MuiTabs-scroller': {
              overflow: 'visible !important',
            },
            '& .MuiTabs-flexContainer': {
              gap: 0,
            },
            '& .MuiTab-root': {
              position: 'relative',
              zIndex: 1,
              minHeight: 48,
              minWidth: 'unset',
              flex: 'none',
              py: 0,
              px: { xs: 1.5, sm: 1.75 },
              textTransform: 'none',
              fontWeight: 700,
              fontSize: { xs: 14, sm: 15 },
              lineHeight: 1.3,
              color: 'text.secondary',
              borderRadius: 999,
              whiteSpace: 'nowrap',
              '&.Mui-selected': {
                color: 'common.black',
              },
            },
            '& .MuiTabs-indicator': {
              zIndex: 0,
              top: 0,
              bottom: 0,
              height: '100%',
              borderRadius: 999,
              bgcolor: 'primary.main',
            },
          }}
        >
          {USER_HISTORY_STATUS_TABS.map((tab) => (
            <Tab key={tab.value} value={tab.value} label={tab.label} disableRipple />
          ))}
        </Tabs>
      </Box>
    </Box>
  );
}
