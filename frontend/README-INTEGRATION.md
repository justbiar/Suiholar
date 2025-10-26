# Suiholar Frontend - Sui Blockchain Entegrasyonu

Bu dosya, Suiholar frontend uygulamasının Sui blockchain'i ile nasıl entegre edildiğini açıklar.

## 🔧 Teknik Mimari

### 1. TypeScript SDK Fonksiyonları (`src/utils/sui.ts`)

#### `createProjectTransaction()`
- **Amaç**: Akademik proje oluşturma transaction'ı hazırlar
- **Move Fonksiyonu**: `sui::research_project::create_project`
- **Parametreler**:
  - `title`: Proje başlığı
  - `walrusCid`: Walrus depolama CID'si  
  - `initialPaperTokens`: Başlangıç $PAPER token miktarı
- **Çıktı**: İmzalanmaya hazır `TransactionBlock`

#### `fundProjectTransaction()`
- **Amaç**: Proje fonlama transaction'ı hazırlar
- **Move Fonksiyonu**: `sui::research_project::fund_project`
- **Parametreler**:
  - `projectId`: Fonlanacak proje object ID'si
  - `fundingAmount`: SUI cinsinden fonlama miktarı
- **Token Dönüşümü**: 1 SUI = 100 $ARF
- **Çıktı**: İmzalanmaya hazır `TransactionBlock`

#### `rewardScholarTransaction()`
- **Amaç**: Akademisyenlere token ödülü gönderme
- **Move Fonksiyonu**: `sui::research_project::reward_scholar`
- **Kullanım**: Proje sahipleri akademisyenleri ödüllendirebilir

### 2. React Hooks (`src/hooks/useProject.ts`)

#### `useCreateProject()`
```typescript
const { createProject, isLoading, error, txResult, resetState } = useCreateProject();

// Kullanım
await createProject(projectData, wallet);
```

#### `useFundProject()`
```typescript
const { fundProject, isLoading, error, txResult } = useFundProject();

// Kullanım
await fundProject({ projectId, fundingAmount }, wallet);
```

#### `useWalletConnection()`
```typescript
const { isConnected, address, wallet, connectWallet } = useWalletConnection();
```

## 🚀 UI Entegrasyonu

### 1. Proje Oluşturma Sayfası (`src/pages/CreateProjectPage.tsx`)

**Yeni Özellikler:**
- ✅ Cüzdan bağlantı durumu göstergesi
- ✅ Başlangıç token miktarı alanı
- ✅ Blockchain transaction execution
- ✅ Transaction hash ve object ID gösterimi

**Akış:**
1. Kullanıcı formu doldurur
2. Cüzdan bağlantısı kontrol edilir
3. `createProjectTransaction()` çağrılır
4. Transaction imzalanır ve execute edilir
5. Sonuç kullanıcıya gösterilir

### 2. Proje Listesi Sayfası (`src/pages/ProjectsPage.tsx`)

**Yeni Özellikler:**
- ✅ Her proje için "💰 Projeyi Fonla" butonu
- ✅ Modal popup ile fonlama interface'i
- ✅ Real-time token hesaplaması (1 SUI = 100 $ARF)
- ✅ Cüzdan bağlantı durumu kontrolü

### 3. Özel Fonlama Sayfası (`src/pages/FundProjectPage.tsx`)

**Özellikler:**
- ✅ Detaylı proje bilgisi gösterimi
- ✅ Kullanıcı bakiye kontrolü
- ✅ Token hesaplama göstergesi
- ✅ Transaction sonucu ve Explorer linkleri

## 💰 Token Ekonomisi

### Fonlama Mekanizması
```
1 SUI = 100 $ARF (Project Finance Token)
```

### Transaction Akışı
1. **Investor** → SUI gönderir
2. **Smart Contract** → $ARF tokenları mint eder
3. **Investor** → $ARF tokenları alır
4. **Project Treasury** → SUI accumulate eder

## 🔧 Blockchain Konfigürasyonu

### Network Ayarları (`src/config/suiClient.ts`)
```typescript
const TESTNET_RPC_URL = 'https://rpc.ankr.com/sui_testnet/...';
export const PACKAGE_ID = process.env.REACT_APP_PACKAGE_ID || '0x0';
```

### Environment Variables Gerekli
```bash
REACT_APP_PACKAGE_ID=0x... # Deploy edilen package ID
```

## 🚨 Hata Yönetimi

### Yaygın Hatalar ve Çözümleri
- **"Insufficient gas"** → Gas budget arttırın
- **"Object not found"** → Project ID'yi kontrol edin  
- **"Insufficient funds"** → Cüzdan bakiyesini kontrol edin

### Error Handling
```typescript
export const handleTransactionError = (error: any): string => {
  if (error?.message?.includes('Insufficient gas')) {
    return 'Yetersiz gas ücreti. Lütfen cüzdanınızda yeterli SUI olduğundan emin olun.';
  }
  // ... diğer hata tipleri
}
```

## 📋 Deployment Checklist

### 1. Move Contracts
- [ ] `sui move build` başarılı
- [ ] `sui move test` geçiyor
- [ ] Contracts Sui testnet'e deploy edildi
- [ ] Package ID alındı

### 2. Frontend
- [ ] Environment variables ayarlandı
- [ ] `npm run build` başarılı
- [ ] Wallet connection test edildi
- [ ] Transaction flows test edildi

### 3. Integration Testing
- [ ] Proje oluşturma flow'u
- [ ] Proje fonlama flow'u  
- [ ] Token distribution doğrulandı
- [ ] Error handling test edildi

## 🔄 Gelecek Geliştirmeler

### Planned Features
- [ ] Wallet adapter integration (Sui Wallet, Ethos)
- [ ] Real-time balance updates
- [ ] Transaction history
- [ ] Project analytics dashboard
- [ ] Scholar reward distribution UI
- [ ] Multi-signature support

### Performance Optimizations
- [ ] Transaction batching
- [ ] Optimistic UI updates
- [ ] Error retry mechanisms
- [ ] Caching strategies

## 🛠️ Development Commands

```bash
# Frontend geliştirme
cd frontend
npm start

# Move contracts build
cd move  
sui move build

# Integration test
npm run test
```

Bu entegrasyon ile Suiholar platformu tam functional blockchain uygulaması haline gelmiştir. Kullanıcılar artık gerçek Sui tokenları ile projeler oluşturabilir ve fonlayabilir.