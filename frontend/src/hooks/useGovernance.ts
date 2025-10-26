import { useState, useEffect, useCallback } from 'react';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { 
  createGovernanceProposal,
  voteWithFinanceTokens,
  voteWithPaperTokens,
  closeProposal,
  getAllProposals,
  getProposalVotes
} from '../utils/sui';

// Hook for creating governance proposals
export const useCreateProposal = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<any>(null);
  
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const createProposal = useCallback((
    title: string,
    description: string,
    durationMs: number,
    minimumTokens: number
  ) => {
    if (!currentAccount?.address) {
      setError('Cüzdan bağlı değil');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTxResult(null);

    try {
      const txb = createGovernanceProposal(
        title,
        description,
        durationMs,
        minimumTokens,
        currentAccount.address
      );
      
      signAndExecuteTransaction(
        { 
          transaction: txb as any,
        },
        {
          onSuccess: (result) => {
            console.log('Proposal creation successful:', result);
            setTxResult(result);
            setIsLoading(false);
          },
          onError: (err) => {
            console.error('Proposal creation failed:', err);
            setError('Teklif oluşturulurken hata oluştu');
            setIsLoading(false);
          },
        }
      );
    } catch (err) {
      console.error('Transaction preparation failed:', err);
      setError('İşlem hazırlanırken hata oluştu');
      setIsLoading(false);
    }
  }, [currentAccount, signAndExecuteTransaction]);

  const resetState = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setTxResult(null);
  }, []);

  return {
    createProposal,
    isLoading,
    error,
    txResult,
    resetState,
  };
};

// Hook for voting with finance tokens
export const useVoteWithFinanceTokens = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<any>(null);
  
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const vote = useCallback((
    proposalId: string,
    tokenObjectId: string,
    voteChoice: boolean
  ) => {
    if (!currentAccount?.address) {
      setError('Cüzdan bağlı değil');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTxResult(null);

    try {
      const txb = voteWithFinanceTokens(
        proposalId,
        tokenObjectId,
        voteChoice,
        currentAccount.address
      );
      
      signAndExecuteTransaction(
        { 
          transaction: txb as any,
        },
        {
          onSuccess: (result) => {
            console.log('Vote with finance tokens successful:', result);
            setTxResult(result);
            setIsLoading(false);
          },
          onError: (err) => {
            console.error('Voting failed:', err);
            setError('Oy kullanılırken hata oluştu');
            setIsLoading(false);
          },
        }
      );
    } catch (err) {
      console.error('Transaction preparation failed:', err);
      setError('İşlem hazırlanırken hata oluştu');
      setIsLoading(false);
    }
  }, [currentAccount, signAndExecuteTransaction]);

  const resetState = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setTxResult(null);
  }, []);

  return {
    vote,
    isLoading,
    error,
    txResult,
    resetState,
  };
};

// Hook for voting with paper tokens
export const useVoteWithPaperTokens = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<any>(null);
  
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const vote = useCallback((
    proposalId: string,
    tokenObjectId: string,
    voteChoice: boolean
  ) => {
    if (!currentAccount?.address) {
      setError('Cüzdan bağlı değil');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTxResult(null);

    try {
      const txb = voteWithPaperTokens(
        proposalId,
        tokenObjectId,
        voteChoice,
        currentAccount.address
      );
      
      signAndExecuteTransaction(
        { 
          transaction: txb as any,
        },
        {
          onSuccess: (result) => {
            console.log('Vote with paper tokens successful:', result);
            setTxResult(result);
            setIsLoading(false);
          },
          onError: (err) => {
            console.error('Voting failed:', err);
            setError('Oy kullanılırken hata oluştu');
            setIsLoading(false);
          },
        }
      );
    } catch (err) {
      console.error('Transaction preparation failed:', err);
      setError('İşlem hazırlanırken hata oluştu');
      setIsLoading(false);
    }
  }, [currentAccount, signAndExecuteTransaction]);

  const resetState = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setTxResult(null);
  }, []);

  return {
    vote,
    isLoading,
    error,
    txResult,
    resetState,
  };
};

// Hook for getting all proposals
export const useProposals = () => {
  const [proposals, setProposals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProposals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const allProposals = await getAllProposals();
      setProposals(allProposals.data || []);
    } catch (err) {
      console.error('Failed to fetch proposals:', err);
      setError('Teklifler yüklenirken hata oluştu');
      setProposals([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  return {
    proposals,
    isLoading,
    error,
    refetch: fetchProposals,
  };
};

// Hook for getting proposal votes
export const useProposalVotes = (proposalId: string | null) => {
  const [votes, setVotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVotes = useCallback(async () => {
    if (!proposalId) {
      setVotes([]);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const proposalVotes = await getProposalVotes(proposalId);
      setVotes(proposalVotes || []);
    } catch (err) {
      console.error('Failed to fetch votes:', err);
      setError('Oylar yüklenirken hata oluştu');
      setVotes([]);
    } finally {
      setIsLoading(false);
    }
  }, [proposalId]);

  useEffect(() => {
    fetchVotes();
  }, [fetchVotes]);

  return {
    votes,
    isLoading,
    error,
    refetch: fetchVotes,
  };
};

// Hook for closing proposals
export const useCloseProposal = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<any>(null);
  
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const closeProposalTx = useCallback((proposalId: string) => {
    if (!currentAccount?.address) {
      setError('Cüzdan bağlı değil');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTxResult(null);

    try {
      const txb = closeProposal(proposalId, currentAccount.address);
      
      signAndExecuteTransaction(
        { 
          transaction: txb as any,
        },
        {
          onSuccess: (result) => {
            console.log('Proposal closure successful:', result);
            setTxResult(result);
            setIsLoading(false);
          },
          onError: (err) => {
            console.error('Proposal closure failed:', err);
            setError('Teklif kapatılırken hata oluştu');
            setIsLoading(false);
          },
        }
      );
    } catch (err) {
      console.error('Transaction preparation failed:', err);
      setError('İşlem hazırlanırken hata oluştu');
      setIsLoading(false);
    }
  }, [currentAccount, signAndExecuteTransaction]);

  const resetState = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setTxResult(null);
  }, []);

  return {
    closeProposal: closeProposalTx,
    isLoading,
    error,
    txResult,
    resetState,
  };
};