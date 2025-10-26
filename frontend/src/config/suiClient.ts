// Sui client configuration for Testnet
// Using official Sui testnet RPC to avoid CORS issues
const TESTNET_RPC_URL = 'https://fullnode.testnet.sui.io:443';

// Placeholder for SuiClient - will be properly typed after dependencies are installed
export const suiClientConfig = {
  url: TESTNET_RPC_URL,
};

// Package configuration - using test package ID for development
export const PACKAGE_ID = process.env?.REACT_APP_PACKAGE_ID || '0x2::coin'; // Valid Sui package for testing
export const NETWORK = 'testnet';

// Transaction configuration
export const DEFAULT_GAS_BUDGET = 10000000;

// Export the configuration for use in the application
export default suiClientConfig;