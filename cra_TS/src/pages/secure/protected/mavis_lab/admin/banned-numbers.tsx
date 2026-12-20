import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
// form
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
// @mui
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Stack,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import Iconify from '../../../../../components/iconify';
import FormProvider, {
  RHFTextField,
} from '../../../../../components/hook-form';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import { bannedNumbersService, BannedNumber } from '../../../../../services/admin/banned-numbers';

// ----------------------------------------------------------------------

// Form validation schema
const BannedNumberSchema = Yup.object().shape({
  phoneNumber: Yup.string()
    .required('Phone number is required')
    .matches(/^[0-9]{11}$/, 'Phone number must be exactly 11 digits'),
});

// Default form values
const defaultValues = {
  phoneNumber: '',
};

type FormValuesProps = {
  phoneNumber: string;
};

// Transform API data to display format
interface DisplayBannedNumber {
  id: number;
  phoneNumber: string;
  addedBy: string;
  addedDate: string;
  addedByAvatar?: string;
}

// ----------------------------------------------------------------------

export default function BannedNumbersPage() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [bannedNumbers, setBannedNumbers] = useState<DisplayBannedNumber[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [densePadding, setDensePadding] = useState(true);

  // Form methods
  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(BannedNumberSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  // Transform API data to display format
  const transformBannedNumber = (apiData: BannedNumber): DisplayBannedNumber => ({
    id: apiData.id,
    phoneNumber: apiData.number,
    addedBy: apiData.added_by,
    addedDate: apiData.date,
    addedByAvatar: apiData.profile_image || '',
  });

  // Fetch banned numbers
  const fetchBannedNumbers = async () => {
    try {
      setLoading(true);
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        enqueueSnackbar('User authentication required', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      const response = await bannedNumbersService.getBannedNumbers(userToken);
      const transformedData = response.autobanned.map(transformBannedNumber);
      setBannedNumbers(transformedData);

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to fetch banned numbers', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchBannedNumbers();
  }, []);

  // Handle form submission
  const onSubmit = async (data: FormValuesProps) => {
    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        enqueueSnackbar('User authentication required', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      await bannedNumbersService.addBannedNumber(userToken, data.phoneNumber);

      enqueueSnackbar(`Successfully banned number ${data.phoneNumber}`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Reset form, close dialog and refresh data
      reset();
      setOpenAddDialog(false);
      fetchBannedNumbers();

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to ban number', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Filter banned numbers based on search
  const filteredNumbers = bannedNumbers.filter(number =>
    number.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    number.addedBy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle select all
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = filteredNumbers.map(n => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  // Handle select one
  const handleSelectOne = (id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }

    setSelected(newSelected);
  };

  // Handle delete selected
  const handleDeleteSelected = async () => {
    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        enqueueSnackbar('User authentication required', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      // Get phone numbers of selected items
      const selectedNumbers = bannedNumbers
        .filter(number => selected.includes(number.id))
        .map(number => number.phoneNumber);

      await bannedNumbersService.deleteBannedNumbers(userToken, selectedNumbers);

      enqueueSnackbar(`Successfully removed ${selected.length} banned number(s)`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Reset selection and refresh data
      setSelected([]);
      fetchBannedNumbers();

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to delete banned numbers', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Banned Numbers` : 'Banned Numbers'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Blocked Number
            </Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => setOpenAddDialog(true)}
              sx={{
                borderRadius: 0.5,
                textTransform: 'none',
                fontWeight: 500,
              }}
            >
              Add Block Number
            </Button>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              •
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Adex
            </Typography>
          </Stack>
        </Box>

        {/* Search and Actions */}
        <Card sx={{ mb: 3, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center" justifyContent="space-between">
              <TextField
                placeholder="Search username"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 240 }}
              />
              
              <Stack direction="row" spacing={1}>
                {selected.length > 0 && (
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Iconify icon="eva:trash-2-outline" />}
                    onClick={handleDeleteSelected}
                    sx={{ borderRadius: 0.5, textTransform: 'none' }}
                  >
                    Delete ({selected.length})
                  </Button>
                )}
                <IconButton>
                  <Iconify icon="ic:round-filter-list" />
                </IconButton>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* Table */}
        <Card sx={{ mb: 4, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
          <TableContainer>
            <Table size={densePadding ? "small" : "medium"}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selected.length > 0 && selected.length < filteredNumbers.length}
                      checked={filteredNumbers.length > 0 && selected.length === filteredNumbers.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Added By</TableCell>
                  <TableCell>BLOCK NUMBER</TableCell>
                  <TableCell>Added Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredNumbers
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((number) => {
                    const isItemSelected = isSelected(number.id);
                    return (
                      <TableRow
                        hover
                        key={number.id}
                        tabIndex={-1}
                        role="checkbox"
                        selected={isItemSelected}
                        onClick={() => handleSelectOne(number.id)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox checked={isItemSelected} />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Avatar src={number.addedByAvatar} sx={{ width: 32, height: 32 }}>
                              {number.addedBy.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography variant="body2">{number.addedBy}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {number.phoneNumber}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {number.addedDate}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredNumbers.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
          />

          {/* Dense padding toggle - positioned below table on left side */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', p: 2, pt: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={densePadding}
                  onChange={(e) => setDensePadding(e.target.checked)}
                  size="small"
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: 'primary.main',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: 'primary.main',
                    },
                  }}
                />
              }
              label="Dense padding"
              labelPlacement="end"
              sx={{
                m: 0,
                '& .MuiFormControlLabel-label': {
                  fontSize: '0.875rem',
                  color: 'text.secondary',
                  ml: 1,
                },
              }}
            />
          </Box>
        </Card>

        {/* Add Banned Number Dialog */}
        <Dialog
          open={openAddDialog}
          onClose={() => setOpenAddDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Add New Blocked Number
            </Typography>
          </DialogTitle>

          <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <DialogContent>
              <Stack spacing={3} sx={{ pt: 1 }}>
                {/* Phone Number Field */}
                <RHFTextField
                  name="phoneNumber"
                  label="Phone Number"
                  placeholder="Enter phone number (11 digits)"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Iconify icon="eva:phone-fill" sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: 'background.paper',
                    }
                  }}
                />
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 2 }}>
              <Button
                onClick={() => setOpenAddDialog(false)}
                sx={{
                  borderRadius: 0.5,
                  textTransform: 'none',
                }}
              >
                Cancel
              </Button>
              <LoadingButton
                size="medium"
                variant="contained"
                type="submit"
                loading={isSubmitting}
                color="primary"
                sx={{
                  py: 1,
                  px: 3,
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  borderRadius: 0.5,
                  textTransform: 'none',
                }}
              >
                {isSubmitting ? 'Adding...' : 'Block Number'}
              </LoadingButton>
            </DialogActions>
          </FormProvider>
        </Dialog>
      </Container>
    </>
  );
}

// ----------------------------------------------------------------------


