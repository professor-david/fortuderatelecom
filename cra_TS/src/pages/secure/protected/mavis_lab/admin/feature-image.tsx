import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// @mui
import {
  Container,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Checkbox,
  Box,
  Stack,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Link,
  FormControlLabel,
  Radio,
  RadioGroup,
  FormControl,
  FormLabel,
  Switch,
  Chip,
  CircularProgress,
} from '@mui/material';
// react-icons
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineEllipsisVertical
} from 'react-icons/hi2';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';
import { Upload } from '../../../../../components/upload';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import { featureImageService, FeatureImage } from '../../../../../services/admin/feature-image';
import { otherLockService, OtherLock } from '../../../../../services/admin/other-lock';

// ----------------------------------------------------------------------

export default function FeatureImagePage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  
  const [loading, setLoading] = useState(true);
  const [features, setFeatures] = useState<FeatureImage[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<number[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [locks, setLocks] = useState<OtherLock | null>(null);
  const [featureEnabled, setFeatureEnabled] = useState(true);
  const [togglingFeature, setTogglingFeature] = useState(false);
  
  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit'>('add');
  const [editingFeature, setEditingFeature] = useState<FeatureImage | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    link: ''
  });

  // Image upload states
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Load features + feature system lock
  useEffect(() => {
    loadPageData();
  }, []);

  const loadPageData = async () => {
    try {
      setLoading(true);
      const [featuresResponse, lockResponse] = await Promise.all([
        featureImageService.getFeatures(),
        otherLockService.getOtherLock(),
      ]);
      setFeatures(featuresResponse);
      if (lockResponse.locks) {
        setLocks(lockResponse.locks);
        setFeatureEnabled(lockResponse.locks.is_feature);
      }
    } catch (error: any) {
      console.error('Failed to load features:', error);
      setErrors([error.message || 'Failed to load features']);
    } finally {
      setLoading(false);
    }
  };

  const loadFeatures = async () => {
    try {
      const response = await featureImageService.getFeatures();
      setFeatures(response);
    } catch (error: any) {
      console.error('Failed to load features:', error);
      setErrors([error.message || 'Failed to load features']);
    }
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedFeatures(features.map(feature => feature.id));
    } else {
      setSelectedFeatures([]);
    }
  };

  const handleSelectFeature = (featureId: number) => {
    setSelectedFeatures(prev => 
      prev.includes(featureId) 
        ? prev.filter(id => id !== featureId)
        : [...prev, featureId]
    );
  };

  const handleOpenDialog = (mode: 'add' | 'edit', feature?: FeatureImage) => {
    setDialogMode(mode);
    if (mode === 'edit' && feature) {
      setEditingFeature(feature);
      setFormData({
        title: feature.title,
        description: feature.description,
        image: feature.image,
        link: feature.link
      });
    } else {
      setEditingFeature(null);
      setFormData({
        title: '',
        description: '',
        image: '',
        link: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingFeature(null);
    setFormData({
      title: '',
      description: '',
      image: '',
      link: ''
    });
    setImageMode('url');
    setUploadedFile(null);
  };

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async () => {
    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      // Validation
      if (!formData.title.trim()) {
        setErrors(['Title is required']);
        return;
      }
      if (!formData.description.trim()) {
        setErrors(['Description is required']);
        return;
      }

      // Validate image based on mode
      if (imageMode === 'url' && !formData.image.trim()) {
        setErrors(['Image URL is required']);
        return;
      }
      if (imageMode === 'upload' && !uploadedFile) {
        setErrors(['Please select an image file']);
        return;
      }

      // Prepare form data
      const sanitizedFormData = {
        ...formData,
        link: formData.link || '', // Convert empty/null to empty string
        imageFile: imageMode === 'upload' ? (uploadedFile || undefined) : undefined,
      };

      await featureImageService.addFeature(userToken, sanitizedFormData);
      
      enqueueSnackbar('Feature added successfully!', { 
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      handleCloseDialog();
      loadFeatures(); // Reload the list

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to add feature', { 
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Failed to add feature']);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedFeatures.length === 0) return;

    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      // Delete each selected feature
      for (const featureId of selectedFeatures) {
        await featureImageService.deleteFeature(userToken, featureId);
      }

      enqueueSnackbar(`${selectedFeatures.length} feature(s) deleted successfully!`, { 
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      setSelectedFeatures([]);
      loadFeatures(); // Reload the list

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to delete features', { 
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Failed to delete features']);
    }
  };

  const handleToggleFeatureSystem = async (checked: boolean) => {
    if (!locks) {
      enqueueSnackbar('Lock settings not loaded yet', { variant: 'error' });
      return;
    }

    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      setTogglingFeature(true);
      const nextLocks = { ...locks, is_feature: checked };
      await otherLockService.updateOtherLock(userToken, nextLocks);
      setLocks(nextLocks);
      setFeatureEnabled(checked);

      enqueueSnackbar(checked ? 'Feature images enabled' : 'Feature images disabled', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to update feature system', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setTogglingFeature(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Feature Image` : 'Feature Image'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
          <CustomBreadcrumbs
            heading="Feature Image"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'List' },
            ]}
          />
          
          <Button
            variant="contained"
            startIcon={<Iconify icon="eva:plus-fill" />}
            onClick={() => handleOpenDialog('add')}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            New Feature Image
          </Button>
        </Stack>

        <Card sx={{ mb: 3, p: 2.5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Feature Images
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Toggle ON to show feature images on the user dashboard. OFF hides them.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              {togglingFeature ? (
                <CircularProgress size={20} />
              ) : (
                <Switch
                  checked={featureEnabled}
                  onChange={(e) => handleToggleFeatureSystem(e.target.checked)}
                  color="success"
                />
              )}
              <Chip
                label={featureEnabled ? 'Enabled' : 'Disabled'}
                color={featureEnabled ? 'success' : 'default'}
                size="small"
              />
            </Stack>
          </Stack>
        </Card>

        {/* Error Messages */}
        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </Alert>
        )}

        {/* Delete Selected Button */}
        {selectedFeatures.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Button
              variant="outlined"
              color="error"
              startIcon={<Iconify icon="eva:trash-2-fill" />}
              onClick={handleDeleteSelected}
              sx={{ textTransform: 'none' }}
            >
              Delete Selected ({selectedFeatures.length})
            </Button>
          </Box>
        )}

        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={features.length > 0 && selectedFeatures.length === features.length}
                      indeterminate={selectedFeatures.length > 0 && selectedFeatures.length < features.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Image Url</TableCell>
                  <TableCell>Link</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {features.map((feature) => (
                  <TableRow key={feature.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedFeatures.includes(feature.id)}
                        onChange={() => handleSelectFeature(feature.id)}
                      />
                    </TableCell>
                    <TableCell>{feature.title}</TableCell>
                    <TableCell>{feature.description}</TableCell>
                    <TableCell>
                      <Link href={feature.image} target="_blank" rel="noopener" sx={{ fontSize: '0.875rem' }}>
                        {feature.image}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {feature.link ? (
                        <Link href={feature.link} target="_blank" rel="noopener" sx={{ fontSize: '0.875rem' }}>
                          #
                        </Link>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small">
                        <Iconify icon="eva:more-vertical-fill" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                
                {features.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No features found
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Container>

      {/* Add/Edit Feature Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === 'add' ? 'New Feature Image' : 'Edit Feature Image'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Title"
              value={formData.title}
              onChange={handleInputChange('title')}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleInputChange('description')}
            />

            {/* Image Input Mode Selection */}
            <FormControl component="fieldset">
              <FormLabel component="legend">Image Source</FormLabel>
              <RadioGroup
                row
                value={imageMode}
                onChange={(e) => setImageMode(e.target.value as 'url' | 'upload')}
              >
                <FormControlLabel value="url" control={<Radio />} label="Image URL" />
                <FormControlLabel value="upload" control={<Radio />} label="Upload File" />
              </RadioGroup>
            </FormControl>

            {/* Conditional Image Input */}
            {imageMode === 'url' ? (
              <TextField
                fullWidth
                label="Image URL"
                value={formData.image}
                onChange={handleInputChange('image')}
                placeholder="https://example.com/image.png"
              />
            ) : (
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Upload Image
                </Typography>
                <Upload
                  file={uploadedFile}
                  onDrop={(acceptedFiles) => {
                    if (acceptedFiles.length > 0) {
                      setUploadedFile(acceptedFiles[0]);
                    }
                  }}
                  onDelete={() => setUploadedFile(null)}
                  accept={{
                    'image/*': ['.jpeg', '.jpg', '.png']
                  }}
                />
              </Box>
            )}

            <TextField
              fullWidth
              label="Link (Optional)"
              value={formData.link}
              onChange={handleInputChange('link')}
              placeholder="https://example.com"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {dialogMode === 'add' ? 'Add Feature' : 'Update Feature'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
