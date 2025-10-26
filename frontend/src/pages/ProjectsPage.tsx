import React, { useState, useEffect } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { useProjects, useFundProject } from '../hooks/useProject';

interface Project {
  id: number;
  title: string;
  authors: string[];
  abstract: string;
  keywords: string[];
  imageUrl?: string;
  creator: string;
  creationDate: string;
  isPublished: boolean;
  objectId?: string; // Blockchain object ID for funding
  totalFunding?: number; // Total SUI funding received
  fundingCount?: number; // Number of funders
  fundingGoal?: number; // Target funding amount in SUI
}

const ProjectsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPublished, setFilterPublished] = useState<'all' | 'published' | 'unpublished'>('all');
  const [selectedProjectForFunding, setSelectedProjectForFunding] = useState<string | null>(null);
  const [fundingAmount, setFundingAmount] = useState<number>(1);

  // Use our custom hooks
  const { projects: blockchainProjects, isLoading: isLoadingProjects, error: projectsError, refetch } = useProjects();
  const { fundProject, isLoading: isFunding, error: fundingError, txResult: fundingResult, resetState: resetFundingState } = useFundProject();
  const currentAccount = useCurrentAccount();

  // Mock projects for demonstration (until blockchain integration is complete)
  const [mockProjects] = useState<Project[]>([
    {
      id: 1,
      title: "Sui Blockchain Üzerinde Merkezi Olmayan Kimlik Yönetimi",
      authors: ["Dr. Ahmet Yılmaz", "Prof. Ayşe Demir"],
      abstract: "Bu çalışma Sui blockchain teknolojisini kullanarak merkezi olmayan kimlik yönetim sistemi önerir...",
      keywords: ["blockchain", "kimlik", "sui", "merkezi olmayan"],
      imageUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=300&fit=crop",
      creator: "0x1234567890abcdef",
      creationDate: "2024-01-15",
      isPublished: true,
      objectId: "0x123...abc",
      totalFunding: 25,
      fundingCount: 3,
      fundingGoal: 100,
    },
    {
      id: 2,
      title: "Akademik Yayınlarda Blockchain Teknolojisinin Kullanımı",
      authors: ["Prof. Mehmet Kaya"],
      abstract: "Blockchain teknolojisinin akademik yayın süreçlerinde nasıl kullanılabileceği üzerine bir araştırma...",
      keywords: ["blockchain", "akademik", "yayın", "araştırma"],
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop",
      creator: "0xabcdef1234567890",
      creationDate: "2024-02-20",
      isPublished: false,
      objectId: "0x456...def",
      totalFunding: 12,
      fundingCount: 2,
      fundingGoal: 50,
    }
  ]);

  // Convert blockchain projects to display format
  const formattedBlockchainProjects = blockchainProjects.map((project: any, index: number) => ({
    id: index + 1000, // Add offset to avoid ID conflicts
    title: project.parsedJson?.title || `Test Projesi #${index + 1}`,
    authors: project.parsedJson?.authors || ['Test Kullanıcısı'],
    abstract: project.parsedJson?.abstract || 'Bu bir test projesidir.',
    keywords: project.parsedJson?.keywords || ['test', 'blockchain'],
    imageUrl: project.parsedJson?.imageUrl || '',
    creator: project.parsedJson?.creator || 'test-address',
    creationDate: project.timestampMs ? new Date(project.timestampMs).toLocaleDateString('tr-TR') : new Date().toLocaleDateString('tr-TR'),
    isPublished: true,
    objectId: project.id?.txDigest || 'test-object-id',
    totalFunding: project.parsedJson?.totalFunding || 0,
    fundingCount: project.parsedJson?.fundingCount || 0,
    fundingGoal: project.parsedJson?.fundingGoal || 100,
  }));

  // Use formatted blockchain projects, fallback to mock projects if none exist
  const projects: Project[] = formattedBlockchainProjects.length > 0 ? formattedBlockchainProjects : mockProjects;

  const filteredProjects: Project[] = projects.filter((project: Project) => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.authors.some((author: string) => author.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         project.keywords.some((keyword: string) => keyword.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesFilter = filterPublished === 'all' || 
                         (filterPublished === 'published' && project.isPublished) ||
                         (filterPublished === 'unpublished' && !project.isPublished);
    
    return matchesSearch && matchesFilter;
  });

  const handleFundProject = (projectId: string) => {
    setSelectedProjectForFunding(projectId);
    resetFundingState(); // Reset any previous funding state
  };

  const executeFunding = () => {
    if (selectedProjectForFunding && fundingAmount > 0) {
      fundProject(selectedProjectForFunding, fundingAmount);
    }
  };

  // Handle successful funding
  useEffect(() => {
    if (fundingResult) {
      alert(`Fonlama başarılı! Transaction: ${fundingResult.digest}`);
      setSelectedProjectForFunding(null);
      setFundingAmount(1);
      refetch(); // Refresh projects to show updated funding
    }
  }, [fundingResult, refetch]);

  // Handle funding errors
  useEffect(() => {
    if (fundingError) {
      alert(`Fonlama hatası: ${fundingError}`);
    }
  }, [fundingError]);

  const isLoading = isLoadingProjects;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Projeler yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-indigo-100 rounded-full px-4 py-2 mb-6">
            <span className="text-indigo-600 text-sm font-medium">📚 Akademik Projeler</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Araştırma <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">Projeleri</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Sui blockchain üzerinde yayınlanan akademik araştırmaları keşfedin
          </p>
        </div>

        {/* Search and Filter */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="🔍 Proje ara (başlık, yazar, anahtar kelime)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-3 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 bg-white/80"
              />
            </div>
            <div className="lg:w-48">
              <select
                value={filterPublished}
                onChange={(e) => setFilterPublished(e.target.value as 'all' | 'published' | 'unpublished')}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-3 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 bg-white/80"
              >
                <option value="all"> Tüm Projeler</option>
                <option value="published"> Yayınlanan</option>
                <option value="unpublished"> Taslak</option>
              </select>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600 bg-gray-50 px-4 py-3 rounded-xl">
              <span className="font-medium">{filteredProjects.length}</span>
              <span>proje bulundu</span>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-gray-600 text-lg">
              {searchTerm || filterPublished !== 'all' 
                ? 'Arama kriterlerinize uygun proje bulunamadı.' 
                : 'Henüz proje bulunmuyor.'}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              İlk projenizi oluşturmak için "Proje Oluştur" butonunu kullanın.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div key={project.id} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden border border-gray-100">
                {/* Card Header */}
                <div className="relative">
                  {/* Project Image */}
                  {project.imageUrl ? (
                    <div className="relative h-48 overflow-hidden rounded-t-2xl">
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMDAgMTUwTDE3MCAyMDBMMTQwIDE1MEwxMTAgMjAwVjI1MEgyNDBWMjAwWiIgZmlsbD0iIzlDQTNBRiIvPgo8Y2lyY2xlIGN4PSIxNDAiIGN5PSIxMjAiIHI9IjIwIiBmaWxsPSIjOUNBM0FGIi8+Cjx0ZXh0IHg9IjIwMCIgeT0iMjgwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNkI3Mjg2IiBmb250LXNpemU9IjE0IiBmb250LWZhbWlseT0iSW50ZXIsIHNhbnMtc2VyaWYiPkdvcnNlbCBZdWtsZW5lbWVkaQ==';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      
                      {/* Status Badge */}
                      <div className="absolute top-4 left-4">
                        <span className={`px-3 py-1 text-xs rounded-full font-medium backdrop-blur-sm ${
                          project.isPublished 
                            ? 'bg-green-500/90 text-white' 
                            : 'bg-amber-500/90 text-white'
                        }`}>
                          {project.isPublished ? '✅ Yayınlı' : '⏳ Taslak'}
                        </span>
                      </div>

                      {/* Partnership Info */}
                      <div className="absolute top-4 right-4">
                        <div className="flex items-center space-x-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs">
                          <svg className="w-3 h-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          <span className="text-gray-700 font-medium">{project.fundingCount || 0}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-32 bg-gradient-to-br from-indigo-50 to-blue-50 border-b border-gray-100 flex items-center justify-center rounded-t-2xl">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-2">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        
                        <div className="flex items-center justify-center space-x-4">
                          <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                            project.isPublished 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {project.isPublished ? '✅ Yayınlı' : '⏳ Taslak'}
                          </span>
                          
                          <div className="flex items-center space-x-1 text-xs text-gray-500">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <span>{project.fundingCount || 0} Ortak</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Title Section */}
                  <div className="p-6 pb-4">
                    <h2 className="text-lg font-bold text-gray-900 line-clamp-2 mb-2 leading-tight">
                      {project.title}
                    </h2>
                  
                    <div className="text-sm text-gray-600">
                      <p className="font-medium">👥 {project.authors.join(', ')}</p>
                      <p className="text-xs mt-1">📅 {new Date(project.creationDate).toLocaleDateString('tr-TR')}</p>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  <p className="text-gray-700 text-sm line-clamp-3 mb-4 leading-relaxed">
                    {project.abstract}
                  </p>

                  {/* Keywords */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {project.keywords.slice(0, 3).map((keyword: string, index: number) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-lg font-medium"
                      >
                        #{keyword}
                      </span>
                    ))}
                    {project.keywords.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg">
                        +{project.keywords.length - 3}
                      </span>
                    )}
                  </div>

                  {/* CID Info */}
                  {/* Funding Progress */}
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-600 font-medium">Fonlama Durumu</span>
                      <span className="text-xs text-gray-800 font-semibold">
                        {((project.totalFunding || 0) / (project.fundingGoal || 1) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div 
                        className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(((project.totalFunding || 0) / (project.fundingGoal || 1) * 100), 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>{project.totalFunding || 0} SUI</span>
                      <span>Hedef: {project.fundingGoal || 0} SUI</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-6 pb-6">
                  <div className="grid grid-cols-3 gap-2">
                    <button className="flex items-center justify-center space-x-1 bg-purple-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <span>Ortak Ol</span>
                    </button>
                    
                    {project.objectId && (
                      <button 
                        onClick={() => handleFundProject(project.objectId!)}
                        className="flex items-center justify-center space-x-1 bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                        <span>Fonla</span>
                      </button>
                    )}

                    <button className="flex items-center justify-center space-x-1 bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>Detay</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Funding Modal */}
        {selectedProjectForFunding && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Projeyi Fonla</h3>
              
              {!currentAccount ? (
                <div className="text-center">
                  <p className="text-gray-600 mb-4">Fonlama için cüzdanınızı bağlamanız gerekiyor.</p>
                  <p className="text-sm text-blue-600">
                    Sağ üst köşedeki "Cüzdan Bağla" butonunu kullanın.
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-gray-600 mb-4">
                    Cüzdan: {currentAccount.address?.slice(0, 6)}...{currentAccount.address?.slice(-4)}
                  </p>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fonlama Miktarı (SUI)
                    </label>
                    <input
                      type="number"
                      value={fundingAmount}
                      onChange={(e) => setFundingAmount(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="1.0"
                      min="0.01"
                      step="0.01"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Alacağınız token: {fundingAmount * 100} $ARF
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={executeFunding}
                      disabled={isFunding || fundingAmount <= 0}
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isFunding ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Fonlanıyor...</span>
                        </div>
                      ) : (
                        'Fonla'
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedProjectForFunding(null);
                        resetFundingState();
                      }}
                      className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      İptal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="mt-12 bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">📊 Platform İstatistikleri</h3>
            <p className="text-gray-600">Suiholar platformundaki akademik araştırma verileri</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center group hover:transform hover:scale-105 transition-all duration-200">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-3xl font-bold text-blue-600 mb-2">{projects.length}</p>
              <p className="text-sm text-gray-600 font-medium">Toplam Proje</p>
              <p className="text-xs text-gray-500 mt-1">Platformda kayıtlı</p>
            </div>
            <div className="text-center group hover:transform hover:scale-105 transition-all duration-200">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-3xl font-bold text-green-600 mb-2">
                {projects.filter(p => p.isPublished).length}
              </p>
              <p className="text-sm text-gray-600 font-medium">Yayınlanan Proje</p>
              <p className="text-xs text-gray-500 mt-1">Doğrulanmış araştırmalar</p>
            </div>
            <div className="text-center group hover:transform hover:scale-105 transition-all duration-200">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <p className="text-3xl font-bold text-purple-600 mb-2">
                {projects.reduce((sum, p) => sum + (p.fundingCount || 0), 0)}
              </p>
              <p className="text-sm text-gray-600 font-medium">Toplam Ortaklık</p>
              <p className="text-xs text-gray-500 mt-1">Akademik işbirliği</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectsPage;