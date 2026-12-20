import { useState, useEffect, useCallback } from 'react';
// services
import userAccountApi, { ComprehensiveUserData } from '../services/user/userAccount';
// hooks
import { useSnackbar } from '../components/snackbar';

// ----------------------------------------------------------------------

interface UseUserAccountDataReturn {
  data: ComprehensiveUserData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateUserData: (newData: Partial<ComprehensiveUserData['user']>) => void;
  updateStockData: (newStockData: Partial<ComprehensiveUserData['stock']>) => void;
}

export default function useUserAccountData(): UseUserAccountDataReturn {
  const { enqueueSnackbar } = useSnackbar();
  
  const [data, setData] = useState<ComprehensiveUserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        throw new Error('Authentication required. Please login again.');
      }

      console.log('🔄 [useUserAccountData] Loading comprehensive user data...');
      const comprehensiveData = await userAccountApi.loadComprehensiveUserData(userToken);
      
      setData(comprehensiveData);
      console.log('✅ [useUserAccountData] Data loaded successfully');
    } catch (err: any) {
      const errorMessage = userAccountApi.formatErrorMessage(err);
      setError(errorMessage);
      console.error('❌ [useUserAccountData] Failed to load data:', err);
      
      // Only show error snackbar for authentication errors
      if (errorMessage.toLowerCase().includes('authentication') || 
          errorMessage.toLowerCase().includes('login')) {
        enqueueSnackbar(errorMessage, { variant: 'error' });
      }
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Update user data locally (optimistic updates)
  const updateUserData = useCallback((newData: Partial<ComprehensiveUserData['user']>) => {
    setData(prevData => {
      if (!prevData) return null;
      
      return {
        ...prevData,
        user: {
          ...prevData.user,
          ...newData
        }
      };
    });
  }, []);

  // Update stock data locally (optimistic updates)
  const updateStockData = useCallback((newStockData: Partial<ComprehensiveUserData['stock']>) => {
    setData(prevData => {
      if (!prevData) return null;
      
      return {
        ...prevData,
        stock: {
          ...prevData.stock,
          ...newStockData
        }
      };
    });
  }, []);

  // Refetch data
  const refetch = useCallback(async () => {
    await loadData();
  }, [loadData]);

  return {
    data,
    loading,
    error,
    refetch,
    updateUserData,
    updateStockData,
  };
}

// Hook for just stock data (if you need it separately)
export function useStockVendingData() {
  const { data, loading, error, updateStockData } = useUserAccountData();
  
  return {
    stockData: data?.stock || null,
    loading,
    error,
    updateStockData,
  };
}

// Hook for just user profile data (if you need it separately)
export function useUserProfileData() {
  const { data, loading, error, updateUserData } = useUserAccountData();
  
  return {
    profileData: data?.user || null,
    loading,
    error,
    updateUserData,
  };
}

// Hook for just bank data (if you need it separately)
export function useBankAccountData() {
  const { data, loading, error } = useUserAccountData();
  
  return {
    bankData: data?.bank || null,
    loading,
    error,
  };
}
