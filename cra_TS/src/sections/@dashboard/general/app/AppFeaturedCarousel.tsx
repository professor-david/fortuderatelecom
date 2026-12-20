// @mui
import { alpha, useTheme, styled } from '@mui/material/styles';
import { Box, Card, CardContent, Typography, CardProps } from '@mui/material';
// utils
import { bgGradient } from '../../../../utils/cssStyles';
// components
import Image from '../../../../components/image';
import Carousel, { CarouselDots } from '../../../../components/carousel';

// ----------------------------------------------------------------------

const StyledOverlay = styled('div')(({ theme }) => ({
  ...bgGradient({
    startColor: `${alpha(theme.palette.common.black, 0)} 0%`,
    endColor: `${alpha(theme.palette.common.black, 0.4)} 75%`,
  }),
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 8,
  position: 'absolute',
}));

// ----------------------------------------------------------------------

type ItemProps = {
  id: string;
  image: string;
  title: string;
  description?: string;
};

interface Props extends CardProps {
  list: ItemProps[];
}

export default function AppFeaturedCarousel({ list, ...other }: Props) {
  const theme = useTheme();

  // Only enable carousel features if there are multiple items
  const hasMultipleItems = list.length > 1;

  const carouselSettings = {
    speed: 1000,
    dots: hasMultipleItems,
    arrows: false,
    autoplay: hasMultipleItems,
    slidesToShow: 1,
    slidesToScroll: 1,
    rtl: Boolean(theme.direction === 'rtl'),
    ...(hasMultipleItems && CarouselDots({
      sx: {
        right: 24,
        bottom: 24,
        position: 'absolute',
      },
    })),
  };

  return (
    <Card {...other}>
      <Carousel {...carouselSettings}>
        {list.map((item) => (
          <CarouselItem key={item.id} item={item} />
        ))}
      </Carousel>
    </Card>
  );
}

// ----------------------------------------------------------------------

type CarouselItemProps = {
  item: ItemProps;
};

function CarouselItem({ item }: CarouselItemProps) {
  const { image, title, description } = item;

  return (
    <Box sx={{ position: 'relative' }}>
      <CardContent
        sx={{
          left: 0,
          bottom: 0,
          zIndex: 9,
          maxWidth: '80%',
          position: 'absolute',
          color: 'common.white',
          pb: 2,
        }}
      >
        <Typography variant="overline" sx={{ opacity: 0.48, mb: 0.5 }}>
          Featured
        </Typography>

        <Typography noWrap variant="h5" sx={{ mt: 0.5, mb: 1 }}>
          {title}
        </Typography>

        {description && (
          <Typography variant="body2" sx={{ opacity: 0.9, lineHeight: 1.4 }}>
            {description}
          </Typography>
        )}
      </CardContent>

      <StyledOverlay />

      <Image
        alt={title}
        src={image}
        sx={{
          height: { xs: 180, md: 200, xl: 220 },
        }}
      />
    </Box>
  );
}

