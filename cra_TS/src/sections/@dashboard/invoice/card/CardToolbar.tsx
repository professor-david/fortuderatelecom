// react
import { useState, ReactNode } from 'react';
// @mui
import { Stack, Button, CircularProgress } from '@mui/material';
// react-pdf
import { PDFDownloadLink } from '@react-pdf/renderer';
// components
import Iconify from '../../../../components/iconify';
import CustomBreadcrumbs from '../../../../components/custom-breadcrumbs';
import { PATH_DASHBOARD } from '../../../../routes/paths';
//
import CardPreviewDialog from './CardPreviewDialog';

// ----------------------------------------------------------------------

type Props = {
  heading: string;
  appName: string;
  fileName?: string;
  onDownload?: () => void;
  pdfDocument?: React.ReactElement;
  previewContent?: ReactNode;
};

export default function CardToolbar({
  heading,
  appName,
  fileName,
  onDownload,
  pdfDocument,
  previewContent,
}: Props) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const downloadName = fileName || `${appName.replace(/\s+/g, '-')}-cards.pdf`;
  const canPreview = Boolean(previewContent || pdfDocument);

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      alignItems={{ xs: 'stretch', md: 'center' }}
      justifyContent="space-between"
      spacing={{ xs: 2, md: 2 }}
      className="no-print"
      sx={{ mb: { xs: 2.5, md: 3 } }}
    >
      <CustomBreadcrumbs
        heading={heading}
        links={[
          { name: 'Dashboard', href: PATH_DASHBOARD.root },
          { name: 'Receipt' },
        ]}
        sx={{ mb: 0 }}
      />

      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
        <Button
          variant="contained"
          size="medium"
          startIcon={<Iconify icon="eva:eye-fill" width={18} />}
          onClick={() => setPreviewOpen(true)}
          disabled={!canPreview}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 1.5,
            px: { md: 2.25 },
          }}
        >
          Preview
        </Button>

        {pdfDocument ? (
          <PDFDownloadLink
            document={pdfDocument}
            fileName={downloadName}
            style={{ textDecoration: 'none' }}
          >
            {({ loading }) => (
              <Button
                variant="contained"
                color="secondary"
                size="medium"
                disabled={loading}
                startIcon={
                  loading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <Iconify icon="eva:download-fill" width={18} />
                  )
                }
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 1.5,
                  px: { md: 2.25 },
                }}
              >
                {loading ? 'Preparing…' : 'Download Cards'}
              </Button>
            )}
          </PDFDownloadLink>
        ) : (
          <Button
            variant="contained"
            color="secondary"
            size="medium"
            startIcon={<Iconify icon="eva:download-fill" width={18} />}
            onClick={onDownload}
            disabled={!onDownload}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 1.5,
              px: { md: 2.25 },
            }}
          >
            Download Cards
          </Button>
        )}
      </Stack>

      <CardPreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        pdfDocument={pdfDocument}
        previewContent={previewContent}
        fileName={downloadName}
      />
    </Stack>
  );
}
