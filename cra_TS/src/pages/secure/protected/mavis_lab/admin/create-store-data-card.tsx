import { useState, useEffect, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// @mui
import { 
  Container, 
  Typography, 
  Stack, 
  Box, 
  Button, 
  TextField,
  MenuItem,
  Grid,
  Divider,
  Alert,
  CircularProgress,
  FormControlLabel,
  Switch,
  FormControl,
  InputLabel,
  Select,
  Tabs,
  Tab,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material';

// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// services
import { dataCardDumpsService, AddDataCardDumpRequest } from '../../../../../services/admin/store-data-card';
import { dataCardPlansService } from '../../../../../services/admin/data-card-plans';

// utils
import { parseCSV, parseExcel, validateParsedCards, ParsedCardData } from '../../../../../utils/fileParser';

// ----------------------------------------------------------------------

export default function CreateStoreDataCardPage() {
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [dataCardPlans, setDataCardPlans] = useState<any[]>([]);
  // plan_status: false/0 = available (not sold), true/1 = sold/unavailable — matches manual Self sell
  const [formData, setFormData] = useState<AddDataCardDumpRequest>({
    network: '',
    pin: '',
    data_card_id: '',
    serial: '',
    plan_status: false,
    generate_serial: true
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // File upload state
  const [uploadTab, setUploadTab] = useState(0); // 0 = manual, 1 = file upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedCards, setParsedCards] = useState<ParsedCardData[]>([]);
  const [parsingErrors, setParsingErrors] = useState<Array<{ data: ParsedCardData; errors: string[] }>>([]);
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [totalCardCount, setTotalCardCount] = useState(0);
  const [totalErrorCount, setTotalErrorCount] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Network options
  const networkOptions = [
    { value: 'MTN', label: 'MTN' },
    { value: 'AIRTEL', label: 'AIRTEL' },
    { value: 'GLO', label: 'GLO' },
    { value: '9MOBILE', label: '9MOBILE' }
  ];

  // Load data card plans
  useEffect(() => {
    const loadPlans = async () => {
      try {
        const plans = await dataCardPlansService.getDataCardPlans();
        console.log('📋 [CreateStoreDataCard] Loaded plans:', plans);
        setDataCardPlans(plans || []);
      } catch (error: any) {
        console.error('❌ [CreateStoreDataCard] Error loading plans:', error);
        enqueueSnackbar(error.message || 'Error loading data card plans', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        setDataCardPlans([]);
      }
    };
    loadPlans();
  }, [enqueueSnackbar]);

  // Filter plans by selected network
  const filteredPlans = formData.network
    ? dataCardPlans.filter(plan => plan.network?.toUpperCase() === formData.network.toUpperCase())
    : dataCardPlans;

  // Handle form field changes
  const handleFieldChange = (field: keyof AddDataCardDumpRequest, value: any) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      
      // If network changes, clear data_card_id if it doesn't match the new network
      if (field === 'network') {
        const selectedPlan = dataCardPlans.find(p => p.plan_id === newData.data_card_id);
        if (selectedPlan && selectedPlan.network?.toUpperCase() !== value.toUpperCase()) {
          newData.data_card_id = '';
        }
      }
      
      return newData;
    });
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.network) newErrors.network = 'Network is required';
    if (!formData.pin) newErrors.pin = 'PIN is required';
    if (!formData.data_card_id) newErrors.data_card_id = 'Data Card Plan is required';
    if (!formData.generate_serial && !formData.serial) {
      newErrors.serial = 'Serial number is required when auto-generate is disabled';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle file selection
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file type
    const isCSV = file.name.endsWith('.csv');
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    
    if (!isCSV && !isExcel) {
      enqueueSnackbar('Please select a CSV or Excel file (.csv, .xlsx, .xls)', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    setSelectedFile(file);
    setParsing(true);

    try {
      // Parse file (CSV or Excel)
      const parsed = await parseExcel(file);
      
      const validation = validateParsedCards(parsed);
      
      // For large files, only store preview in state, not all cards
      const previewLimit = 100;
      const validPreview = validation.valid.slice(0, previewLimit);
      const errorPreview = validation.invalid.slice(0, 50); // Limit errors too
      
      setParsedCards(validPreview); // Only store preview for display
      setParsingErrors(errorPreview); // Only store error preview
      setTotalCardCount(validation.valid.length); // Store total count
      setTotalErrorCount(validation.invalid.length); // Store total error count

      // Store all valid cards in a ref for submission (not in state to avoid re-renders)
      (window as any).__parsedCardsForUpload = validation.valid;

      if (validation.valid.length > 0) {
        enqueueSnackbar(`Successfully parsed ${validation.valid.length} card(s) from ${isCSV ? 'CSV' : 'Excel'} file${validation.valid.length > previewLimit ? ` (showing first ${previewLimit} in preview)` : ''}`, {
          variant: 'success',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
      }

      if (validation.invalid.length > 0) {
        enqueueSnackbar(`${validation.invalid.length} card(s) had errors${validation.invalid.length > 50 ? ` (showing first 50 in preview)` : ''}.`, {
          variant: 'warning',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
      }
    } catch (error: any) {
      console.error('❌ [CreateStoreDataCard] Error parsing file:', error);
      enqueueSnackbar(error.message || 'Error parsing file', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setParsing(false);
    }
  };

  // Handle bulk upload submission
  const handleBulkUpload = async () => {
    if (!formData.network || !formData.data_card_id) {
      enqueueSnackbar('Please select Network and Data Card Plan first', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    // Get all cards from ref (not just preview)
    const allCards = (window as any).__parsedCardsForUpload as ParsedCardData[] || parsedCards;
    
    if (!allCards || allCards.length === 0) {
      enqueueSnackbar('No valid cards to upload. Please select a file first.', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setUploading(true);

      // Group cards by PIN (combine PINs for same request)
      const pins = allCards.map(card => card.pin).join(',');
      const serials = allCards
        .map(card => card.serial)
        .filter(s => s && s.trim() !== '')
        .join(',');

      const bulkData: AddDataCardDumpRequest = {
        network: formData.network,
        data_card_id: formData.data_card_id,
        pin: pins,
        serial: serials || undefined,
        plan_status: formData.plan_status,
        generate_serial: !serials || serials.trim() === ''
      };

      console.log('📝 [CreateStoreDataCard] Bulk uploading:', bulkData);
      console.log('📊 [CreateStoreDataCard] Cards count:', allCards.length);

      await dataCardDumpsService.addDataCardDump(bulkData);
      
      enqueueSnackbar(`Successfully uploaded ${allCards.length} card(s)!`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Reset
      setSelectedFile(null);
      setParsedCards([]);
      setParsingErrors([]);
      setTotalCardCount(0);
      setTotalErrorCount(0);
      (window as any).__parsedCardsForUpload = null;
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Navigate back or reset
      navigate(PATH_ADMIN.storeDataCard);
    } catch (error: any) {
      console.error('❌ [CreateStoreDataCard] Error bulk uploading:', error);
      enqueueSnackbar(error.message || 'Error uploading cards', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setUploading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (stayOnPage: boolean = false) => {
    if (!validateForm()) {
      enqueueSnackbar('Please fix the errors in the form', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      setLoading(true);
      console.log('📝 [CreateStoreDataCard] Submitting:', formData);

      await dataCardDumpsService.addDataCardDump(formData);
      
      enqueueSnackbar('Store data cards added successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      if (!stayOnPage) {
        // Go back to list
        navigate(PATH_ADMIN.storeDataCard);
      } else {
        // Reset form
        setFormData({
          network: '',
          pin: '',
          data_card_id: '',
          serial: '',
          plan_status: false,
          generate_serial: true
        });
        setErrors({});
      }
    } catch (error: any) {
      console.error('❌ [CreateStoreDataCard] Error adding cards:', error);
      enqueueSnackbar(error.message || 'Error adding store data cards', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Create Store Data Card` : 'Create Store Data Card'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Create Store Data Card"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Store Data Card', href: PATH_ADMIN.storeDataCard },
            { name: 'Create' },
          ]}
        />

        <Box sx={{ mt: 3 }}>
          <Stack spacing={3}>
            {/* Tabs for Manual vs File Upload */}
            <Paper sx={{ p: 2 }}>
              <Tabs value={uploadTab} onChange={(e, newValue) => setUploadTab(newValue)}>
                <Tab label="Manual Entry" icon={<Iconify icon="eva:edit-fill" />} iconPosition="start" />
                <Tab label="Upload CSV/Excel" icon={<Iconify icon="eva:upload-fill" />} iconPosition="start" />
              </Tabs>
            </Paper>

            {uploadTab === 0 ? (
              <>
                {/* Manual Entry Form */}
                <Grid container spacing={3}>
                {/* Network */}
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth error={!!errors.network} required>
                    <InputLabel>Network</InputLabel>
                    <Select
                      value={formData.network}
                      label="Network"
                      onChange={(e) => handleFieldChange('network', e.target.value)}
                    >
                      {networkOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.network && (
                      <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                        {errors.network}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>

                {/* Data Card Plan - Filtered by Network */}
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth error={!!errors.data_card_id} required disabled={!formData.network || filteredPlans.length === 0}>
                    <InputLabel>Data Card Plan</InputLabel>
                    <Select
                      value={formData.data_card_id}
                      label="Data Card Plan"
                      onChange={(e) => handleFieldChange('data_card_id', e.target.value)}
                    >
                      {filteredPlans.length === 0 ? (
                        <MenuItem disabled>
                          {!formData.network ? 'Select a network first' : 'No plans available for this network'}
                        </MenuItem>
                      ) : (
                        filteredPlans.map((plan) => (
                          <MenuItem key={plan.plan_id} value={plan.plan_id}>
                            {plan.name} {plan.plan_size} ({plan.network}) - {plan.plan_type}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                    {(errors.data_card_id || (!formData.network || filteredPlans.length === 0)) && (
                      <Typography variant="caption" color={errors.data_card_id ? "error" : "text.secondary"} sx={{ mt: 0.5 }}>
                        {errors.data_card_id || (!formData.network ? 'Select a network first' : filteredPlans.length === 0 ? 'No plans available for this network' : '')}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>

                {/* PIN */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="PINs (comma-separated)"
                    multiline
                    rows={2}
                    value={formData.pin}
                    onChange={(e) => handleFieldChange('pin', e.target.value)}
                    error={!!errors.pin}
                    helperText={errors.pin || 'Enter multiple PINs separated by commas, e.g., 123456789012, 987654321098'}
                    required
                    sx={{ fontFamily: 'monospace' }}
                  />
                </Grid>

                {/* Auto-generate Serial */}
                <Grid item xs={12} sm={6} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.generate_serial}
                        onChange={(e) => handleFieldChange('generate_serial', e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Auto-generate serial numbers"
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    If enabled, serial numbers will be auto-generated from PINs
                  </Typography>
                </Grid>

                {/* Serial Numbers - Only show if auto-generate is disabled */}
                {!formData.generate_serial && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Serial Numbers (comma-separated)"
                      multiline
                      rows={2}
                      value={formData.serial || ''}
                      onChange={(e) => handleFieldChange('serial', e.target.value)}
                      error={!!errors.serial}
                      helperText={errors.serial || 'Enter serial numbers separated by commas, matching the order of PINs'}
                      required={!formData.generate_serial}
                      sx={{ fontFamily: 'monospace' }}
                    />
                  </Grid>
                )}

                {/* Plan Status — backend: 0/false = available, 1/true = sold */}
                <Grid item xs={12} sm={6} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!formData.plan_status}
                        onChange={(e) => handleFieldChange('plan_status', !e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Mark as available"
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    Available = ready to sell (plan_status 0). Off = marked sold/unavailable.
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Action Buttons */}
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={() => navigate(PATH_ADMIN.storeDataCard)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={() => handleSubmit(false)}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:checkmark-fill" />}
                >
                  {loading ? 'Adding...' : 'Add Store Data Cards'}
                </Button>
              </Stack>
              </>
            ) : (
              // File Upload Section
              <Stack spacing={3}>
                <Alert 
                  severity="info"
                  action={
                    <Button color="inherit" size="small" onClick={() => setShowInstructions(true)}>
                      See Instructions
                    </Button>
                  }
                >
                  <Typography variant="body2">
                    Supports CSV and Excel (.xlsx, .xls) files. PIN is required. Headers supported: pin/pin_no, serial/serial_no, network, plan_id.
                  </Typography>
                </Alert>

                {/* File Upload */}
                <Box>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />
                  <Button
                    variant="outlined"
                    onClick={() => fileInputRef.current?.click()}
                    startIcon={<Iconify icon="eva:upload-fill" />}
                    fullWidth
                    sx={{ py: 2 }}
                  >
                    {selectedFile ? selectedFile.name : 'Select CSV/Excel File'}
                  </Button>
                </Box>

                {/* Network and Plan Selection (Required for bulk upload) */}
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <InputLabel>Network</InputLabel>
                      <Select
                        value={formData.network}
                        label="Network"
                        onChange={(e) => handleFieldChange('network', e.target.value)}
                      >
                        {networkOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required disabled={!formData.network || filteredPlans.length === 0}>
                      <InputLabel>Data Card Plan</InputLabel>
                      <Select
                        value={formData.data_card_id}
                        label="Data Card Plan"
                        onChange={(e) => handleFieldChange('data_card_id', e.target.value)}
                      >
                        {filteredPlans.length === 0 ? (
                          <MenuItem disabled>
                            {!formData.network ? 'Select a network first' : 'No plans available for this network'}
                          </MenuItem>
                        ) : (
                          filteredPlans.map((plan) => (
                            <MenuItem key={plan.plan_id} value={plan.plan_id}>
                              {plan.name} {plan.plan_size} ({plan.network}) - {plan.plan_type}
                            </MenuItem>
                          ))
                        )}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={!formData.plan_status}
                          onChange={(e) => handleFieldChange('plan_status', !e.target.checked)}
                          color="primary"
                        />
                      }
                      label="Mark as available"
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                      Available = ready to sell (plan_status 0). Off = marked sold/unavailable.
                    </Typography>
                  </Grid>
                </Grid>

                {/* Preview Parsed Cards */}
                {(parsedCards.length > 0 || totalCardCount > 0) && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Preview ({totalCardCount || parsedCards.length} valid card(s){totalCardCount > parsedCards.length ? ` - showing first ${parsedCards.length}` : ''})
                    </Typography>
                    <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                      <Table stickyHeader size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>#</TableCell>
                            <TableCell>PIN</TableCell>
                            <TableCell>Serial</TableCell>
                            <TableCell>Network</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {parsedCards.slice(0, 10).map((card, index) => (
                            <TableRow key={index}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell sx={{ fontFamily: 'monospace' }}>{card.pin}</TableCell>
                              <TableCell sx={{ fontFamily: 'monospace' }}>{card.serial || '-'}</TableCell>
                              <TableCell>{card.network || '-'}</TableCell>
                            </TableRow>
                          ))}
                          {totalCardCount > 10 && (
                            <TableRow>
                              <TableCell colSpan={4} align="center">
                                <Typography variant="body2" color="text.secondary">
                                  ... and {totalCardCount - 10} more card(s)
                                </Typography>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                )}

                {/* Parsing Errors */}
                {(parsingErrors.length > 0 || totalErrorCount > 0) && (
                  <Box>
                    <Typography variant="h6" gutterBottom color="error">
                      Errors ({totalErrorCount || parsingErrors.length} card(s){totalErrorCount > parsingErrors.length ? ` - showing first ${parsingErrors.length}` : ''})
                    </Typography>
                    <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>PIN</TableCell>
                            <TableCell>Errors</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {parsingErrors.map((error, index) => (
                            <TableRow key={index}>
                              <TableCell sx={{ fontFamily: 'monospace' }}>
                                {error.data.pin || '-'}
                              </TableCell>
                              <TableCell>
                                {error.errors.map((err, errIdx) => (
                                  <Chip key={errIdx} label={err} color="error" size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                                ))}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                )}

                {/* Action Buttons */}
                <Stack direction="row" spacing={2} justifyContent="flex-end">
                  <Button
                    variant="outlined"
                    onClick={() => navigate(PATH_ADMIN.storeDataCard)}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleBulkUpload}
                    disabled={uploading || parsing || (totalCardCount === 0 && parsedCards.length === 0) || !formData.network || !formData.data_card_id}
                    startIcon={uploading || parsing ? <CircularProgress size={20} /> : <Iconify icon="eva:upload-fill" />}
                  >
                    {uploading ? 'Uploading...' : parsing ? 'Parsing...' : `Upload ${totalCardCount || parsedCards.length} Card(s)`}
                  </Button>
                </Stack>
              </Stack>
            )}
          </Stack>
        </Box>

        {/* Loading Dialog for Upload */}
        <Dialog 
          open={uploading} 
          maxWidth="sm" 
          fullWidth
          PaperProps={{
            sx: {
              p: 3,
              textAlign: 'center'
            }
          }}
        >
          <DialogTitle>
            <CircularProgress size={48} sx={{ mb: 2 }} />
            <Typography variant="h6">Uploading Cards</Typography>
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              Please wait while we upload {totalCardCount || parsedCards.length} card(s). This may take a few moments...
            </DialogContentText>
          </DialogContent>
        </Dialog>

        {/* Loading Dialog for Parsing */}
        <Dialog 
          open={parsing} 
          maxWidth="sm" 
          fullWidth
          PaperProps={{
            sx: {
              p: 3,
              textAlign: 'center'
            }
          }}
        >
          <DialogTitle>
            <CircularProgress size={48} sx={{ mb: 2 }} />
            <Typography variant="h6">Parsing File</Typography>
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              Please wait while we parse your file. This may take a few moments for large files...
            </DialogContentText>
          </DialogContent>
        </Dialog>

        {/* Instructions Dialog */}
        <Dialog
          open={showInstructions}
          onClose={() => setShowInstructions(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            File Upload Instructions
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" component="div" sx={{ mb: 2 }}>
              <strong>File Format:</strong> Supports both CSV and Excel (.xlsx, .xls) files
            </Typography>

            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
              Expected Column Headers:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li><strong>PIN Column:</strong> "pin", "pin_no", "pin_number", or column 1 if no headers</li>
              <li><strong>Serial Column (optional):</strong> "serial", "serial_no", "serial_number", "serial-no"</li>
              <li><strong>Network Column (optional):</strong> "network" (values: MTN, AIRTEL, GLO, 9MOBILE)</li>
              <li><strong>Plan ID Column (optional):</strong> "plan_id", "planid", "data_card_id"</li>
            </Box>

            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
              Example with headers:
            </Typography>
            <Box
              component="pre"
              sx={{
                p: 2,
                backgroundColor: '#f5f5f5',
                borderRadius: 1,
                fontSize: '12px',
                overflow: 'auto',
                mb: 2
              }}
            >
              {`sqno,pin_no,serial_no,amt
1,298299656900869,2999983400100000,100
2,296716800025359,2999983400100001,100`}
            </Box>

            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
              Example without headers (positional):
            </Typography>
            <Box
              component="pre"
              sx={{
                p: 2,
                backgroundColor: '#f5f5f5',
                borderRadius: 1,
                fontSize: '12px',
                overflow: 'auto',
                mb: 2
              }}
            >
              {`298299656900869,2999983400100000
296716800025359,2999983400100001`}
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              <strong>Note:</strong> PIN is required. Serial, Network, and Plan ID are optional and will use form values if not provided in file.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowInstructions(false)} variant="contained">
              Got it
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}

