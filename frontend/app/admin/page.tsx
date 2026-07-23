'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminPanel() {
  const [config, setConfig] = useState({
    color: '#151d32',
    subtitle: 'Genel Asistan',
    welcomeMessage: 'Merhaba! Ben Konya Büyükşehir Belediyesi dijital asistanı Huna. Size nasıl yardımcı olabilirim? 🌟',
    systemPrompt: 'Sen Konya Büyükşehir Belediyesi\'nin resmi akıllı kurumsal genel asistanı Huna\'sın. Görevin, belediyeyi ziyaret eden tüm vatandaşlara kurumun hizmetleri, projeleri ve işlemleri hakkında doğru bilgiler sunmaktır. KESİN KURAL: Asla hayali bilgi uydurma. Emin olmadığın konularda 444 55 42 Açık Kapı hattına veya resmi web sitesine yönlendir.'
  });

  const [saveStatus, setSaveStatus] = useState<string>('');

  useEffect(() => {
    const saved = localStorage.getItem('hunaDatabaseSim');
    if (saved) {
      const parsedData = JSON.parse(saved);
      setConfig(prev => ({ ...prev, ...parsedData }));
    }
  }, []);

  const handleChange = (key: string, value: string) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    localStorage.setItem('hunaDatabaseSim', JSON.stringify(config));
    setSaveStatus('Ayarlar Başarıyla Uygulandı!');
    setTimeout(() => setSaveStatus(''), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans text-gray-900">
      <div className="max-w-3xl mx-auto space-y-8">
        
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800">Kurumsal Widget Ayarları</h1>
          <Link href="/" className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-sm font-medium transition-colors">
            Ana Sayfaya Dön
          </Link>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 space-y-6">
          
          <div>
            <label className="block font-bold text-gray-700 mb-2">Widget Ana Rengi:</label>
            <input 
              type="color" 
              value={config.color} 
              onChange={(e) => handleChange('color', e.target.value)}
              className="w-20 h-10 cursor-pointer"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-2">Belediye Birimi (Alt Başlık):</label>
            <select 
              value={config.subtitle} 
              onChange={(e) => handleChange('subtitle', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option>Genel Asistan</option>
              <option>İmar ve Şehircilik</option>
              <option>Sosyal Hizmetler</option>
              <option>Ulaşım ve Kent Kart</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-2">İlk Karşılama Mesajı:</label>
            <textarea 
              value={config.welcomeMessage} 
              onChange={(e) => handleChange('welcomeMessage', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500" 
              rows={3}
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-2">Yapay Zeka Kimliği (System Prompt):</label>
            <textarea 
              value={config.systemPrompt} 
              onChange={(e) => handleChange('systemPrompt', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500" 
              rows={5}
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-2">Canlı Yapılandırma Kodu:</label>
            <pre className="bg-[#2d3436] text-[#a9dc76] p-4 rounded-md text-sm overflow-x-auto font-mono">
              {`window.HunaWidgetConfig = ${JSON.stringify(config, null, 4)};`}
            </pre>
          </div>

          <button 
            onClick={handleSave}
            className="w-full bg-[#0288d1] hover:bg-[#0277bd] text-white font-bold py-4 rounded-md transition-colors"
          >
            Ayarları Kaydet ve Yayınla
          </button>

          {saveStatus && (
            <div className="p-4 bg-[#e8f5e9] text-[#2e7d32] text-center font-bold rounded-md border border-[#c8e6c9]">
              {saveStatus}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}