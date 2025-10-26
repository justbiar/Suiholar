import { SuiClient } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import { PACKAGE_ID, DEFAULT_GAS_BUDGET, suiClientConfig } from '../config/suiClient';

// Initialize Sui client
export const suiClient = new SuiClient({ url: suiClientConfig.url });

// Type definitions for our Move structs
export interface ProjectData {
  title: string;
  authors: string[];
  abstract: string;
  keywords: string[];
  walrusCid: string;
  imageUrl: string;
  initialPaperTokens: number;
  paperTokenSuffix: string; // User-defined suffix for $PAPER token (e.g., "AI" for $PAPERAI)
  investmentTokenSymbol: string; // Full investment token symbol (e.g., "AIINV", "BLOCKCOIN")
  fundingGoal: number; // Target funding amount in SUI
  tokenPriceRate: number; // How many investment tokens per 1 SUI (default: 100)
}

export interface FundingData {
  projectId: string;
  fundingAmount: number; // in SUI (will be converted to MIST)
}

/**
 * Creates a transaction block for creating a new research project
 * Calls the `create_research_project` function from research_project module
 */
export const createProjectTransaction = (
  projectData: ProjectData,
  senderAddress: string
): TransactionBlock => {
  console.log('Creating transaction with PACKAGE_ID:', PACKAGE_ID);
  
  const txb = new TransactionBlock();
  
  // Set gas budget
  txb.setGasBudget(DEFAULT_GAS_BUDGET);
  
  // For testing with mock package ID, create a simple valid transaction
  // This will create a proper transaction that wallet can sign
  if (PACKAGE_ID === '0x2::coin' || PACKAGE_ID === '0x0') {
    console.log('Using test mode - creating simple transaction');
    // Create a simple self-transfer transaction (0.000001 SUI)
    const [coin] = txb.splitCoins(txb.gas, [txb.pure(1000, 'u64')]); // 1000 MIST = 0.000001 SUI
    txb.transferObjects([coin], txb.pure(senderAddress, 'address'));
    return txb;
  }
  
  // Real production code when we have deployed contracts
  // Convert funding goal to MIST (1 SUI = 10^9 MIST)
  const fundingGoalInMist = projectData.fundingGoal * 1_000_000_000;
  
  // Call the actual Move function
  txb.moveCall({
    target: `${PACKAGE_ID}::research_project::create_research_project`,
    arguments: [
      txb.pure(projectData.title, 'string'),
      txb.pure(fundingGoalInMist, 'u64'),
      txb.pure(projectData.tokenPriceRate, 'u64'),
      txb.pure(projectData.paperTokenSuffix, 'string'),
      txb.pure(projectData.investmentTokenSymbol, 'string'),
    ],
  });
  
  return txb;
};

/**
 * Creates a transaction block for funding an existing research project
 * Calls the `fund_project` function from research_project module
 */
export const fundProjectTransaction = (
  fundingData: FundingData,
  senderAddress: string
): TransactionBlock => {
  console.log('Creating funding transaction with PACKAGE_ID:', PACKAGE_ID);
  
  const txb = new TransactionBlock();
  
  // Set gas budget
  txb.setGasBudget(DEFAULT_GAS_BUDGET);
  
  // For testing with mock package ID, create a simple valid transaction
  if (PACKAGE_ID === '0x2::coin' || PACKAGE_ID === '0x0') {
    console.log('Using test mode - creating simple funding transaction');
    // Create a simple self-transfer transaction representing funding
    const fundingAmountInMist = fundingData.fundingAmount * 1_000_000_000;
    const [coin] = txb.splitCoins(txb.gas, [txb.pure(Math.min(fundingAmountInMist, 1000000), 'u64')]); // Cap at 0.001 SUI for safety
    txb.transferObjects([coin], txb.pure(senderAddress, 'address'));
    return txb;
  }
  
  // Real production code when we have deployed contracts
  // Convert SUI amount to MIST (1 SUI = 10^9 MIST)
  const fundingAmountInMist = fundingData.fundingAmount * 1_000_000_000;
  
  // Get SUI coin for funding
  const [coin] = txb.splitCoins(txb.gas, [txb.pure(fundingAmountInMist, 'u64')]);
  
  // Call the fund_project function
  // sui::research_project::fund_project(project, funding_coin, ctx)
  txb.moveCall({
    target: `${PACKAGE_ID}::research_project::fund_project`,
    arguments: [
      txb.object(fundingData.projectId), // ResearchProject object
      coin, // Coin<SUI> for funding
    ],
  });
  
  return txb;
};

/**
 * Creates a transaction block for rewarding scholars with tokens
 * Calls the `reward_scholar` function from research_project module
 */
export const rewardScholarTransaction = (
  projectId: string,
  scholarAddress: string,
  tokenAmount: number,
  senderAddress: string
): TransactionBlock => {
  const txb = new TransactionBlock();
  
  // Set gas budget
  txb.setGasBudget(DEFAULT_GAS_BUDGET);
  
  // Convert token amount to proper units
  const tokenAmountInUnits = tokenAmount * 1_000_000_000; // Assuming 9 decimals
  
  // Call the reward_scholar function
  // sui::research_project::reward_scholar(cap, project, recipient, amount, ctx)
  txb.moveCall({
    target: `${PACKAGE_ID}::research_project::reward_scholar`,
    arguments: [
      txb.object(projectId), // Assuming this contains both cap and project or we need separate IDs
      txb.pure(scholarAddress, 'address'),
      txb.pure(tokenAmountInUnits, 'u64'),
    ],
  });
  
  return txb;
};

/**
 * Utility function to get project details from blockchain
 */
export const getProjectDetails = async (projectId: string) => {
  try {
    const projectObject = await suiClient.getObject({
      id: projectId,
      options: {
        showContent: true,
        showDisplay: true,
        showType: true,
      },
    });
    
    return projectObject;
  } catch (error) {
    console.error('Error fetching project details:', error);
    throw error;
  }
};

/**
 * Utility function to get user's coin balance
 */
export const getUserBalance = async (address: string, coinType: string = '0x2::sui::SUI') => {
  try {
    const balance = await suiClient.getBalance({
      owner: address,
      coinType,
    });
    
    return {
      totalBalance: parseInt(balance.totalBalance),
      coinObjectCount: balance.coinObjectCount,
      formattedBalance: (parseInt(balance.totalBalance) / 1_000_000_000).toFixed(6), // Convert MIST to SUI
    };
  } catch (error) {
    console.error('Error fetching user balance:', error);
    throw error;
  }
};

/**
 * Utility function to get all projects (for listing page)
 */
export const getAllProjects = async () => {
  try {
    // If using mock package ID, return test projects from localStorage
    if (PACKAGE_ID === '0x2::coin' || PACKAGE_ID === '0x0') {
      console.log('Using mock package ID - returning test projects from localStorage');
      const testProjects = JSON.parse(localStorage.getItem('suiholar_test_projects') || '[]');
      const testFundings = JSON.parse(localStorage.getItem('suiholar_test_fundings') || '[]');
      
      // Format test projects to match the expected structure
      const formattedProjects = testProjects.map((project: any) => {
        // Calculate total funding for this project
        const projectFundings = testFundings.filter((funding: any) => funding.projectId === project.id);
        const totalFunding = projectFundings.reduce((sum: number, funding: any) => sum + funding.amount, 0);
        
        return {
          id: {
            txDigest: project.id,
          },
          parsedJson: {
            ...project.data,
            totalFunding,
            fundingCount: projectFundings.length,
          },
          timestampMs: new Date(project.createdAt).getTime(),
          type: 'test-project',
        };
      });
      
      return {
        data: formattedProjects,
        hasNextPage: false,
        nextCursor: null,
      };
    }
    
    // Query for all ResearchProject objects
    const projects = await suiClient.queryEvents({
      query: {
        MoveEventType: `${PACKAGE_ID}::research_project::ProjectCreated`,
      },
      limit: 50,
      order: 'descending',
    });
    
    return projects;
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
};

/**
 * Execute transaction with wallet
 */
export const executeTransaction = async (
  txb: TransactionBlock,
  wallet: any // Replace with proper wallet type from your wallet adapter
) => {
  try {
    const result = await wallet.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      options: {
        showContent: true,
        showEffects: true,
        showEvents: true,
      },
    });
    
    return result;
  } catch (error) {
    console.error('Transaction execution failed:', error);
    throw error;
  }
};

