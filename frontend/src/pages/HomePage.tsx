import React from 'react';
import { Link } from 'react-router-dom';
import { useCurrentAccount } from '@mysten/dapp-kit';

const HomePage: React.FC = () => {
  const currentAccount = useCurrentAccount();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <div className="inline-flex items-center bg-indigo-100 rounded-full px-4 py-2 mb-8">
              <span className="text-indigo-600 text-sm font-medium">🚀 Sui Blockchain Üzerinde Akademik Platform</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold mb-8">
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
                Suiholar
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-4xl mx-auto leading-relaxed">
              Akademik araştırmalarınızı blockchain teknolojisi ile <span className="font-semibold text-indigo-600">tokenlaştırın</span>. 
              Sui blockchain üzerinde güvenli, şeffaf ve kalıcı akademik yayınlar oluşturun.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link
                to="/create-project"
                className="group bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-10 py-4 rounded-2xl text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
              >
                <span className="flex items-center space-x-2">
                  <span>Proje Oluştur</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </Link>
              
              <Link
                to="/projects"
                className="bg-white text-gray-700 border-2 border-gray-200 px-10 py-4 rounded-2xl text-lg font-semibold hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-300"
              >
                Projeleri Keşfet
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-indigo-600 mb-2">100+</div>
                <div className="text-gray-600">Akademik Proje</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-indigo-600 mb-2">50+</div>
                <div className="text-gray-600">Araştırmacı</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-indigo-600 mb-2">10K+</div>
                <div className="text-gray-600">$ARF Token</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Neden <span className="text-indigo-600">Suiholar</span>?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Akademik araştırma dünyasında devrim yaratan özelliklerimizi keşfedin
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group bg-gradient-to-br from-indigo-50 to-blue-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 border border-indigo-100">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Blockchain Güvenliği
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Sui blockchain teknolojisi ile araştırmalarınız değiştirilemez ve güvenli şekilde saklanır. 
                Akademik bütünlük garanti altında.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="group bg-gradient-to-br from-purple-50 to-pink-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 border border-purple-100">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Walrus Depolama
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Akademik belgeleriniz merkezi olmayan Walrus depolama sisteminde güvenle saklanır. 
                Sansür direnci ve kalıcı erişim.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="group bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 border border-green-100">
              <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Açık Erişim & Şeffaflık
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Araştırmalarınızı küresel bilim camiası ile şeffaf ve açık şekilde paylaşın. 
                Bilimsel ilerlemeye katkıda bulunun.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Token Economy Section */}
      <div className="py-20 bg-gradient-to-br from-gray-50 to-indigo-50">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              $ARF Token Ekonomisi
            </h2>
            <p className="text-xl text-gray-600 mb-12">
              Araştırma faaliyetleriniz için ödüllendirilir ve akademik katkılarınız değer kazanır
            </p>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <div className="text-6xl mb-4">💰</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Fonlama Al</h3>
                <p className="text-gray-600">
                  Projeleriniz için SUI token ile fon toplayın. 
                  Her 1 SUI = 100 $ARF token kazanın.
                </p>
              </div>
              
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <div className="text-6xl mb-4">🎯</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Ödül Kazanın</h3>
                <p className="text-gray-600">
                  Başarılı araştırmalar ve katkılarınız için 
                  otomatik $ARF token ödülleri alın.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-indigo-600 to-blue-600">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Araştırma Yolculuğunuza Başlayın
          </h2>
          <p className="text-xl text-indigo-100 mb-8 max-w-3xl mx-auto">
            {currentAccount 
              ? "Cüzdanınız bağlı! Hemen ilk projenizi oluşturun ve akademik tokenlaştırma deneyimini yaşayın."
              : "Cüzdanınızı bağlayın ve akademik araştırmalarınızı blockchain dünyasına taşıyın."
            }
          </p>
          <Link
            to={currentAccount ? "/create-project" : "#"}
            onClick={!currentAccount ? (e) => e.preventDefault() : undefined}
            className={`inline-flex items-center space-x-2 px-10 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
              currentAccount 
                ? "bg-white text-indigo-600 shadow-xl hover:shadow-2xl" 
                : "bg-white/20 text-white cursor-not-allowed"
            }`}
          >
            <span>{currentAccount ? "İlk Projenizi Oluşturun" : "Önce Cüzdanınızı Bağlayın"}</span>
            {currentAccount && (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;