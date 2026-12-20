// @mui
import { Box, Stack, Typography } from '@mui/material';
// components
import Logo from '../../components/logo';
import Iconify from '../../components/iconify';
//
import {
  StyledRoot,
  StyledSection,
  StyledContent,
  ShapesLayer,
  FloatingShape,
  PatternLayer,
  PatternCircle,
  SectionContent,
  FeatureGrid,
  FeatureCard,
  DevBadge,
  FormCard,
  MobileBg,
} from './styles';

// ----------------------------------------------------------------------

type Props = {
  title?: string;
  /** Wider card for longer forms (e.g. register) */
  wide?: boolean;
  children: React.ReactNode;
};

const FEATURES = [
  { icon: 'eva:flash-fill', label: 'Fast & Secure' },
  { icon: 'eva:award-fill', label: 'Premium Quality' },
  { icon: 'eva:compass-fill', label: 'Goal Focused' },
  { icon: 'eva:star-fill', label: 'Excellence' },
];

function BgDecor() {
  return (
    <>
      <ShapesLayer>
        <FloatingShape shape={1} className="floating-shape shape-1" />
        <FloatingShape shape={2} className="floating-shape shape-2" />
        <FloatingShape shape={3} className="floating-shape shape-3" />
        <FloatingShape shape={4} className="floating-shape shape-4" />
        <FloatingShape shape={5} className="floating-shape shape-5" />
      </ShapesLayer>
      <PatternLayer>
        <PatternCircle className="pattern-element circle-1" size={480} top="-18%" left="-22%" />
        <PatternCircle className="pattern-element circle-2" size={320} top="34%" left="52%" delay="1.5s" />
        <PatternCircle className="pattern-element circle-3" size={200} top="70%" left="6%" delay="3s" />
      </PatternLayer>
    </>
  );
}

export default function LoginLayout({ children, title, wide }: Props) {
  return (
    <StyledRoot>
      {/* Mobile / tablet: blue panel becomes full-page background */}
      <MobileBg>
        <BgDecor />
      </MobileBg>

      <StyledSection>
        <BgDecor />

        <SectionContent>
          <Box>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                letterSpacing: '-0.03em',
                mb: 1.5,
                fontSize: { md: '2.5rem', lg: '2.85rem' },
                lineHeight: 1.15,
              }}
            >
              {title || 'Welcome Back'}
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 400,
                opacity: 0.88,
                lineHeight: 1.6,
                maxWidth: 400,
                mx: 'auto',
                fontSize: { md: '1rem', lg: '1.05rem' },
              }}
            >
              Sign in to continue your journey with us and access all amazing features
            </Typography>
          </Box>

          <Stack direction="row" spacing={5} justifyContent="center">
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                10K+
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.75, mt: 0.25 }}>
                Happy Users
              </Typography>
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                99%
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.75, mt: 0.25 }}>
                Satisfaction
              </Typography>
            </Box>
          </Stack>

          <FeatureGrid>
            {FEATURES.map((item) => (
              <FeatureCard key={item.label}>
                <Iconify icon={item.icon} width={26} sx={{ color: 'secondary.main', opacity: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.25 }}>
                  {item.label}
                </Typography>
              </FeatureCard>
            ))}
          </FeatureGrid>
        </SectionContent>

        <DevBadge>
          <Typography variant="caption" sx={{ opacity: 0.9, letterSpacing: 0.3, fontWeight: 500 }}>
            Developed By Mavis Lab Limited
          </Typography>
        </DevBadge>
      </StyledSection>

      <StyledContent
        sx={
          wide
            ? {
                py: { xs: 2, md: 3 },
                px: { xs: 1.5, md: 3 },
              }
            : undefined
        }
      >
        <FormCard
          sx={
            wide
              ? {
                  maxWidth: { xs: 1, sm: 560, md: 640 },
                  py: { xs: 2.5, sm: 3.5 },
                  px: { xs: 2, sm: 3.5 },
                }
              : undefined
          }
        >
          <Stack alignItems="center" sx={{ mb: wide ? 1.5 : 3 }}>
            <Logo
              src="/logo/white_fire_logo.png"
              sx={{
                width: wide ? 168 : 180,
                height: 'auto',
                maxHeight: wide ? 56 : 64,
              }}
            />
          </Stack>
          <Stack sx={{ width: 1 }}>{children}</Stack>
        </FormCard>
      </StyledContent>
    </StyledRoot>
  );
}
