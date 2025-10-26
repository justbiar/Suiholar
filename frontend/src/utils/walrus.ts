import CryptoJS from 'crypto-js';

export interface EncryptedFile {
  encryptedData: Uint8Array;
  key: string;
  iv: string;
  originalName: string;
  size: number;
  type: string;
}

export interface WalrusUploadResult {
  cid: string;
  url: string;
  encryptionKey: string;
  iv: string;
}

/**
 * AES-256 ile dosya şifreleme
 */
export const encryptFile = async (file: File): Promise<EncryptedFile> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        const fileData = new Uint8Array(arrayBuffer);
        
        // Rastgele key ve IV oluştur
        const key = CryptoJS.lib.WordArray.random(256/8).toString();
        const iv = CryptoJS.lib.WordArray.random(128/8).toString();
        
        // Dosyayı base64'e çevir
        const arrayToWordArray = (arr: Uint8Array) => {
          const words = [];
          for (let i = 0; i < arr.length; i += 4) {
            const word = (arr[i] << 24) | (arr[i + 1] << 16) | (arr[i + 2] << 8) | arr[i + 3];
            words.push(word);
          }
          return CryptoJS.lib.WordArray.create(words, arr.length);
        };
        
        const base64Data = CryptoJS.enc.Base64.stringify(arrayToWordArray(fileData));
        
        // AES-256-CBC ile şifrele
        const encrypted = CryptoJS.AES.encrypt(base64Data, key, {
          iv: CryptoJS.enc.Hex.parse(iv),
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        });
        
        // Şifrelenmiş veriyi Uint8Array'e çevir
        const encryptedBytes = CryptoJS.enc.Base64.parse(encrypted.toString());
        const encryptedData = new Uint8Array(encryptedBytes.words.length * 4);
        
        for (let i = 0; i < encryptedBytes.words.length; i++) {
          const word = encryptedBytes.words[i];
          encryptedData[i * 4] = (word >> 24) & 0xff;
          encryptedData[i * 4 + 1] = (word >> 16) & 0xff;
          encryptedData[i * 4 + 2] = (word >> 8) & 0xff;
          encryptedData[i * 4 + 3] = word & 0xff;
        }
        
        resolve({
          encryptedData,
          key,
          iv,
          originalName: file.name,
          size: file.size,
          type: file.type
        });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Dosya okuma hatası'));
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Şifrelenmiş dosyayı çözme
 */
