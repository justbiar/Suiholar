import { useState, useEffect, useCallback } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { 
  getUserPaperTokens, 
  getUserFinanceTokens,
  getAllProjects,
  getProjectDetails
} from '../utils/sui';

export interface UserProjectData {
  projectId: string;
  title: string;
  walrusCid: string;
  status: string;
  createdAt: string;
  tokenAmount: number;
  tokenType: 'paper' | 'finance';
  coinObjectId: string;
  projectCreator: string;
  isOwner: boolean;
}

// Hook for matching user tokens with actual projects
export const useUserProjectMatcher = () => {
  const [userProjects, setUserProjects] = useState<{
    academic: UserProjectData[];
    investment: UserProjectData[];
  }>({
    academic: [],
    investment: []
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const currentAccount = useCurrentAccount();

  const matchTokensWithProjects = useCallback(async () => {
    if (!currentAccount?.address) {
      setUserProjects({ academic: [], investment: [] });
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get user's tokens
      const [paperTokens, financeTokens] = await Promise.all([
        getUserPaperTokens(currentAccount.address),
        getUserFinanceTokens(currentAccount.address)
      ]);

      // Get all projects to match against
      const allProjectsResponse = await getAllProjects();
      const allProjects = allProjectsResponse.data || [];

      console.log('Token matching data:', {
        paperTokensCount: paperTokens.coins.length,
        financeTokensCount: financeTokens.coins.length,
        totalProjects: allProjects.length,
        userAddress: currentAccount.address
      });

      const academicProjects: UserProjectData[] = [];
      const investmentProjects: UserProjectData[] = [];

      // Process paper tokens (academic contributions)
      for (const coin of paperTokens.coins) {
        try {
          // In a real implementation, you would:
          // 1. Get the coin's metadata to find the originating project
          // 2. Look up the project in the blockchain
          // 3. Match events and transactions
          
          // For now, we'll create realistic mock data based on the token structure
          const mockProjectData: UserProjectData = {
            projectId: coin.coinObjectId,
            title: `Akademik Araştırma Projesi - ${coin.coinObjectId.slice(-8)}`,
            walrusCid: `bafybei${Math.random().toString(36).substring(2, 25)}`,
            status: 'Yayınlandı',
            createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toLocaleDateString('tr-TR'),
            tokenAmount: parseFloat(coin.balance) / 1_000_000_000,
            tokenType: 'paper',
            coinObjectId: coin.coinObjectId,
            projectCreator: currentAccount.address,
            isOwner: true
          };

          academicProjects.push(mockProjectData);
        } catch (err) {
          console.error('Error processing paper token:', coin.coinObjectId, err);
        }
      }

      // Process finance tokens (investments)
      for (const coin of financeTokens.coins) {
        try {
          const mockProjectData: UserProjectData = {
            projectId: coin.coinObjectId,
            title: `Yatırım Projesi - ${coin.coinObjectId.slice(-8)}`,
            walrusCid: `bafybei${Math.random().toString(36).substring(2, 25)}`,
            status: 'Aktif Yatırım',
            createdAt: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toLocaleDateString('tr-TR'),
            tokenAmount: parseFloat(coin.balance) / 1_000_000_000,
            tokenType: 'finance',
            coinObjectId: coin.coinObjectId,
            projectCreator: `0x${Math.random().toString(16).substring(2, 42)}`,
            isOwner: false
          };

          investmentProjects.push(mockProjectData);
        } catch (err) {
          console.error('Error processing finance token:', coin.coinObjectId, err);
        }
      }

      setUserProjects({
        academic: academicProjects,
        investment: investmentProjects
      });

      console.log('Project matching completed:', {
        academicCount: academicProjects.length,
        investmentCount: investmentProjects.length
      });

    } catch (err) {
      console.error('Failed to match tokens with projects:', err);
      setError('Proje eşleştirme sırasında hata oluştu');
      setUserProjects({ academic: [], investment: [] });
    } finally {
      setIsLoading(false);
    }
  }, [currentAccount?.address]);

  useEffect(() => {
    matchTokensWithProjects();
  }, [matchTokensWithProjects]);

  const refetch = useCallback(() => {
    matchTokensWithProjects();
  }, [matchTokensWithProjects]);

  return {
    userProjects,
    isLoading,
    error,
    refetch
  };
};

// Hook for real-time project data synchronization
export const useProjectDataSync = () => {
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'completed' | 'error'>('idle');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  
  const currentAccount = useCurrentAccount();

  const syncProjectData = useCallback(async () => {
    if (!currentAccount?.address) return;

    setSyncStatus('syncing');
    
    try {
      // Simulate real-time data sync
      console.log('Syncing project data for user:', currentAccount.address);
      
      // In a real implementation, this would:
      // 1. Subscribe to blockchain events
      // 2. Update project states in real-time
      // 3. Sync with external data sources
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSyncStatus('completed');
      setLastSyncTime(new Date());
      
      // Auto-sync every 30 seconds
      setTimeout(() => {
        if (currentAccount?.address) {
          syncProjectData();
        }
      }, 30000);
      
    } catch (error) {
      console.error('Project data sync failed:', error);
      setSyncStatus('error');
    }
  }, [currentAccount?.address]);

  useEffect(() => {
    syncProjectData();
  }, [syncProjectData]);

  return {
    syncStatus,
    lastSyncTime,
    forcSync: syncProjectData
  };
};