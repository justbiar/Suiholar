import React, { useState, useEffect } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { useCreateProject } from '../hooks/useProject';
import { ProjectData } from '../utils/sui';
import { encryptAndUploadFile, validateFile, WalrusUploadResult } from '../utils/walrus';

interface ProjectFormData {
  title: string;
  authors: string[];
  abstract: string;
  keywords: string[];
  walrusCid: string;
  imageUrl: string;
  initialPaperTokens: number;
  paperTokenSuffix: string;
  investmentTokenSymbol: string;
  fundingGoal: number;
  tokenPriceRate: number;
}

const CreateProjectPage: React.FC = () => {
  const [formData, setFormData] = useState<ProjectFormData>({
    title: '',
    authors: [''],
    abstract: '',
    keywords: [''],
    walrusCid: '',
    imageUrl: '',
    initialPaperTokens: 1000,
    paperTokenSuffix: '',
    investmentTokenSymbol: '',
    fundingGoal: 10,
    tokenPriceRate: 100,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<WalrusUploadResult | null>(null);
  const [encryptionInfo, setEncryptionInfo] = useState<{key: string; iv: string} | null>(null);

  const { createProject, isLoading: isCreating, error: createError, txResult, resetState } = useCreateProject();
  const currentAccount = useCurrentAccount();

  useEffect(() => {
    if (txResult) {
      setMessage('Proje başarıyla blockchain\'e kaydedildi!');
      setFormData({
        title: '',
        authors: [''],
        abstract: '',
        keywords: [''],
        walrusCid: '',
        imageUrl: '',
        initialPaperTokens: 1000,
        paperTokenSuffix: '',
        investmentTokenSymbol: '',
        fundingGoal: 10,
        tokenPriceRate: 100,
      });
      setUploadedFile(null);
      setUploadedImage(null);
      setImagePreview('');
      setUploadResult(null);
      setEncryptionInfo(null);
    }
  }, [txResult]);

  useEffect(() => {
    if (createError) {
      setMessage(`Hata: ${createError}`);
    }
  }, [createError]);

  const handleInputChange = (field: keyof ProjectFormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayInputChange = (field: 'authors' | 'keywords', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item: string, i: number) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field: 'authors' | 'keywords') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field: 'authors' | 'keywords', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_: string, i: number) => i !== index)
    }));
  };

  const handleImageUpload = (file: File) => {
    // Görsel dosyası validasyonu
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      setMessage('❌ Sadece JPG, PNG ve WebP formatları desteklenir');
      return;
    }

    if (file.size > maxSize) {
      setMessage('❌ Görsel boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    setUploadedImage(file);
    
    // Görsel önizlemesi oluştur
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      setFormData(prev => ({ ...prev, imageUrl: result }));
    };
    reader.readAsDataURL(file);
    
    setMessage('✅ Görsel başarıyla yüklendi!');
  };

  const handleFileUpload = async (file: File) => {
    // Dosya validasyonu
    const validation = validateFile(file);
    if (!validation.isValid) {
      setMessage(`Dosya hatası: ${validation.error}`);
      return;
    }

    setIsUploading(true);
    setUploadedFile(file);
    setMessage('');
    
    try {
      // Dosyayı şifrele ve Walrus'a yükle
      const result = await encryptAndUploadFile(file);
      
      // Sonuçları kaydet
      setUploadResult(result);
      setEncryptionInfo({
        key: result.encryptionKey,
        iv: result.iv
      });
      
      // Form data'sını güncelle
      setFormData(prev => ({ ...prev, walrusCid: result.cid }));
      
      setMessage('✅ PDF başarıyla AES-256 ile şifrelenerek Walrus\'a yüklendi!');
      
    } catch (error) {
      console.error('Upload error:', error);
      setMessage(' PDF yükleme sırasında hata oluştu: ' + (error instanceof Error ? error.message : 'Bilinmeyen hata'));
      setUploadedFile(null);
      setUploadResult(null);
      setEncryptionInfo(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submit triggered');
    
    setIsLoading(true);
    setMessage('');
    resetState();

    try {
      console.log('Current account:', currentAccount?.address);
      console.log('Form data:', formData);
      
      if (!currentAccount?.address) {
        setMessage('Hata: Lütfen önce cüzdanınızı bağlayın');
        return;
      }

      const cleanAuthors = formData.authors.filter((author: string) => author.trim() !== '');
      const cleanKeywords = formData.keywords.filter((keyword: string) => keyword.trim() !== '');

      if (!formData.title.trim()) throw new Error('Başlık gereklidir');
      if (cleanAuthors.length === 0) throw new Error('En az bir yazar gereklidir');
      if (!formData.abstract.trim()) throw new Error('Özet gereklidir');
      if (!formData.walrusCid.trim()) throw new Error('PDF dosyası yüklenmesi gereklidir');
      if (!formData.paperTokenSuffix.trim()) throw new Error('Akademik token eki gereklidir');
      if (!formData.investmentTokenSymbol.trim()) throw new Error('Yatırım token sembolü gereklidir');

      const projectData: ProjectData = {
        title: formData.title.trim(),
        authors: cleanAuthors,
        abstract: formData.abstract.trim(),
        keywords: cleanKeywords,
        walrusCid: formData.walrusCid.trim(),
        imageUrl: formData.imageUrl.trim(),
        initialPaperTokens: formData.initialPaperTokens,
        paperTokenSuffix: formData.paperTokenSuffix.trim(),
        investmentTokenSymbol: formData.investmentTokenSymbol.trim(),
        fundingGoal: formData.fundingGoal,
        tokenPriceRate: formData.tokenPriceRate,
      };

      console.log('Calling createProject with data:', projectData);
      createProject(projectData);
      
    } catch (error) {
      console.error('Form submission error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
      setMessage(`Hata: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-6 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🚀 Yeni Akademik Proje Oluştur
          </h1>
          <p className="text-xl text-gray-600">
            Araştırmanızı Sui blockchain üzerinde tokenlaştırın
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Wallet Status */}
          {!currentAccount ? (
            <div className="bg-amber-50 border-b border-amber-200 p-6">
              <div className="text-center">
                <p className="text-amber-800 font-medium"> Cüzdan bağlantısı gerekli</p>
                <p className="text-amber-700 text-sm mt-1">
                  Proje oluşturmak için cüzdanınızı bağlayın
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border-b border-green-200 p-6">
              <div className="text-center">
                <p className="text-green-800 font-medium"> Cüzdan bağlı</p>
                <p className="text-green-700 text-sm font-mono">
                  {currentAccount.address?.slice(0, 8)}...{currentAccount.address?.slice(-6)}
                </p>
              </div>
            </div>
          )}

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* PDF Upload Section */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-purple-800"> Güvenli PDF Yükleme</h3>
                </div>
                
                <div className="border-2 border-dashed border-purple-300 rounded-xl p-8 text-center">
                  {!uploadedFile ? (
                    <div>
                      <svg className="w-12 h-12 text-purple-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                      </svg>
                      <p className="text-purple-700 font-medium mb-2"> PDF dosyanızı sürükleyin veya seçin</p>
                      <p className="text-purple-600 text-sm mb-4">
                         Dosya <strong>AES-256</strong> ile şifrelenerek Walrus'a yüklenecek
                      </p>
                      <p className="text-xs text-purple-500 mb-4">
                        Desteklenen format: PDF • Maksimum boyut: 10MB
                      </p>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file);
                        }}
                        className="hidden"
                        id="pdf-upload"
                        disabled={isUploading}
                      />
                      <label
                        htmlFor="pdf-upload"
                        className={`inline-block px-6 py-3 rounded-lg cursor-pointer transition-colors ${
                          isUploading 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-purple-600 hover:bg-purple-700'
                        } text-white`}
                      >
                        {isUploading ? ' Yükleniyor...' : ' Dosya Seç'}
                      </label>
                    </div>
                  ) : (
                    <div className="text-green-700">
                      <svg className="w-12 h-12 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="font-medium mb-2"> {uploadedFile.name}</p>
                      <p className="text-sm text-gray-600 mb-3">
                        📏 Boyut: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      
                      {uploadResult && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                          <h4 className="font-medium text-green-800 mb-2"> Şifreleme Bilgileri</h4>
                          <div className="text-xs space-y-2">
                            <div className="bg-white p-2 rounded border">
                              <p className="text-gray-600">Walrus CID:</p>
                              <p className="font-mono text-green-700 break-all">{uploadResult.cid}</p>
                            </div>
                            <div className="bg-white p-2 rounded border">
                              <p className="text-gray-600">Şifreleme Anahtarı (AES-256):</p>
                              <p className="font-mono text-purple-700 break-all text-xs">{encryptionInfo?.key.slice(0, 20)}...</p>
                            </div>
                            <div className="bg-white p-2 rounded border">
                              <p className="text-gray-600">Initialization Vector:</p>
                              <p className="font-mono text-blue-700 break-all text-xs">{encryptionInfo?.iv.slice(0, 20)}...</p>
                            </div>
                          </div>
                          <p className="text-xs text-green-600 mt-2">
                             Bu bilgileri güvenli bir yerde saklayın - dosyayı çözmek için gereklidir
                          </p>
                        </div>
                      )}
                      
                      <button
                        onClick={() => {
                          setUploadedFile(null);
                          setUploadResult(null);
                          setEncryptionInfo(null);
                          setFormData(prev => ({ ...prev, walrusCid: '' }));
                        }}
                        className="mt-3 text-sm text-red-600 hover:text-red-800 underline"
                      >
                        Dosyayı Kaldır
                      </button>
                    </div>
                  )}
                  
                  {isUploading && (
                    <div className="mt-4">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                        <span className="text-purple-700"> Şifreleniyor ve Walrus'a yükleniyor...</span>
                      </div>
                      <div className="mt-2 bg-purple-100 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Security Info */}
                <div className="mt-4 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-indigo-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <div>
                      <h4 className="text-sm font-semibold text-indigo-800 mb-1"> Güvenlik Özellikleri</h4>
                      <ul className="text-xs text-indigo-700 space-y-1">
                        <li>• AES-256-CBC şifreleme algoritması</li>
                        <li>• Her dosya için benzersiz şifreleme anahtarı</li>
                        <li>• Walrus merkezi olmayan depolama</li>
                        <li>• Şifreleme anahtarları sadece sizde kalır</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Info */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900"> Proje Bilgileri</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Başlık *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Araştırma projenizin başlığı"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Yazarlar *</label>
                  {formData.authors.map((author, index) => (
                    <div key={index} className="flex gap-3 mb-2">
                      <input
                        type="text"
                        value={author}
                        onChange={(e) => handleArrayInputChange('authors', index, e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder={`Yazar ${index + 1}`}
                      />
                      {formData.authors.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayItem('authors', index)}
                          className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('authors')}
                    className="text-indigo-600 text-sm font-medium"
                  >
                    + Yazar Ekle
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Özet *</label>
                  <textarea
                    value={formData.abstract}
                    onChange={(e) => handleInputChange('abstract', e.target.value)}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Araştırmanızın özeti..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Proje Görseli</label>
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6">
                    {!imagePreview ? (
                      <div className="text-center">
                        <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-gray-600 font-medium mb-2">🖼️ Proje görseli yükleyin</p>
                        <p className="text-gray-500 text-sm mb-4">
                          JPG, PNG veya WebP formatında görsel seçin
                        </p>
                        <p className="text-xs text-gray-500 mb-4">
                          Maksimum boyut: 5MB
                        </p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(file);
                          }}
                          className="hidden"
                          id="image-upload"
                        />
                        <label
                          htmlFor="image-upload"
                          className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg cursor-pointer hover:bg-indigo-700 transition-colors"
                        >
                          📁 Görsel Seç
                        </label>
                      </div>
                    ) : (
                      <div className="text-center">
                        <img
                          src={imagePreview}
                          alt="Proje görseli önizleme"
                          className="w-32 h-32 object-cover rounded-xl mx-auto mb-4 border-2 border-green-200"
                        />
                        <p className="text-green-600 font-medium mb-2">✅ Görsel yüklendi</p>
                        <p className="text-xs text-gray-600 mb-3">{uploadedImage?.name}</p>
                        <p className="text-xs text-gray-500 mb-3">
                          📏 Boyut: {uploadedImage ? (uploadedImage.size / 1024 / 1024).toFixed(2) : '0'} MB
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedImage(null);
                            setImagePreview('');
                            setFormData(prev => ({ ...prev, imageUrl: '' }));
                          }}
                          className="text-sm text-red-600 hover:text-red-800 underline"
                        >
                          🗑️ Görseli Kaldır
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    💡 İpucu: Projenizi en iyi temsil eden bir görsel seçin
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Anahtar Kelimeler</label>
                  {formData.keywords.map((keyword, index) => (
                    <div key={index} className="flex gap-3 mb-2">
                      <input
                        type="text"
                        value={keyword}
                        onChange={(e) => handleArrayInputChange('keywords', index, e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder={`Anahtar kelime ${index + 1}`}
                      />
                      {formData.keywords.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayItem('keywords', index)}
                          className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('keywords')}
                    className="text-indigo-600 text-sm font-medium"
                  >
                    + Anahtar Kelime Ekle
                  </button>
                </div>
              </div>

              {/* Token Configuration */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                <h3 className="text-lg font-bold text-blue-800 mb-6"> Token Konfigürasyonu</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Akademik Token Eki *</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600 font-bold">$PAPER</span>
                      <input
                        type="text"
                        value={formData.paperTokenSuffix}
                        onChange={(e) => handleInputChange('paperTokenSuffix', e.target.value.toUpperCase())}
                        className="w-full pl-20 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="AI"
                        maxLength={10}
                        required
                      />
                    </div>
                    <p className="text-xs text-blue-600 mt-1">
                      Örn: $PAPER{formData.paperTokenSuffix || 'AI'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Token Miktarı *</label>
                    <input
                      type="number"
                      value={formData.initialPaperTokens}
                      onChange={(e) => handleInputChange('initialPaperTokens', parseInt(e.target.value) || 0)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="1000"
                      min="1"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Yatırım Token Sembolü *</label>
                    <input
                      type="text"
                      value={formData.investmentTokenSymbol}
                      onChange={(e) => handleInputChange('investmentTokenSymbol', e.target.value.toUpperCase())}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="AIINV"
                      maxLength={15}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fonlama Hedefi (SUI) *</label>
                    <input
                      type="number"
                      value={formData.fundingGoal}
                      onChange={(e) => handleInputChange('fundingGoal', parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="10"
                      min="0.1"
                      step="0.1"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="text-center">
                <button
                  type="submit"
                  disabled={isLoading || isCreating || !currentAccount || !formData.walrusCid}
                  className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-8 py-4 rounded-xl font-medium text-lg hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isLoading || isCreating ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Oluşturuluyor...</span>
                    </div>
                  ) : (
                    ' Projeyi Oluştur'
                  )}
                </button>
              </div>
            </form>

            {/* Messages */}
            {message && (
              <div className={`mt-6 p-4 rounded-xl ${
                message.includes('Hata') 
                  ? 'bg-red-50 text-red-700 border border-red-200' 
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateProjectPage;