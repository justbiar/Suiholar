import { useState, useCallback, useEffect } from 'react';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import {
  ProjectData,
  FundingData,
  createProjectTransaction,
  fundProjectTransaction,
  rewardScholarTransaction,
  handleTransactionError,
  getUserBalance,
  getProjectDetails,
  getAllProjects,
  suiClient,
} from '../utils/sui';
import { PACKAGE_ID } from '../config/suiClient';

// Hook for managing project creation
export const useCreateProject = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<any>(null);
  
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const createProject = useCallback(async (projectData: ProjectData) => {
    if (!currentAccount?.address) {
      setError('Cüzdan bağlı değil');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTxResult(null);

    try {
      const txb = createProjectTransaction(projectData, currentAccount.address);
      
      // Set the sender address before building
      txb.setSender(currentAccount.address);
      
      // Convert TransactionBlock to the correct format
      const txBytes = await txb.build({ client: suiClient });
      const txString = btoa(Array.from(txBytes, byte => String.fromCharCode(byte)).join(''));
      
      signAndExecuteTransaction(
        { 
          transaction: txString,
        },
        {
          onSuccess: (result: any) => {
            console.log('Project creation successful:', result);
            
            // Test modunda proje verilerini localStorage'a kaydet
            if (PACKAGE_ID === '0x2::coin' || PACKAGE_ID === '0x0') {
              const testProject = {
                id: Date.now().toString(),
                data: projectData,
                transactionResult: result,
                createdAt: new Date().toISOString(),
                creator: currentAccount.address,
              };
              
              // Mevcut test projelerini al
              const existingProjects = JSON.parse(localStorage.getItem('suiholar_test_projects') || '[]');
              existingProjects.push(testProject);
              localStorage.setItem('suiholar_test_projects', JSON.stringify(existingProjects));
              
              console.log('Test project saved to localStorage:', testProject);
            }
            
            setTxResult(result);
            setIsLoading(false);
          },
          onError: (err: any) => {
            console.error('Project creation failed:', err);
            const errorMessage = handleTransactionError(err);
            setError(errorMessage);
            setIsLoading(false);
          },
        }
      );
    } catch (error) {
      console.error('Transaction creation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'İşlem oluşturulamadı';
      setError(errorMessage);
      setIsLoading(false);
    }
  }, [currentAccount, signAndExecuteTransaction]);

  const resetState = useCallback(() => {
    setError(null);
    setTxResult(null);
  }, []);

  return {
    createProject,
    isLoading,
    error,
    txResult,
    resetState,
  };
};

// Hook for funding projects
export const useFundProject = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<any>(null);
  
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const fundProject = useCallback(async (projectId: string, amount: number) => {
    if (!currentAccount?.address) {
      setError('Cüzdan bağlı değil');
      return;
    }

    if (amount <= 0) {
      setError('Fonlama miktarı 0\'dan büyük olmalıdır');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTxResult(null);

    try {
      const fundingData: FundingData = {
        projectId,
        fundingAmount: amount,
      };

      const txb = fundProjectTransaction(fundingData, currentAccount.address);
      
      // Set the sender address before building
      txb.setSender(currentAccount.address);
      
      // Convert TransactionBlock to the correct format
      const txBytes = await txb.build({ client: suiClient });
      const txString = btoa(Array.from(txBytes, byte => String.fromCharCode(byte)).join(''));
      
      signAndExecuteTransaction(
        { 
          transaction: txString,
        },
        {
          onSuccess: (result: any) => {
            console.log('Project funding successful:', result);
            
            // Test modunda fonlama verilerini localStorage'a kaydet
            if (PACKAGE_ID === '0x2::coin' || PACKAGE_ID === '0x0') {
              const testFunding = {
                id: Date.now().toString(),
                projectId,
                amount,
                funder: currentAccount.address,
                transactionResult: result,
                createdAt: new Date().toISOString(),
              };
              
              // Mevcut test fonlamalarını al
              const existingFundings = JSON.parse(localStorage.getItem('suiholar_test_fundings') || '[]');
              existingFundings.push(testFunding);
              localStorage.setItem('suiholar_test_fundings', JSON.stringify(existingFundings));
              
              console.log('Test funding saved to localStorage:', testFunding);
            }
            
            setTxResult(result);
            setIsLoading(false);
          },
          onError: (err: any) => {
            console.error('Project funding failed:', err);
            const errorMessage = handleTransactionError(err);
            setError(errorMessage);
            setIsLoading(false);
          },
        }
      );
    } catch (error) {
      console.error('Funding transaction creation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Fonlama işlemi oluşturulamadı';
      setError(errorMessage);
      setIsLoading(false);
    }
  }, [currentAccount, signAndExecuteTransaction]);

  const resetState = useCallback(() => {
    setError(null);
    setTxResult(null);
  }, []);

  return {
    fundProject,
    isLoading,
    error,
    txResult,
    resetState,
  };
};

// Hook for getting all projects
export const useProjects = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const allProjects = await getAllProjects();
      setProjects(allProjects.data || []); // Use the data array from PaginatedEvents
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      setError('Projeler yüklenirken hata oluştu');
      setProjects([]); // Set empty array on error
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refetch = useCallback(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return {
    projects,
    isLoading,
    error,
    refetch,
  };
};