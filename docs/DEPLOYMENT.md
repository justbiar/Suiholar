# Suiholar Deployment Guide

Bu rehber, Suiholar projesinin Sui Testnet'e deploy edilmesi için adım adım talimatlar içerir.

## Önkoşullar

1. **Sui CLI Kurulumu**
   ```bash
   curl -fLJO https://github.com/MystenLabs/sui/releases/download/testnet-v1.14.0/sui-testnet-v1.14.0-ubuntu-x86_64.tgz
   tar -xf sui-testnet-v1.14.0-ubuntu-x86_64.tgz
   sudo install -o root -g root -m 0755 sui-testnet-v1.14.0-ubuntu-x86_64/sui /usr/local/bin/sui
   ```

2. **Sui Cüzdan Oluşturma**
   ```bash
   sui client new-address ed25519
   sui client switch --address YOUR_ADDRESS
   ```

3. **Testnet SUI Token Alma**
   ```bash
   sui client faucet
   ```

## Deployment Adımları

### 1. Move Contracts'ı Deploy Etme

```bash
cd move
sui move build
sui move test
sui client publish --gas-budget 20000000
```

Deploy işlemi sonucunda şu bilgileri kaydedin:
- Package ID
- Factory Object ID
- Transaction Digest

### 2. Environment Variables Güncelleme

Frontend klasöründe `.env` dosyası oluşturun:

```bash
cd ../frontend
cp .env.example .env
```

`.env` dosyasını düzenleyin:
```env
REACT_APP_PACKAGE_ID=YOUR_PACKAGE_ID_FROM_DEPLOYMENT
REACT_APP_FACTORY_ID=YOUR_FACTORY_OBJECT_ID
REACT_APP_NETWORK=testnet
REACT_APP_RPC_URL=https://rpc.ankr.com/sui_testnet/07bef38f0bfc1ae298b47d8e1e861d5a90128a415cdf9ce2ab0d8c52d3ad35d0
```

### 3. Frontend Build ve Deploy

```bash
npm run build
npm install -g serve
serve -s build -l 3000
```

## Verification

### Contract Verification
```bash
sui client object YOUR_FACTORY_OBJECT_ID
```

### Function Test
```bash
sui client call --function create_project \
  --module project_factory \
  --package YOUR_PACKAGE_ID \
  --args "Test Project" '["Author 1"]' "Test Abstract" '["keyword1"]' "test_cid" \
  --gas-budget 10000000
```

## Network Configuration

Proje varsayılan olarak Ankr Sui Testnet'e yapılandırılmıştır:

- **RPC Endpoint**: `https://rpc.ankr.com/sui_testnet/07bef38f0bfc1ae298b47d8e1e861d5a90128a415cdf9ce2ab0d8c52d3ad35d0`
- **Network**: testnet
- **Explorer**: https://explorer.sui.io/

## Troubleshooting

### Common Issues

1. **Insufficient Gas**
   ```bash
   sui client faucet
   ```

2. **Build Errors**
   ```bash
   sui move clean
   sui move build
   ```

3. **Network Connection**
   ```bash
   sui client switch --env testnet
   ```

### Debug Commands

```bash
# Check active address
sui client active-address

# Check balance
sui client balance

# List objects
sui client objects

# Get transaction details
sui client tx-block YOUR_TRANSACTION_DIGEST
```

## Production Deployment

### Mainnet Deployment (Gelecekte)

1. Sui Mainnet RPC endpoint'ini değiştirin
2. Mainnet faucet kullanın
3. Production security audit'i yapın
4. Gas optimization gerçekleştirin

### Environment Specific Configs

**Development:**
- Local Sui network
- Test data kullanımı

**Staging:**
- Sui Testnet
- Real data simulation

**Production:**
- Sui Mainnet
- Security enhancements

## Monitoring

### Events Monitoring
```bash
sui client events --package YOUR_PACKAGE_ID
```

### Object State Monitoring
```bash
sui client object YOUR_OBJECT_ID --json
```

## Security Considerations

1. **Private Key Management**
   - Hiçbir zaman private key'leri version control'e commit etmeyin
   - Production'da güvenli key management kullanın

2. **Package Upgrades**
   - Upgrade policy'sini dikkatli planlayın
   - Backward compatibility'yi koruyun

3. **Access Control**
   - Admin fonksiyonlarını koruyun
   - Role-based access control uygulayın

## Support

Herhangi bir sorunla karşılaştığınızda:

1. Sui Discord: https://discord.gg/sui
2. Sui Documentation: https://docs.sui.io/
3. GitHub Issues: (Proje repository'si)

## Next Steps

1. Walrus storage entegrasyonu
2. Frontend wallet connection
3. Advanced features implementation
4. Testing ve optimization