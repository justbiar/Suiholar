import { useState, useEffect, useCallback } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { suiClient } from '../utils/sui';

export interface ProjectTokenInfo {
  projectId: string;
  projectNumber: number;
  title: string;
  creator: string;
  paperTokenSymbol: string; // e.g., "PAPER_ARF"
  investmentTokenSymbol: string; // e.g., "ARF"
  financeTokenType: string;
  paperTokenType: string;
  walrusCid: string;
  totalFundingReceived: number;
  fundingGoal: number;
  isActive: boolean;
}

export interface UserTokenBalance {
  projectId: string;
  projectInfo: ProjectTokenInfo;
  financeTokens: {
    coins: any[];
    totalBalance: number;
    formattedBalance: string;
  } | null;
  paperTokens: {
    coins: any[];
    totalBalance: number;
    formattedBalance: string;
  } | null;
}

// Hook for getting all projects with their unique token information
export const useProjectTokens = () => {
  const [projects, setProjects] = useState<ProjectTokenInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Get all project creation events
      const projectEvents = await suiClient.queryEvents({
        query: {
          MoveEventType: `${process.env.REACT_APP_PACKAGE_ID || '0x1'}::dynamic_research_project::ProjectCreated`,
        },
        limit: 100,
        order: 'descending',
      });

      const projectList: ProjectTokenInfo[] = [];

      for (const event of projectEvents.data) {
        if (event.parsedJson) {
          const data = event.parsedJson as any;
          projectList.push({
            projectId: data.project_id,
            projectNumber: parseInt(data.project_number),
            title: data.title,
            creator: data.creator,
            paperTokenSymbol: data.paper_token_symbol,
            investmentTokenSymbol: data.investment_token_symbol,
            financeTokenType: data.investment_token_symbol, // Same as symbol for now
            paperTokenType: data.paper_token_symbol,
            walrusCid: '', // Will be filled from project details
            totalFundingReceived: 0,
            fundingGoal: parseInt(data.funding_goal),
            isActive: true,
          });
        }
      }

      setProjects(projectList);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      setError('Projeler yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return {
    projects,
    isLoading,
    error,
    refetch: fetchProjects,
  };
};

