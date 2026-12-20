// @mui
import { styled, keyframes, alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

const floatSlow = keyframes`
  0%   { transform: translate(0, 0) rotate(0deg); }
  25%  { transform: translate(30px, -40px) rotate(90deg); }
  50%  { transform: translate(-20px, 20px) rotate(180deg); }
  75%  { transform: translate(40px, 30px) rotate(270deg); }
  100% { transform: translate(0, 0) rotate(360deg); }
`;

const floatMedium = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  50%      { transform: translate(-35px, -25px) scale(1.08); }
`;

const floatFast = keyframes`
  0%   { transform: translateY(0) rotate(0deg); }
  50%  { transform: translateY(-50px) rotate(180deg); }
  100% { transform: translateY(0) rotate(360deg); }
`;

const pulseRing = keyframes`
  0%, 100% { opacity: 0.15; transform: scale(1); }
  50%      { opacity: 0.32; transform: scale(1.06); }
`;

export const StyledRoot = styled('main')(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  position: 'relative',
  overflowX: 'hidden',
  overflowY: 'auto',
  background: `
    radial-gradient(ellipse 70% 50% at 85% 20%, ${alpha(theme.palette.secondary.main, 0.35)} 0%, transparent 50%),
    radial-gradient(ellipse 80% 60% at 50% 35%, ${alpha(theme.palette.primary.light, 0.4)} 0%, transparent 55%),
    linear-gradient(155deg, ${theme.palette.primary.darker} 0%, ${theme.palette.primary.dark} 42%, ${theme.palette.primary.main} 100%)
  `,
  [theme.breakpoints.up('md')]: {
    background: 'transparent',
  },
}));

export const MobileBg = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: 0,
  pointerEvents: 'none',
  overflow: 'hidden',
  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}));

export const StyledSection = styled('div')(({ theme }) => ({
  display: 'none',
  position: 'relative',
  overflow: 'hidden',
  color: theme.palette.common.white,
  background: `
    radial-gradient(ellipse 70% 50% at 90% 15%, ${alpha(theme.palette.secondary.main, 0.4)} 0%, transparent 52%),
    radial-gradient(ellipse 80% 60% at 40% 40%, ${alpha(theme.palette.primary.light, 0.4)} 0%, transparent 55%),
    linear-gradient(155deg, ${theme.palette.primary.darker} 0%, ${theme.palette.primary.dark} 42%, ${theme.palette.primary.main} 100%)
  `,
  [theme.breakpoints.up('md')]: {
    width: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    padding: theme.spacing(8, 7),
    position: 'sticky',
    top: 0,
    alignSelf: 'flex-start',
    minHeight: '100vh',
    height: '100vh',
  },
}));

export const ShapesLayer = styled('div')(() => ({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  overflow: 'hidden',
  zIndex: 0,
}));

export const FloatingShape = styled('div')<{ shape: 1 | 2 | 3 | 4 | 5 }>(({ theme, shape }) => {
  const white = alpha(theme.palette.common.white, 0.22);
  const soft = alpha(theme.palette.primary.lighter, 0.2);
  const gold = alpha(theme.palette.secondary.main, 0.28);

  const base = {
    position: 'absolute' as const,
    borderRadius: '50%',
    border: `1px solid ${alpha(theme.palette.secondary.main, 0.28)}`,
    background: `radial-gradient(circle at 32% 28%, ${white}, ${gold} 40%, ${soft} 65%, transparent 72%)`,
  };

  const variants = {
    1: {
      width: 280,
      height: 280,
      top: '-6%',
      left: '-8%',
      opacity: 0.45,
      animation: `${floatSlow} 22s ease-in-out infinite`,
    },
    2: {
      width: 160,
      height: 160,
      top: '18%',
      right: '4%',
      opacity: 0.35,
      animation: `${floatMedium} 16s ease-in-out infinite`,
    },
    3: {
      width: 100,
      height: 100,
      bottom: '32%',
      left: '10%',
      opacity: 0.4,
      animation: `${floatFast} 14s ease-in-out infinite`,
    },
    4: {
      width: 220,
      height: 220,
      bottom: '-4%',
      right: '-4%',
      opacity: 0.3,
      animation: `${floatSlow} 28s ease-in-out infinite reverse`,
    },
    5: {
      width: 70,
      height: 70,
      top: '52%',
      left: '42%',
      opacity: 0.5,
      animation: `${floatMedium} 12s ease-in-out infinite`,
    },
  };

  return { ...base, ...variants[shape] };
});

export const PatternLayer = styled('div')(() => ({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  zIndex: 0,
}));

export const PatternCircle = styled('div')<{ size: number; top: string; left: string; delay?: string }>(
  ({ theme, size, top, left, delay = '0s' }) => ({
    position: 'absolute',
    width: size,
    height: size,
    top,
    left,
    borderRadius: '50%',
    border: `1px solid ${alpha(theme.palette.common.white, 0.14)}`,
    animation: `${pulseRing} 9s ease-in-out infinite`,
    animationDelay: delay,
  })
);

export const SectionContent = styled('div')(({ theme }) => ({
  position: 'relative',
  zIndex: 1,
  width: '100%',
  maxWidth: 460,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  gap: theme.spacing(3),
}));

export const FeatureGrid = styled('div')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: theme.spacing(1.5),
  width: '100%',
  maxWidth: 360,
  margin: '0 auto',
}));

export const FeatureCard = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  gap: theme.spacing(0.75),
  minHeight: 108,
  padding: theme.spacing(2, 2.25),
  borderRadius: 16,
  background: alpha(theme.palette.common.white, 0.1),
  border: `1px solid ${alpha(theme.palette.secondary.main, 0.35)}`,
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  boxSizing: 'border-box',
  transition: 'transform 0.25s ease, background 0.25s ease, border-color 0.25s ease',
  '&:hover': {
    transform: 'translateY(-3px)',
    background: alpha(theme.palette.common.white, 0.16),
    borderColor: alpha(theme.palette.secondary.main, 0.55),
  },
}));

export const DevBadge = styled('div')(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  right: theme.spacing(4),
  bottom: theme.spacing(4),
  display: 'inline-flex',
  alignItems: 'center',
  padding: theme.spacing(0.85, 1.75),
  borderRadius: 999,
  background: alpha(theme.palette.common.white, 0.1),
  border: `1px solid ${alpha(theme.palette.common.white, 0.18)}`,
  backdropFilter: 'blur(8px)',
}));

export const StyledContent = styled('div')(({ theme }) => ({
  width: '100%',
  display: 'flex',
  minHeight: '100vh',
  justifyContent: 'center',
  alignItems: 'flex-start',
  padding: theme.spacing(2.5, 1.5),
  position: 'relative',
  zIndex: 1,
  background: 'transparent',
  boxSizing: 'border-box',
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4, 2),
  },
  [theme.breakpoints.up('md')]: {
    width: '50%',
    flexShrink: 0,
    padding: theme.spacing(6, 4),
    background: theme.palette.common.white,
  },
}));

export const FormCard = styled('div')(({ theme }) => ({
  width: '100%',
  maxWidth: 440,
  margin: 'auto',
  padding: theme.spacing(2.5, 2),
  borderRadius: 20,
  background: theme.palette.common.white,
  boxShadow: `0 18px 48px ${alpha(theme.palette.common.black, 0.18)}`,
  border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4, 3.5),
    borderRadius: 24,
  },
  [theme.breakpoints.up('md')]: {
    maxWidth: 480,
    padding: theme.spacing(5, 4),
    boxShadow: `0 18px 48px ${alpha(theme.palette.primary.darker, 0.08)}`,
  },
}));