// Error handling utilities
export const handleTransactionError = (error: any): string => {
  if (error?.message?.includes('Insufficient gas')) {
    return 'Yetersiz gas ücreti. Lütfen cüzdanınızda yeterli SUI olduğundan emin olun.';
  }
  
  if (error?.message?.includes('Object not found')) {
    return 'Proje bulunamadı. Lütfen proje ID\'sini kontrol edin.';
  }
  
  if (error?.message?.includes('Insufficient funds')) {
    return 'Yetersiz bakiye. Lütfen cüzdanınızda yeterli SUI olduğundan emin olun.';
  }
  
  return 'Bilinmeyen hata oluştu. Lütfen tekrar deneyin.';
};

// ======================== TOKEN SORGULAMA YARDIMCı FONKSİYONLARI ========================

/**
 * Kullanıcının Paper Token'larını (PROJECT_PAPER_TOKEN) sorgular
 */
export const getUserPaperTokens = async (userAddress: string) => {
  try {
    const paperTokens = await suiClient.getCoins({
      owner: userAddress,
      coinType: `${PACKAGE_ID}::research_project::PROJECT_PAPER_TOKEN`,
    });
    
    return {
      coins: paperTokens.data,
      totalBalance: paperTokens.data.reduce((sum, coin) => sum + parseInt(coin.balance), 0),
      coinCount: paperTokens.data.length,
      formattedBalance: (paperTokens.data.reduce((sum, coin) => sum + parseInt(coin.balance), 0) / 1_000_000_000).toFixed(6),
    };
  } catch (error) {
    console.error('Error fetching paper tokens:', error);
    throw error;
  }
};

/**
 * Kullanıcının Finance Token'larını (PROJECT_FINANCE_TOKEN) sorgular  
 */
export const getUserFinanceTokens = async (userAddress: string) => {
  try {
    const financeTokens = await suiClient.getCoins({
      owner: userAddress,
      coinType: `${PACKAGE_ID}::research_project::PROJECT_FINANCE_TOKEN`,
    });
    
    return {
      coins: financeTokens.data,
      totalBalance: financeTokens.data.reduce((sum, coin) => sum + parseInt(coin.balance), 0),
      coinCount: financeTokens.data.length,
      formattedBalance: (financeTokens.data.reduce((sum, coin) => sum + parseInt(coin.balance), 0) / 1_000_000_000).toFixed(6),
    };
  } catch (error) {
    console.error('Error fetching finance tokens:', error);
    throw error;
  }
};

/**
 * Kullanıcının tüm token'larını tek seferde sorgular
 */
export const getUserAllTokens = async (userAddress: string) => {
  try {
    const [paperTokens, financeTokens] = await Promise.all([
      getUserPaperTokens(userAddress),
      getUserFinanceTokens(userAddress),
    ]);
    
    return {
      paperTokens,
      financeTokens,
      totalTokenValue: paperTokens.totalBalance + financeTokens.totalBalance,
    };
  } catch (error) {
    console.error('Error fetching all tokens:', error);
    throw error;
  }
};

/**
 * Belirli bir coin object ID ile token detaylarını al
 */
export const getTokenObjectDetails = async (objectId: string) => {
  try {
    const objectDetails = await suiClient.getObject({
      id: objectId,
      options: {
        showContent: true,
        showType: true,
        showOwner: true,
      },
    });
    
    return objectDetails;
  } catch (error) {
    console.error('Error fetching token object details:', error);
    throw error;
  }
};

/**
 * Kullanıcının toplam token sayısını ve değerini hesaplar
 */
export const calculateUserTokenStats = async (userAddress: string) => {
  try {
    const tokens = await getUserAllTokens(userAddress);
    
    // Token'ların SUI cinsinden değeri (varsayımsal kurlar)
    const paperTokenUsdValue = tokens.paperTokens.totalBalance * 0.1; // 1 Paper Token = 0.1 USD
    const financeTokenUsdValue = tokens.financeTokens.totalBalance * 0.05; // 1 Finance Token = 0.05 USD
    
    return {
      totalPaperTokens: tokens.paperTokens.totalBalance,
      totalFinanceTokens: tokens.financeTokens.totalBalance,
      totalTokens: tokens.totalTokenValue,
      estimatedUsdValue: paperTokenUsdValue + financeTokenUsdValue,
      breakdown: {
        paperTokens: {
          count: tokens.paperTokens.coinCount,
          balance: tokens.paperTokens.totalBalance,
          formatted: tokens.paperTokens.formattedBalance,
          estimatedUsd: paperTokenUsdValue,
        },
        financeTokens: {
          count: tokens.financeTokens.coinCount,
          balance: tokens.financeTokens.totalBalance,
          formatted: tokens.financeTokens.formattedBalance,
          estimatedUsd: financeTokenUsdValue,
        },
      },
    };
  } catch (error) {
    console.error('Error calculating token stats:', error);
    throw error;
  }
};

