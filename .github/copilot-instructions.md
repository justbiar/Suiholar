# Suiholar Project - Copilot Instructions

This project focuses on academic paper tokenization on the Sui blockchain using Move smart contracts.

## Project Overview
- **Purpose**: Tokenize academic research papers on blockchain
- **Backend**: Move smart contracts on Sui blockchain
- **Frontend**: TypeScript/React application
- **Storage**: Walrus decentralized storage for files
- **Network**: Ankr Sui Testnet

## Key Components
1. **Project Factory**: Move contracts for creating and managing academic paper tokens
2. **Frontend**: React interface for project creation and management
3. **SDK**: TypeScript functions for blockchain interaction
4. **Storage Integration**: Walrus storage for academic papers

## Development Guidelines
- Use Move for all smart contract development
- Connect to Ankr Sui Testnet: `https://rpc.ankr.com/sui_testnet/07bef38f0bfc1ae298b47d8e1e861d5a90128a415cdf9ce2ab0d8c52d3ad35d0`
- Implement file storage through Walrus (contracts store CID/Hash)
- Follow Sui blockchain best practices
- Maintain clean TypeScript/React code structure

## Project Structure
- `/move/` - Move smart contracts
- `/frontend/` - React TypeScript application
- `/sdk/` - TypeScript SDK for blockchain interaction
- `/docs/` - Project documentation
- `/scripts/` - Deployment and utility scripts

## Development Status
✅ Project scaffolding completed
✅ Move smart contracts implemented and compiled
✅ React frontend created with Tailwind CSS
✅ TypeScript SDK structure defined
✅ VS Code extensions installed (Move, React, TypeScript)
✅ Build tasks configured
✅ Development server running
✅ Documentation created

## Quick Start
1. **Build Move contracts**: `cd move && sui move build`
2. **Start frontend**: `cd frontend && npm start`
3. **View in browser**: http://localhost:3000

## Deployment
- Use the deployment script: `./scripts/deploy.sh`
- Follow the deployment guide: `docs/DEPLOYMENT.md`
- Update environment variables after deployment

## Next Steps
- Deploy to Sui Testnet
- Integrate Walrus storage
- Connect wallet functionality
- Add more advanced features