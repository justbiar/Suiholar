import React, { useState, useEffect } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';

interface AcademicProfileData {
  fullName: string;
  title: string;
  institution: string;
  department: string;
  researchInterests: string[];
  orcidId?: string;
  googleScholarId?: string;
  publicationCount: number;
  hIndex: number;
}

const AcademicProfile: React.FC = () => {
  const currentAccount = useCurrentAccount();
  const [profileData, setProfileData] = useState<AcademicProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<AcademicProfileData>({
    fullName: '',
    title: 'Dr.',
    institution: '',
    department: '',
    researchInterests: [''],
    orcidId: '',
    googleScholarId: '',
    publicationCount: 0,
    hIndex: 0,
  });

  // Load profile from localStorage
  useEffect(() => {
    if (currentAccount?.address) {
      const savedProfile = localStorage.getItem(`academicProfile_${currentAccount.address}`);
      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        setProfileData(profile);
        setFormData(profile);
      }
    }
  }, [currentAccount?.address]);

  const handleSaveProfile = () => {
    if (!currentAccount?.address) return;
    
    const cleanInterests = formData.researchInterests.filter(interest => interest.trim() !== '');
    const updatedProfile = { ...formData, researchInterests: cleanInterests };
    
    localStorage.setItem(`academicProfile_${currentAccount.address}`, JSON.stringify(updatedProfile));
    setProfileData(updatedProfile);
    setIsEditing(false);
  };

  const addResearchInterest = () => {
    setFormData(prev => ({
      ...prev,
      researchInterests: [...prev.researchInterests, '']
    }));
  };

  const updateResearchInterest = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      researchInterests: prev.researchInterests.map((interest, i) => i === index ? value : interest)
    }));
  };

  const removeResearchInterest = (index: number) => {
    setFormData(prev => ({
      ...prev,
      researchInterests: prev.researchInterests.filter((_, i) => i !== index)
    }));
  };

  if (!currentAccount) {
    return (
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-6 shadow-sm">
        <div className="text-center">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Akademisyen Profili</h3>
          <p className="text-gray-600 text-sm">Profil bilgilerinizi görüntülemek için cüzdanınızı bağlayın</p>
        </div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Akademisyen Profili Düzenle</h3>
          <div className="flex space-x-2">
            <button
              onClick={handleSaveProfile}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
            >
              Kaydet
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-600 transition-colors"
            >
              İptal
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Dr. Ahmet Yılmaz"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ünvan</label>
              <select
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Dr.">Dr.</option>
                <option value="Prof. Dr.">Prof. Dr.</option>
                <option value="Doç. Dr.">Doç. Dr.</option>
                <option value="Arş. Gör.">Arş. Gör.</option>
                <option value="Öğr. Gör.">Öğr. Gör.</option>
                <option value="Uzman">Uzman</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kurum</label>
              <input
                type="text"
                value={formData.institution}
                onChange={(e) => setFormData(prev => ({ ...prev, institution: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="İstanbul Teknik Üniversitesi"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bölüm</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Bilgisayar Mühendisliği"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Araştırma Alanları</label>
            {formData.researchInterests.map((interest, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={interest}
                  onChange={(e) => updateResearchInterest(index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Örn: Blockchain, AI, Machine Learning"
                />
                {formData.researchInterests.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeResearchInterest(index)}
                    className="px-3 py-2 text-red-600 hover:text-red-800"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addResearchInterest}
              className="text-indigo-600 hover:text-indigo-800 text-sm mt-1"
            >
              + Araştırma Alanı Ekle
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ORCID ID</label>
              <input
                type="text"
                value={formData.orcidId}
                onChange={(e) => setFormData(prev => ({ ...prev, orcidId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="0000-0000-0000-0000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Google Scholar ID</label>
              <input
                type="text"
                value={formData.googleScholarId}
                onChange={(e) => setFormData(prev => ({ ...prev, googleScholarId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Scholar ID"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Yayın Sayısı</label>
              <input
                type="number"
                value={formData.publicationCount}
                onChange={(e) => setFormData(prev => ({ ...prev, publicationCount: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">H-Index</label>
              <input
                type="number"
                value={formData.hIndex}
                onChange={(e) => setFormData(prev => ({ ...prev, hIndex: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-6 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold">
              {profileData?.fullName ? profileData.fullName.split(' ').map(n => n[0]).join('').toUpperCase() : '👩‍🔬'}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {profileData?.fullName || 'Akademisyen Profili'}
            </h3>
            <p className="text-sm text-gray-600">
              {profileData?.title} {profileData?.institution && `• ${profileData.institution}`}
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          {profileData ? 'Düzenle' : 'Profil Oluştur'}
        </button>
      </div>

      {profileData && (
        <div className="space-y-3">
          {profileData.department && (
            <div className="text-sm">
              <span className="font-medium text-gray-700">Bölüm:</span>
              <span className="text-gray-600 ml-2">{profileData.department}</span>
            </div>
          )}
          
          {profileData.researchInterests.length > 0 && (
            <div>
              <span className="text-sm font-medium text-gray-700 block mb-1">Araştırma Alanları:</span>
              <div className="flex flex-wrap gap-1">
                {profileData.researchInterests.map((interest, index) => (
                  <span
                    key={index}
                    className="inline-block bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center pt-3 border-t border-indigo-200">
            <div className="flex space-x-4 text-xs text-gray-600">
              <span>📄 {profileData.publicationCount} yayın</span>
              <span>📊 H-Index: {profileData.hIndex}</span>
            </div>
          </div>

          {(profileData.orcidId || profileData.googleScholarId) && (
            <div className="flex space-x-3 pt-2">
              {profileData.orcidId && (
                <a
                  href={`https://orcid.org/${profileData.orcidId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-green-600 hover:text-green-800 underline"
                >
                  ORCID
                </a>
              )}
              {profileData.googleScholarId && (
                <a
                  href={`https://scholar.google.com/citations?user=${profileData.googleScholarId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  Google Scholar
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {!profileData && (
        <div className="text-center py-4">
          <p className="text-gray-600 text-sm mb-3">
            Akademik kimliğinizi tanıtın ve araştırma kredibilitenizi artırın
          </p>
          <div className="text-xs text-gray-500">
            📚 Yayınlarınız • 🎓 Kurumunuz • 🔬 Araştırma alanlarınız
          </div>
        </div>
      )}
    </div>
  );
};

export default AcademicProfile;