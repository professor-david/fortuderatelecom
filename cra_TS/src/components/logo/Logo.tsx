import { forwardRef } from 'react';
import { Link as RouterLink } from 'react-router-dom';
// @mui
import { Box, Link, BoxProps } from '@mui/material';

// ----------------------------------------------------------------------

export interface LogoProps extends BoxProps {
  disabledLink?: boolean;
  /** Override default mark; use full wordmark on auth/marketing surfaces */
  src?: string;
}

const Logo = forwardRef<HTMLDivElement, LogoProps>(
  ({ disabledLink = false, src = '/logo/receipt-logo.png', sx, ...other }, ref) => {
    const logo = (
      <Box
        ref={ref}
        component="img"
        src={src}
        sx={{
          width: 56,
          height: 56,
          cursor: 'pointer',
          objectFit: 'contain',
          display: 'block',
          ...sx,
        }}
        {...other}
      />
    );

    if (disabledLink) {
      return logo;
    }

    return (
      <Link component={RouterLink} to="/" sx={{ display: 'contents' }}>
        {logo}
      </Link>
    );
  }
);

export default Logo;
