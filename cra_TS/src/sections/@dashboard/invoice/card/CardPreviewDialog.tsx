import { ReactNode } from 'react';
// @mui
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
// react-pdf
import { PDFDownloadLink } from '@react-pdf/renderer';
// components
import Iconify from '../../../../components/iconify';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  pdfDocument?: React.ReactElement;
  previewContent?: ReactNode;
  fileName?: string;
};

export default function CardPreviewDialog({
  open,
  onClose,
  pdfDocument,
  previewContent,
  fileName = 'cards.pdf',
}: Props) {
  return (
    <Dialog fullScreen open={open} onClose={onClose}>
      <Box
        sx={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#525659',
        }}
      >
        <DialogActions
          sx={{
            flexShrink: 0,
            zIndex: 9,
            px: 2,
            py: 1.25,
            justifyContent: 'space-between',
            boxShadow: (t) => t.customShadows.z8,
            bgcolor: 'background.paper',
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700, pl: 1 }}>
            Receipt Preview
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            {pdfDocument && (
              <PDFDownloadLink
                document={pdfDocument}
                fileName={fileName}
                style={{ textDecoration: 'none' }}
              >
                {({ loading }) => (
                  <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    disabled={loading}
                    startIcon={
                      loading ? (
                        <CircularProgress size={14} color="inherit" />
                      ) : (
                        <Iconify icon="eva:download-fill" width={18} />
                      )
                    }
                    sx={{ textTransform: 'none', fontWeight: 700 }}
                  >
                    {loading ? 'Preparing…' : 'Download Cards PDF'}
                  </Button>
                )}
              </PDFDownloadLink>
            )}
            <Tooltip title="Close">
              <IconButton color="inherit" onClick={onClose}>
                <Iconify icon="eva:close-fill" />
              </IconButton>
            </Tooltip>
          </Stack>
        </DialogActions>

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            py: { xs: 2, md: 4 },
            px: 2,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 480,
              position: 'relative',
              bgcolor: 'background.paper',
              borderRadius: 2,
              boxShadow: '0 8px 32px rgba(0,0,0,0.28)',
              overflow: 'hidden',
              mb: 4,
            }}
          >
            {previewContent}
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
}