// ======================== DAO GOVERNANCE FONKSİYONLARI ========================

/**
 * Yeni bir DAO teklifi oluştur
 */
export const createGovernanceProposal = (
  title: string,
  description: string,
  durationMs: number,
  minimumTokens: number,
  senderAddress: string
) => {
  const txb = new TransactionBlock();
  
  txb.moveCall({
    target: `${PACKAGE_ID}::dao_governance::create_proposal`,
    arguments: [
      txb.pure.string(title),
      txb.pure.string(description),
      txb.pure.u64(durationMs),
      txb.pure.u64(minimumTokens),
    ],
  });

  return txb;
};

/**
 * Finance token ile oy kullan
 */
export const voteWithFinanceTokens = (
  proposalId: string,
  tokenObjectId: string,
  vote: boolean,
  senderAddress: string
) => {
  const txb = new TransactionBlock();
  
  txb.moveCall({
    target: `${PACKAGE_ID}::dao_governance::vote_with_finance_tokens`,
    arguments: [
      txb.object(proposalId),
      txb.object(tokenObjectId),
      txb.pure.bool(vote),
    ],
  });

  return txb;
};

/**
 * Paper token ile oy kullan  
 */
export const voteWithPaperTokens = (
  proposalId: string,
  tokenObjectId: string,
  vote: boolean,
  senderAddress: string
) => {
  const txb = new TransactionBlock();
  
  txb.moveCall({
    target: `${PACKAGE_ID}::dao_governance::vote_with_paper_tokens`,
    arguments: [
      txb.object(proposalId),
      txb.object(tokenObjectId),
      txb.pure.bool(vote),
    ],
  });

  return txb;
};

/**
 * Teklifi kapat
 */
export const closeProposal = (proposalId: string, senderAddress: string) => {
  const txb = new TransactionBlock();
  
  txb.moveCall({
    target: `${PACKAGE_ID}::dao_governance::close_proposal`,
    arguments: [
      txb.object(proposalId),
    ],
  });

  return txb;
};

/**
 * Tüm DAO tekliflerini al
 */
export const getAllProposals = async () => {
  try {
    // If using mock package ID, return empty data for testing
    if (PACKAGE_ID === '0x2::coin' || PACKAGE_ID === '0x0') {
      console.log('Using mock package ID - returning empty proposals list');
      return {
        data: [],
        hasNextPage: false,
        nextCursor: null,
      };
    }
    
    const proposals = await suiClient.queryEvents({
      query: {
        MoveEventType: `${PACKAGE_ID}::dao_governance::ProposalCreated`,
      },
      limit: 50,
      order: 'descending',
    });
    
    return proposals;
  } catch (error) {
    console.error('Error fetching proposals:', error);
    throw error;
  }
};

/**
 * Belirli bir teklifin oylarını al
 */
export const getProposalVotes = async (proposalId: string) => {
  try {
    // If using mock package ID, return empty data for testing
    if (PACKAGE_ID === '0x2::coin' || PACKAGE_ID === '0x0') {
      console.log('Using mock package ID - returning empty votes list');
      return [];
    }
    
    const votes = await suiClient.queryEvents({
      query: {
        MoveEventType: `${PACKAGE_ID}::dao_governance::VoteCasted`,
      },
      limit: 100,
      order: 'ascending',
    });
    
    // Sadece bu teklife ait oyları filtrele
    const proposalVotes = votes.data.filter((vote: any) => 
      vote.parsedJson?.proposal_id === proposalId
    );
    
    return proposalVotes;
  } catch (error) {
    console.error('Error fetching proposal votes:', error);
    throw error;
  }
};