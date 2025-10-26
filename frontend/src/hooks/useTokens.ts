import { useState, useEffect, useCallback } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { 
  getUserPaperTokens, 
  getUserFinanceTokens, 
  getUserAllTokens,
  calculateUserTokenStats 
} from '../utils/sui';

// Hook for getting user's paper tokens
export const useUserPaperTokens = () => {
  const [paperTokens, setPaperTokens] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const currentAccount = useCurrentAccount();

  const fetchPaperTokens = useCallback(async () => {
    if (!currentAccount?.address) {
      setPaperTokens(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const tokens = await getUserPaperTokens(currentAccount.address);
      setPaperTokens(tokens);
    } catch (err) {
      console.error('Failed to fetch paper tokens:', err);
      setError('Paper token\'ları yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [currentAccount?.address]);

  useEffect(() => {
    fetchPaperTokens();
  }, [fetchPaperTokens]);

  return {
    paperTokens,
    isLoading,
    error,
    refetch: fetchPaperTokens,
  };
};

// Hook for getting user's finance tokens
export const useUserFinanceTokens = () => {
  const [financeTokens, setFinanceTokens] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const currentAccount = useCurrentAccount();

  const fetchFinanceTokens = useCallback(async () => {
    if (!currentAccount?.address) {
      setFinanceTokens(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const tokens = await getUserFinanceTokens(currentAccount.address);
      setFinanceTokens(tokens);
    } catch (err) {
      console.error('Failed to fetch finance tokens:', err);
      setError('Finance token\'ları yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [currentAccount?.address]);

  useEffect(() => {
    fetchFinanceTokens();
  }, [fetchFinanceTokens]);

  return {
    financeTokens,
    isLoading,
    error,
    refetch: fetchFinanceTokens,
  };
};

// Hook for getting all user tokens
export const useUserAllTokens = () => {
  const [allTokens, setAllTokens] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const currentAccount = useCurrentAccount();

  const fetchAllTokens = useCallback(async () => {
    if (!currentAccount?.address) {
      setAllTokens(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const tokens = await getUserAllTokens(currentAccount.address);
      setAllTokens(tokens);
    } catch (err) {
      console.error('Failed to fetch all tokens:', err);
      setError('Token\'lar yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [currentAccount?.address]);

  useEffect(() => {
    fetchAllTokens();
  }, [fetchAllTokens]);

  return {
    allTokens,
    isLoading,
    error,
    refetch: fetchAllTokens,
  };
};

// Hook for getting user token statistics
export const useUserTokenStats = () => {
  const [tokenStats, setTokenStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const currentAccount = useCurrentAccount();

  const fetchTokenStats = useCallback(async () => {
    if (!currentAccount?.address) {
      setTokenStats(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const stats = await calculateUserTokenStats(currentAccount.address);
      setTokenStats(stats);
    } catch (err) {
      console.error('Failed to fetch token stats:', err);
      setError('Token istatistikleri yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [currentAccount?.address]);

  useEffect(() => {
    fetchTokenStats();
  }, [fetchTokenStats]);

  return {
    tokenStats,
    isLoading,
    error,
    refetch: fetchTokenStats,
  };
};

// Combined hook for token dashboard
export const useTokenDashboard = () => {
  const paperTokensData = useUserPaperTokens();
  const financeTokensData = useUserFinanceTokens();
  const tokenStatsData = useUserTokenStats();

  const refetchAll = useCallback(() => {
    paperTokensData.refetch();
    financeTokensData.refetch();
    tokenStatsData.refetch();
  }, [paperTokensData, financeTokensData, tokenStatsData]);

  const isLoading = paperTokensData.isLoading || financeTokensData.isLoading || tokenStatsData.isLoading;
  const hasError = paperTokensData.error || financeTokensData.error || tokenStatsData.error;

  return {
    paperTokens: paperTokensData.paperTokens,
    financeTokens: financeTokensData.financeTokens,
    tokenStats: tokenStatsData.tokenStats,
    isLoading,
    error: hasError,
    refetchAll,
  };
};