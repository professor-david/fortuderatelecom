// @mui
import { Button, Stack, Typography, Box } from '@mui/material';
// hooks
import { useSettings } from '../../../hooks/useSettings';
// components
import Iconify from '../../iconify';

// ----------------------------------------------------------------------

export default function SupportOptions() {
  const { general } = useSettings();

  // Format phone number for WhatsApp (remove non-numeric characters)
  const formatPhoneForWhatsApp = (phone: string) => {
    if (!phone) return '';
    return phone.replace(/[^0-9]/g, '');
  };

  // Handle WhatsApp support
  const handleWhatsAppSupport = () => {
    const phoneNumber = formatPhoneForWhatsApp(general?.app_phone || '');
    const message = encodeURIComponent('Hello! I need support with my account.');    
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  // Handle email support
  const handleEmailSupport = () => {
    const email = general?.app_email || '';
    const subject = encodeURIComponent('Support Request');
    const body = encodeURIComponent('Hello,\n\nI need assistance with my account.\n\nThank you.');
    const emailUrl = `mailto:${email}?subject=${subject}&body=${body}`;
    window.open(emailUrl, '_blank');
  };

  // Handle phone call
  const handlePhoneCall = () => {
    const phoneNumber = general?.app_phone || '';
    window.open(`tel:${phoneNumber}`, '_self');
  };

  return (
    <Stack spacing={2}>
      {/* Support Description */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Need help? Contact our support team through any of these channels:
        </Typography>
      </Box>

      {/* WhatsApp Support */}
      <Button
        variant="outlined"
        fullWidth
        onClick={handleWhatsAppSupport}
        startIcon={<Iconify icon="ic:baseline-whatsapp" />}
        sx={{
          py: 1.5,
          color: '#25D366',
          borderColor: '#25D366',
          '&:hover': {
            borderColor: '#25D366',
            backgroundColor: 'rgba(37, 211, 102, 0.08)',
          },
        }}
      >
        WhatsApp Support
      </Button>

      {/* Email Support */}
      <Button
        variant="outlined"
        fullWidth
        onClick={handleEmailSupport}
        startIcon={<Iconify icon="eva:email-fill" />}
        sx={{
          py: 1.5,
          color: 'primary.main',
          borderColor: 'primary.main',
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'primary.lighter',
          },
        }}
      >
        Email Support
      </Button>

      {/* Phone Support */}
      <Button
        variant="outlined"
        fullWidth
        onClick={handlePhoneCall}
        startIcon={<Iconify icon="eva:phone-fill" />}
        sx={{
          py: 1.5,
          color: 'success.main',
          borderColor: 'success.main',
          '&:hover': {
            borderColor: 'success.main',
            backgroundColor: 'success.lighter',
          },
        }}
      >
        Call Support
      </Button>

      {/* Support Info */}
      <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
          <strong>Support Hours:</strong> 24/7 Available
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
          <strong>Phone:</strong> {general?.app_phone || 'Not available'}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
          <strong>Email:</strong> {general?.app_email || 'Not available'}
        </Typography>
      </Box>
    </Stack>
  );
}
