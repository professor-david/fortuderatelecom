import { m } from 'framer-motion';
import { useState, useRef } from 'react';
// @mui
import { alpha, useTheme, styled } from '@mui/material/styles';
import { Stack, Card, Typography, Link, CardProps, Box } from '@mui/material';
// components
import Image from '../../../../components/image';
import { MotionContainer, varFade } from '../../../../components/animate';
import Carousel, { CarouselDots, CarouselArrows } from '../../../../components/carousel';

// ----------------------------------------------------------------------

const StyledOverlay = styled('div')(({ theme }) => ({
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 8,
  position: 'absolute',
  backgroundColor: alpha(theme.palette.grey[900], 0.2), // Even more transparent for better image visibility
}));

// ----------------------------------------------------------------------

type ItemProps = {
  id: string;
  image: string;
  title: string;
  description: string;
};

interface Props extends CardProps {
  list: ItemProps[];
}

export default function AppFeatured({ list, ...other }: Props) {
  const theme = useTheme();

  const carouselRef = useRef<Carousel>(null);

  const [currentIndex, setCurrentIndex] = useState(theme.direction === 'rtl' ? list.length - 1 : 0);

  // Only enable carousel features if there are multiple items
  const hasMultipleItems = list.length > 1;

  const carouselSettings = {
    speed: 800,
    dots: hasMultipleItems,
    arrows: false,
    autoplay: hasMultipleItems,
    slidesToShow: 1,
    slidesToScroll: 1,
    rtl: Boolean(theme.direction === 'rtl'),
    beforeChange: (current: number, next: number) => setCurrentIndex(next),
    ...(hasMultipleItems && CarouselDots({
      sx: {
        top: 20,
        left: 20,
        position: 'absolute',
      },
    })),
  };

  const handlePrev = () => {
    carouselRef.current?.slickPrev();
  };

  const handleNext = () => {
    carouselRef.current?.slickNext();
  };

  return (
    <Card {...other} sx={{ overflow: 'hidden', borderRadius: 2, position: 'relative', ...other.sx }}>
      <Carousel ref={carouselRef} {...carouselSettings}>
        {list.map((app, index) => (
          <CarouselItem key={app.id} item={app} isActive={index === currentIndex} />
        ))}
      </Carousel>

      {hasMultipleItems && (
        <CarouselArrows
          filled
          onNext={handleNext}
          onPrevious={handlePrev}
          leftButtonProps={{
            sx: {
              left: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              position: 'absolute',
            },
          }}
          rightButtonProps={{
            sx: {
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              position: 'absolute',
            },
          }}
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 10,
            pointerEvents: 'none',
            '& button': {
              pointerEvents: 'auto',
            },
          }}
        />
      )}
    </Card>
  );
}

// ----------------------------------------------------------------------

type CarouselItemProps = {
  item: ItemProps;
  isActive?: boolean;
};

function CarouselItem({ item, isActive }: CarouselItemProps) {
  const { image, title, description } = item;

  return (
    <MotionContainer action animate={isActive} sx={{ position: 'relative', height: '100%' }}>
      {/* Text overlay - only show if there's content */}
      {(title || description) && (
        <Stack
          spacing={1}
          sx={{
            p: { xs: 2, sm: 3 },
            width: 1,
            height: 1,
            zIndex: 9,
            textAlign: 'center',
            position: 'absolute',
            color: 'common.white',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            top: 0,
            left: 0,
          }}
        >
         
        </Stack>
      )}

      {/* Only show overlay if there's text content */}
      {(title || description) && <StyledOverlay />}

      <Box
        component="img"
        alt={title || 'Featured Image'}
        src={image}
        sx={{
          height: { xs: 200, sm: 240, md: 280, xl: 320 },
          width: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          display: 'block',
          borderRadius: 1,
        }}
        onError={(e) => {
          // Fallback to placeholder if image fails to load
          const target = e.target as HTMLImageElement;
         // target.src = '';
        }}
      />
    </MotionContainer>
  );
}
