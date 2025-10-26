# Suiholar - Akademik Tokenizasyon Platformu

Suiholar, akademik araştırmaları Sui blockchain üzerinde tokenlaştırmak için geliştirilmiş kapsamlı bir platformdur. Bu proje, araştırmacıların akademik çalışmalarını güvenli, şeffaf ve kalıcı şekilde blockchain teknolojisi ile saklayabilmelerini sağlar.

## 🎯 Proje Amacı

- Akademik çalışmaları blockchain üzerinde tokenlaştırmak
- Walrus decentralized storage ile güvenli dosya depolama
- Şeffaf ve değiştirilemez akademik kayıt sistemi
- Araştırmacılar arasında güvenilir işbirliği platformu

## 🏗️ Proje Yapısı

```
Suiholar/
├── move/                    # Move smart contracts
│   ├── Move.toml           # Package configuration
│   └── sources/
│       └── project_factory.move
├── frontend/               # React TypeScript frontend
│   ├── package.json
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── config/
│   │   └── App.tsx
│   └── public/
├── sdk/                    # TypeScript SDK
│   ├── package.json
│   └── src/
│       ├── suiholarSDK.ts
│       └── index.ts
└── docs/                   # Documentation
```

## 🚀 Teknoloji Stack

### Backend
- **Blockchain**: Sui Network (Testnet)
- **Smart Contract Dili**: Move
- **Network**: Ankr Sui Testnet
- **RPC Endpoint**: `https://rpc.ankr.com/sui_testnet/07bef38f0bfc1ae298b47d8e1e861d5a90128a415cdf9ce2ab0d8c52d3ad35d0`

### Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query
- **Routing**: React Router Dom

### Storage
- **File Storage**: Walrus Decentralized Storage
- **Metadata**: Sui Blockchain

## 📋 Özellikler

### 1. Project Factory (Akıllı Sözleşme)
- Yeni akademik projeler oluşturma
- Proje yayınlama ve görünürlük kontrolü
- Atıf sistemi ve sayaç
- Yönetici fonksiyonları

### 2. Frontend (React App)
- **Ana Sayfa**: Platform tanıtımı ve genel bilgiler
- **Proje Oluştur**: Yeni akademik proje formu
- **Projeler**: Mevcut projeleri listeleme ve filtreleme
- Responsive tasarım

### 3. SDK (TypeScript)
- Blockchain etkileşimi için özel API
- Proje oluşturma, yayınlama, atıf yapma fonksiyonları
- Event monitoring ve metadata çekme

## 🛠️ Kurulum ve Çalıştırma

### Önkoşullar
- Node.js (v16 veya üzeri)
- Sui CLI
- Git

### 1. Repository'yi Klonlayın
```bash
git clone <repository-url>
cd Suiholar
```

### 2. Move Contracts
```bash
cd move
sui move build
sui move test
sui move publish --gas-budget 20000000
```

### 3. SDK Kurulumu
```bash
cd ../sdk
npm install
npm run build
```

### 4. Frontend Kurulumu
```bash
cd ../frontend
npm install
npm start
```

## 📝 Kullanım

### Proje Oluşturma
1. Frontend uygulamasında "Proje Oluştur" sayfasına gidin
2. Gerekli bilgileri doldurun:
   - Proje başlığı
   - Yazarlar
   - Özet
   - Anahtar kelimeler
   - Walrus CID (dosyayı önce Walrus'a yükleyin)
3. İşlemi onaylayın ve blockchain'e gönderin

### Proje Yayınlama
- Oluşturulan projeler başlangıçta taslak olarak saklanır
- Proje sahibi istediği zaman projeyi yayınlayabilir
- Yayınlanan projeler herkese açık hale gelir

### Atıf Yapma
- Yayınlanan projelere atıf yapılabilir
- Her atıf blockchain'de kayıt altına alınır
- Atıf sayaçları otomatik güncellenir

## 🔧 Geliştirme

### Yeni Özellik Ekleme
1. Move contracts: `move/sources/` dizininde değişiklik yapın
2. SDK: `sdk/src/` dizininde ilgili fonksiyonları ekleyin
3. Frontend: `frontend/src/` dizininde UI bileşenlerini güncelleyin

### Test Etme
```bash
# Move contracts test
cd move && sui move test

# SDK test
cd sdk && npm test

# Frontend test
cd frontend && npm test
```

## 🌐 Network Konfigürasyonu

Proje varsayılan olarak Ankr Sui Testnet'e bağlanacak şekilde yapılandırılmıştır:

- **Network**: Sui Testnet
- **RPC URL**: `https://rpc.ankr.com/sui_testnet/07bef38f0bfc1ae298b47d8e1e861d5a90128a415cdf9ce2ab0d8c52d3ad35d0`
- **Explorer**: [Sui Explorer](https://explorer.sui.io/)

## 📚 API Dokümantasyonu

### SuiholarSDK Kullanımı

```typescript
import { SuiholarSDK } from 'suiholar-sdk';
import { SuiClient } from '@mysten/sui.js/client';

const client = new SuiClient({ url: 'RPC_URL' });
const sdk = new SuiholarSDK(client, 'PACKAGE_ID');

// Proje oluşturma
const result = await sdk.createProject({
  title: "Araştırma Başlığı",
  authors: ["Yazar 1", "Yazar 2"],
  abstract: "Araştırma özeti...",
  keywords: ["blockchain", "akademik"],
  walrusCid: "walrus_content_id",
  payment: 1000000000 // 1 SUI in MIST
}, keypair);
```

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için `LICENSE` dosyasına bakın.

## 👥 Takım

- Blockchain Development: Move smart contracts
- Frontend Development: React TypeScript
- SDK Development: TypeScript API

## 🔗 Bağlantılar

- [Sui Documentation](https://docs.sui.io/)
- [Move Language](https://move-language.github.io/move/)
- [Walrus Storage](https://walrus.storage/)
- [Ankr RPC](https://www.ankr.com/)

## ⚠️ Önemli Notlar

- Bu proje şu anda test aşamasındadır
- Mainnet kullanımı için ek güvenlik denetimleri gerekebilir
- Walrus entegrasyonu için ayrı setup gerekebilir
- Package ID'leri deployment sonrası güncellenmelidir