// Hook for getting user's token balances across all projects
export const useUserProjectTokens = () => {
  const [userTokens, setUserTokens] = useState<UserTokenBalance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const currentAccount = useCurrentAccount();
  const { projects, isLoading: projectsLoading } = useProjectTokens();

  const fetchUserTokens = useCallback(async () => {
    if (!currentAccount?.address || projects.length === 0) {
      setUserTokens([]);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const userBalances: UserTokenBalance[] = [];

      for (const project of projects) {
        // For each project, query user's tokens
        // Note: In practice, you'd need the actual coin types from the blockchain
        // For now, we'll simulate the query structure
        
        let financeTokens = null;
        let paperTokens = null;

        try {
          // Query finance tokens for this specific project
          // The coin type would be: PACKAGE_ID::project_tokens::ProjectFinanceToken_{project_number}
          const financeCoins = await suiClient.getCoins({
            owner: currentAccount.address,
            coinType: `${process.env.REACT_APP_PACKAGE_ID}::project_tokens::ProjectFinanceToken_${project.projectNumber}`,
          });

          if (financeCoins.data.length > 0) {
            const totalBalance = financeCoins.data.reduce((sum, coin) => sum + parseInt(coin.balance), 0);
            financeTokens = {
              coins: financeCoins.data,
              totalBalance,
              formattedBalance: (totalBalance / 1_000_000_000).toFixed(6),
            };
          }
        } catch (financeError) {
          // This project's finance tokens not found for this user
          console.log(`No finance tokens for project ${project.projectNumber}`);
        }

        try {
          // Query paper tokens for this specific project
          const paperCoins = await suiClient.getCoins({
            owner: currentAccount.address,
            coinType: `${process.env.REACT_APP_PACKAGE_ID}::project_tokens::ProjectPaperToken_${project.projectNumber}`,
          });

          if (paperCoins.data.length > 0) {
            const totalBalance = paperCoins.data.reduce((sum, coin) => sum + parseInt(coin.balance), 0);
            paperTokens = {
              coins: paperCoins.data,
              totalBalance,
              formattedBalance: (totalBalance / 1_000_000_000).toFixed(6),
            };
          }
        } catch (paperError) {
          // This project's paper tokens not found for this user
          console.log(`No paper tokens for project ${project.projectNumber}`);
        }

        // Only add to user tokens if user has tokens for this project
        if (financeTokens || paperTokens) {
          userBalances.push({
            projectId: project.projectId,
            projectInfo: project,
            financeTokens,
            paperTokens,
          });
        }
      }

      setUserTokens(userBalances);
    } catch (err) {
      console.error('Failed to fetch user tokens:', err);
      setError('Kullanıcı token\'ları yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [currentAccount?.address, projects]);

  useEffect(() => {
    if (!projectsLoading) {
      fetchUserTokens();
    }
  }, [fetchUserTokens, projectsLoading]);

  return {
    userTokens,
    isLoading: isLoading || projectsLoading,
    error,
    refetch: fetchUserTokens,
  };
};

// Hook to get user's academic projects (where they have paper tokens)
export const useUserAcademicProjects = () => {
  const { userTokens, isLoading, error, refetch } = useUserProjectTokens();
  
  const academicProjects = userTokens.filter(token => token.paperTokens !== null);
  
  return {
    academicProjects,
    isLoading,
    error,
    refetch,
  };
};

// Hook to get user's investment projects (where they have finance tokens)
export const useUserInvestmentProjects = () => {
  const { userTokens, isLoading, error, refetch } = useUserProjectTokens();
  
  const investmentProjects = userTokens.filter(token => token.financeTokens !== null);
  
  return {
    investmentProjects,
    isLoading,
    error,
    refetch,
  };
};

// Hook for getting detailed project information
export const useProjectDetails = (projectId: string) => {
  const [projectDetails, setProjectDetails] = useState<ProjectTokenInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjectDetails = useCallback(async () => {
    if (!projectId) return;

    setIsLoading(true);
    setError(null);
    
    try {
      // Get project object details
      const projectObject = await suiClient.getObject({
        id: projectId,
        options: {
          showContent: true,
          showType: true,
        },
      });

      if (projectObject.data?.content && 'fields' in projectObject.data.content) {
        const fields = projectObject.data.content.fields as any;
        
        setProjectDetails({
          projectId: projectId,
          projectNumber: parseInt(fields.project_number),
          title: fields.title,
          creator: fields.creator,
          paperTokenSymbol: fields.paper_token_symbol,
          investmentTokenSymbol: fields.investment_token_symbol,
          financeTokenType: fields.finance_token_type,
          paperTokenType: fields.paper_token_type,
          walrusCid: fields.walrus_cid,
          totalFundingReceived: parseInt(fields.total_funding_received),
          fundingGoal: parseInt(fields.funding_goal),
          isActive: fields.is_active,
        });
      }
    } catch (err) {
      console.error('Failed to fetch project details:', err);
      setError('Proje detayları yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProjectDetails();
  }, [fetchProjectDetails]);

  return {
    projectDetails,
    isLoading,
    error,
    refetch: fetchProjectDetails,
  };
};

// Utility function to get all unique token types for a user
export const getUserAllTokenTypes = async (userAddress: string): Promise<string[]> => {
  try {
    // Get all coins for the user
    const allCoins = await suiClient.getAllCoins({
      owner: userAddress,
    });

    // Extract unique coin types that match our project pattern
    const projectTokenTypes = allCoins.data
      .map(coin => coin.coinType)
      .filter(coinType => 
        coinType.includes('ProjectFinanceToken_') || 
        coinType.includes('ProjectPaperToken_')
      );

    return Array.from(new Set(projectTokenTypes));
  } catch (error) {
    console.error('Error getting user token types:', error);
    return [];
  }
};

// Enhanced hook for comprehensive user dashboard data
export const useUserDashboardData = () => {
  const currentAccount = useCurrentAccount();
  const academicData = useUserAcademicProjects();
  const investmentData = useUserInvestmentProjects();
  
  const [tokenTypes, setTokenTypes] = useState<string[]>([]);
  const [totalStats, setTotalStats] = useState({
    totalProjects: 0,
    totalAcademicProjects: 0,
    totalInvestmentProjects: 0,
    totalTokenValue: 0,
  });

  useEffect(() => {
    if (currentAccount?.address) {
      getUserAllTokenTypes(currentAccount.address).then(setTokenTypes);
    }
  }, [currentAccount?.address]);

  useEffect(() => {
    setTotalStats({
      totalProjects: academicData.academicProjects.length + investmentData.investmentProjects.length,
      totalAcademicProjects: academicData.academicProjects.length,
      totalInvestmentProjects: investmentData.investmentProjects.length,
      totalTokenValue: 0, // Calculate based on token prices
    });
  }, [academicData.academicProjects, investmentData.investmentProjects]);

  const refetchAll = useCallback(() => {
    academicData.refetch();
    investmentData.refetch();
    if (currentAccount?.address) {
      getUserAllTokenTypes(currentAccount.address).then(setTokenTypes);
    }
  }, [academicData, investmentData, currentAccount?.address]);

  return {
    academicProjects: academicData.academicProjects,
    investmentProjects: investmentData.investmentProjects,
    tokenTypes,
    totalStats,
    isLoading: academicData.isLoading || investmentData.isLoading,
    error: academicData.error || investmentData.error,
    refetchAll,
  };
};