export const decryptFile = (encryptedFile: EncryptedFile): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    try {
      // Uint8Array'i base64'e çevir
      const arrayToWordArray = (arr: Uint8Array) => {
        const words = [];
        for (let i = 0; i < arr.length; i += 4) {
          const word = (arr[i] << 24) | (arr[i + 1] << 16) | (arr[i + 2] << 8) | arr[i + 3];
          words.push(word);
        }
        return CryptoJS.lib.WordArray.create(words, arr.length);
      };
      
      const encryptedBase64 = CryptoJS.enc.Base64.stringify(arrayToWordArray(encryptedFile.encryptedData));
      
      // Şifreyi çöz
      const decrypted = CryptoJS.AES.decrypt(encryptedBase64, encryptedFile.key, {
        iv: CryptoJS.enc.Hex.parse(encryptedFile.iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      
      // Orijinal veriyi geri al
      const decryptedData = CryptoJS.enc.Base64.parse(decrypted.toString(CryptoJS.enc.Utf8));
      const uint8Array = new Uint8Array(decryptedData.words.length * 4);
      
      for (let i = 0; i < decryptedData.words.length; i++) {
        const word = decryptedData.words[i];
        uint8Array[i * 4] = (word >> 24) & 0xff;
        uint8Array[i * 4 + 1] = (word >> 16) & 0xff;
        uint8Array[i * 4 + 2] = (word >> 8) & 0xff;
        uint8Array[i * 4 + 3] = word & 0xff;
      }
      
      // Blob oluştur
      const blob = new Blob([uint8Array], { type: encryptedFile.type });
      resolve(blob);
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Walrus'a şifrelenmiş dosya yükleme
 * Bu fonksiyon şu anda mock implementasyon içeriyor
 * Gerçek Walrus SDK entegrasyonu için güncellenecek
 */
export const uploadToWalrus = async (encryptedFile: EncryptedFile): Promise<WalrusUploadResult> => {
  try {
    // Mock implementation - gerçek Walrus SDK kullanılacak
    console.log('Walrus\'a yükleniyor:', {
      name: encryptedFile.originalName,
      size: encryptedFile.size,
      type: encryptedFile.type
    });
    
    // Simulated upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock CID oluştur
    const mockCID = `bafybei${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    
    return {
      cid: mockCID,
      url: `https://walrus.storage/${mockCID}`,
      encryptionKey: encryptedFile.key,
      iv: encryptedFile.iv
    };
    
    /* 
    // Gerçek Walrus SDK implementasyonu (gelecekte kullanılacak):
    
    import { WalrusClient } from '@mysten/walrus-sdk';
    
    const walrusClient = new WalrusClient({
      network: 'testnet', // veya 'mainnet'
      suiClient: // Sui client instance
    });
    
    const uploadResult = await walrusClient.store(encryptedFile.encryptedData, {
      metadata: {
        originalName: encryptedFile.originalName,
        originalSize: encryptedFile.size,
        originalType: encryptedFile.type,
        encrypted: true,
        encryption: 'AES-256-CBC'
      }
    });
    
    return {
      cid: uploadResult.blobId,
      url: uploadResult.url,
      encryptionKey: encryptedFile.key,
      iv: encryptedFile.iv
    };
    */
    
  } catch (error) {
    console.error('Walrus upload error:', error);
    throw new Error('Walrus\'a yükleme sırasında hata oluştu');
  }
};

/**
 * Walrus'tan şifrelenmiş dosya indirme
 */
export const downloadFromWalrus = async (cid: string, encryptionKey: string, iv: string): Promise<Blob> => {
  try {
    // Mock implementation - gerçek Walrus SDK kullanılacak
    console.log('Walrus\'tan indiriliyor:', cid);
    
    // Simulated download delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock encrypted data
    const mockEncryptedData = new Uint8Array([/* mock data */]);
    
    const encryptedFile: EncryptedFile = {
      encryptedData: mockEncryptedData,
      key: encryptionKey,
      iv: iv,
      originalName: 'document.pdf',
      size: 1024,
      type: 'application/pdf'
    };
    
    return await decryptFile(encryptedFile);
    
    /*
    // Gerçek Walrus SDK implementasyonu:
    
    const walrusClient = new WalrusClient({
      network: 'testnet',
      suiClient: // Sui client instance
    });
    
    const downloadResult = await walrusClient.read(cid);
    const encryptedData = new Uint8Array(downloadResult);
    
    const encryptedFile: EncryptedFile = {
      encryptedData,
      key: encryptionKey,
      iv: iv,
      originalName: 'document.pdf', // metadata'dan alınacak
      size: encryptedData.length,
      type: 'application/pdf' // metadata'dan alınacak
    };
    
    return await decryptFile(encryptedFile);
    */
    
  } catch (error) {
    console.error('Walrus download error:', error);
    throw new Error('Walrus\'tan indirme sırasında hata oluştu');
  }
};

/**
 * Walrus'tan şifrelenmiş dosya indirme ve çözme işlemini tek seferde yapan yardımcı fonksiyon
 */
export const decryptAndDownloadFile = async (
  cid: string, 
  encryptionPassword: string, 
  fileName: string = 'document.pdf'
): Promise<void> => {
  try {
    console.log('Dosya indiriliyor ve çözülüyor:', cid);
    
    // Şimdilik mock implementation - gerçek Walrus SDK entegrasyonu için güncellenecek
    // Mock encrypted data oluştur
    const mockEncryptedContent = 'Mock PDF content for demonstration';
    const key = CryptoJS.SHA256(encryptionPassword).toString();
    const iv = CryptoJS.lib.WordArray.random(128/8).toString();
    
    // Mock şifreleme
    const encrypted = CryptoJS.AES.encrypt(mockEncryptedContent, key, {
      iv: CryptoJS.enc.Hex.parse(iv),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    // Mock çözme
    const decrypted = CryptoJS.AES.decrypt(encrypted.toString(), key, {
      iv: CryptoJS.enc.Hex.parse(iv),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    const decryptedContent = decrypted.toString(CryptoJS.enc.Utf8);
    
    // Mock PDF blob oluştur
    const blob = new Blob([decryptedContent], { type: 'application/pdf' });
    
    // Dosyayı indir
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('Dosya başarıyla indirildi:', fileName);
    
    /*
    // Gerçek implementasyon (gelecekte kullanılacak):
    
    // 1. Walrus'tan şifrelenmiş dosyayı indir
    const encryptedBlob = await downloadFromWalrus(cid, key, iv);
    
    // 2. Dosyayı çöz (decryptFile fonksiyonu kullanılacak)
    const decryptedBlob = await decryptFile({
      encryptedData: new Uint8Array(await encryptedBlob.arrayBuffer()),
      key: encryptionPassword,
      iv: iv,
      originalName: fileName,
      size: encryptedBlob.size,
      type: 'application/pdf'
    });
    
    // 3. İndir
    const url = URL.createObjectURL(decryptedBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    */
    
  } catch (error) {
    console.error('Decrypt and download error:', error);
    throw new Error('Dosya indirme ve çözme sırasında hata oluştu');
  }
};

/**
 * Dosya şifreleme ve Walrus'a yükleme işlemini tek seferde yapan yardımcı fonksiyon
 */
export const encryptAndUploadFile = async (file: File): Promise<WalrusUploadResult> => {
  try {
    console.log('Dosya şifreleniyor:', file.name);
    const encryptedFile = await encryptFile(file);
    
    console.log('Walrus\'a yükleniyor...');
    const uploadResult = await uploadToWalrus(encryptedFile);
    
    console.log('Yükleme tamamlandı:', uploadResult.cid);
    return uploadResult;
  } catch (error) {
    console.error('Encrypt and upload error:', error);
    throw error;
  }
};

/**
 * Walrus konfigürasyonu ve metadata yönetimi
 */
export const walrusConfig = {
  // Walrus ağ ayarları
  network: 'testnet' as 'testnet' | 'mainnet',
  
  // Desteklenen dosya türleri
  supportedFileTypes: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ],
  
  // Maksimum dosya boyutu (10MB)
  maxFileSize: 10 * 1024 * 1024,
  
  // Şifreleme ayarları
  encryption: {
    algorithm: 'AES-256-CBC',
    keySize: 256,
    ivSize: 128
  }
};

/**
 * Dosya validasyonu
 */
export const validateFile = (file: File): { isValid: boolean; error?: string } => {
  if (!file) {
    return { isValid: false, error: 'Dosya seçilmedi' };
  }
  
  if (!walrusConfig.supportedFileTypes.includes(file.type)) {
    return { isValid: false, error: 'Desteklenmeyen dosya türü' };
  }
  
  if (file.size > walrusConfig.maxFileSize) {
    return { isValid: false, error: 'Dosya boyutu çok büyük (max 10MB)' };
  }
  
  return { isValid: true };
};