import React, { useState } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { useFundProject } from '../hooks/useProject';
import { FundingData } from '../utils/sui';

interface FundProjectPageProps {
  projectId: string;
}

const FundProjectPage: React.FC<FundProjectPageProps> = ({ projectId }) => {
  const [fundingAmount, setFundingAmount] = useState<number>(1);
  const [message, setMessage] = useState('');

  // Use our custom hooks
  const { fundProject, isLoading: isFunding, error: fundError, txResult, resetState } = useFundProject();
  const currentAccount = useCurrentAccount();

  // Calculate expected $ARF tokens (1 SUI = 100 $ARF)
  const expectedArfTokens = fundingAmount * 100;

  const handleFundProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    resetState();

    try {
      // Check wallet connection
      if (!currentAccount?.address) {
        throw new Error('Lütfen önce cüzdanınızı bağlayın');
      }

      // Validate funding amount
      if (fundingAmount <= 0) {
        throw new Error('Fonlama miktarı 0\'dan büyük olmalıdır');
      }

      // Fund the project
      await fundProject(projectId, fundingAmount);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
      setMessage(`Hata: ${errorMessage}`);
    }
  };

  // React to successful transaction
  React.useEffect(() => {
    if (txResult) {
      setMessage(`Proje başarıyla ${fundingAmount} SUI ile fonlandı! ${expectedArfTokens} $ARF token kazandınız.`);
      setFundingAmount(1); // Reset to default
    }
  }, [txResult, fundingAmount, expectedArfTokens]);

  // React to errors
  React.useEffect(() => {
    if (fundError) {
      setMessage(`Hata: ${fundError}`);
    }
  }, [fundError]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Projeyi Fonla
        </h1>

        {/* Project Info Card */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Proje Bilgileri</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Proje ID</p>
              <p className="font-mono text-sm">{projectId}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Mevcut Durum</p>
              <p className="text-green-600 font-semibold">Aktif</p>
            </div>
          </div>
        </div>

        {/* Wallet Status */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          {!currentAccount ? (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-center justify-between">
                <p className="text-yellow-800">
                  Projeyi fonlamak için cüzdanınızı bağlamanız gerekiyor.
                </p>
                <p className="text-sm text-yellow-600">
                  Sağ üst köşedeki "Cüzdan Bağla" butonunu kullanın.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="text-green-800">
                  ✅ Cüzdan bağlı: {currentAccount.address?.slice(0, 6)}...{currentAccount.address?.slice(-4)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Funding Form */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Fonlama Detayları</h2>
          
          <form onSubmit={handleFundProject} className="space-y-6">
            {/* Funding Amount */}
            <div>
              <label htmlFor="fundingAmount" className="block text-sm font-medium text-gray-700 mb-2">
                Fonlama Miktarı (SUI) *
              </label>
              <input
                type="number"
                id="fundingAmount"
                value={fundingAmount}
                onChange={(e) => setFundingAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="1.0"
                min="0.01"
                step="0.01"
                required
                disabled={!currentAccount}
              />
              <p className="text-sm text-gray-500 mt-1">
                Minimum fonlama miktarı: 0.01 SUI
              </p>
            </div>

            {/* Token Calculation */}
            <div className="p-4 bg-gray-50 rounded-md">
              <h3 className="font-semibold text-gray-900 mb-2">Alacağınız Token Miktarı</h3>
              <div className="space-y-1">
                <p className="text-sm text-gray-600">
                  {fundingAmount} SUI = <span className="font-semibold text-blue-600">{expectedArfTokens} $ARF</span>
                </p>
                <p className="text-xs text-gray-500">
                  Döviz kuru: 1 SUI = 100 $ARF
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={isFunding || !currentAccount || fundingAmount <= 0}
                className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isFunding ? 'Fonlanıyor...' : `${fundingAmount} SUI ile Fonla`}
              </button>
            </div>
          </form>

          {/* Transaction Result */}
          {(message || txResult) && (
            <div className={`mt-6 p-4 rounded-md ${
              message.includes('Hata') 
                ? 'bg-red-50 text-red-700 border border-red-200' 
                : 'bg-green-50 text-green-700 border border-green-200'
            }`}>
              {message}
              {txResult && (
                <div className="mt-2 text-sm">
                  <p>Transaction Hash: <code className="bg-gray-100 px-1 rounded">{txResult.digest}</code></p>
                  <a 
                    href={`https://suiexplorer.com/txblock/${txResult.digest}?network=testnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    Explorer'da Görüntüle →
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Funding Information */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h3 className="font-semibold text-blue-900 mb-2">📋 Fonlama Nasıl Çalışır?</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Projeye SUI token ile yatırım yaparsınız</li>
              <li>• Her 1 SUI için 100 $ARF token alırsınız</li>
              <li>• $ARF tokenlar otomatik olarak cüzdanınıza gönderilir</li>
              <li>• Toplanan fonlar proje geliştirme için kullanılır</li>
              <li>• Başarılı projelerden gelir paylaşımı alabilirsiniz</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FundProjectPage;