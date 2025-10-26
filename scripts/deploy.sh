#!/bin/bash

# Suiholar Deployment Script
# This script deploys the Move smart contracts to Sui Testnet

echo "🚀 Suiholar Deployment Started"
echo "================================"

# Check if Sui CLI is installed
if ! command -v sui &> /dev/null; then
    echo "❌ Sui CLI is not installed. Please install it first."
    echo "Visit: https://docs.sui.io/build/install"
    exit 1
fi

# Navigate to move directory
cd "$(dirname "$0")/move" || exit 1

echo "📁 Current directory: $(pwd)"

# Check if Move.toml exists
if [ ! -f "Move.toml" ]; then
    echo "❌ Move.toml not found. Make sure you're in the right directory."
    exit 1
fi

echo "🔧 Building Move contracts..."
if sui move build; then
    echo "✅ Build successful"
else
    echo "❌ Build failed"
    exit 1
fi

echo "🧪 Running tests..."
if sui move test; then
    echo "✅ Tests passed"
else
    echo "❌ Tests failed"
    exit 1
fi

echo "📡 Deploying to Sui Testnet..."
echo "Using Ankr RPC: https://rpc.ankr.com/sui_testnet/07bef38f0bfc1ae298b47d8e1e861d5a90128a415cdf9ce2ab0d8c52d3ad35d0"

# Deploy with higher gas budget for complex contracts
if sui client publish --gas-budget 20000000; then
    echo "✅ Deployment successful!"
    echo ""
    echo "📝 Next steps:"
    echo "1. Copy the package ID from the deployment output"
    echo "2. Update REACT_APP_PACKAGE_ID in frontend/.env"
    echo "3. Update package ID in SDK configuration"
    echo ""
    echo "🎉 Suiholar contracts are now live on Sui Testnet!"
else
    echo "❌ Deployment failed"
    exit 1
fi