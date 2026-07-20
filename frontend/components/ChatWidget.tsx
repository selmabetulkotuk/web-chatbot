'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [lang, setLang] = useState<'TR' | 'EN'>('TR');
  const [input, setInput] = useState('');
  
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [isSssOpen, setIsSssOpen] = useState(false);
  const [config, setConfig] = useState({ 
    color: '#151d32', 
    subtitle: 'Sosyal Hizmetler',
    welcomeMessage: 'Merhaba! Size nasıl yardımcı olabilirim? 🌟'
  });
  
  const constraintsRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('hunaDatabaseSim');
    if (saved) setConfig(JSON.parse(saved));
  }, []);

  const t = {
    TR: { 
      placeholder: "Mesajınızı yazın...", 
      sss: "SIKÇA SORULAN SORULAR", 
      err: "Huna LLM servisine şu an ulaşılamıyor.",
      welcome: config.welcomeMessage,
      faqList: ['Erzak yardımı nasıl alırım?', 'Sosyal kart başvurusu nasıl yapılır?']
    },
    EN: { 
      placeholder: "Type your message...", 
      sss: "FREQUENTLY ASKED QUESTIONS", 
      err: "Huna LLM service is unreachable.",
      welcome: "Hello! I am Huna, your digital assistant. How can I help you today? 🌟",
      faqList: ['How can I get food assistance?', 'How to apply for a social card?']
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');

    try {
      const res = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, lang: lang }) // <-- lang parametresi eklendi
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: t[lang].err }]);
    }
  };

  return (
    <div ref={constraintsRef} className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
      
      {isOpen && (
        <motion.div 
          drag 
          dragMomentum={false} 
          dragConstraints={constraintsRef} 
          className="absolute bottom-24 right-6 w-[350px] h-[520px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto cursor-grab active:cursor-grabbing border border-gray-200"
        >
          {/* Header */}
          <div className="p-4 flex items-center justify-between text-white" style={{ backgroundColor: config.color }}>
            <div>
              <h3 className="font-bold text-sm tracking-wide">Huna AI</h3>
              <p className="text-[10px] opacity-80">{config.subtitle}</p>
            </div>
            <div className="flex items-center gap-3">
              {/* TR / EN Sekmesi */}
              <div className="flex bg-black/30 rounded-md p-0.5 text-[10px] font-bold">
                <button 
                  onClick={() => setLang('TR')} 
                  className={`px-2 py-1 rounded transition-colors ${lang === 'TR' ? 'bg-white text-black' : 'text-white hover:bg-white/20'}`}
                >
                  TR
                </button>
                <button 
                  onClick={() => setLang('EN')} 
                  className={`px-2 py-1 rounded transition-colors ${lang === 'EN' ? 'bg-white text-black' : 'text-white hover:bg-white/20'}`}
                >
                  EN
                </button>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-lg opacity-80 hover:opacity-100 transition-opacity">✕</button>
            </div>
          </div>

          {/* Chat Body */}
          <div className="flex-1 p-4 bg-[#f8f9fa] overflow-y-auto space-y-3">
            
            {/* Dinamik Karşılama Mesajı */}
            <div className="flex justify-start">
              <div className="p-3 rounded-2xl text-xs max-w-[85%] shadow-sm bg-white border border-gray-100 text-gray-700 rounded-bl-none">
                {t[lang].welcome}
              </div>
            </div>

            {/* Kullanıcı ve Asistan Mesajları */}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-2xl text-xs max-w-[85%] shadow-sm ${msg.role === 'user' ? 'text-white rounded-br-none' : 'bg-white border border-gray-100 text-gray-700 rounded-bl-none'}`} style={msg.role === 'user' ? { backgroundColor: config.color } : {}}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          {/* SSS Sekmesi */}
          <div className="bg-white border-t border-gray-100">
            <button 
              onClick={() => setIsSssOpen(!isSssOpen)} 
              className="w-full p-3 text-[10px] font-bold text-gray-400 uppercase flex justify-between items-center px-4 hover:bg-gray-50 transition-colors"
            >
              {t[lang].sss} {isSssOpen ? '▲' : '▼'}
            </button>
            {isSssOpen && (
              <div className="p-2 border-t border-gray-100 text-xs bg-[#f8f9fa]">
                {t[lang].faqList.map(q => (
                  <button key={q} onClick={() => setInput(q)} className="block w-full text-left p-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-lg transition-all mb-1">
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center">
            <input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 p-2.5 border border-gray-200 rounded-xl text-xs outline-none focus:border-gray-400 transition-colors bg-[#f8f9fa]" 
              placeholder={t[lang].placeholder} 
            />
            <button onClick={handleSend} className="w-10 h-10 rounded-xl text-white flex items-center justify-center transition-transform hover:scale-105 shadow-sm" style={{ backgroundColor: config.color }}>
              <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path></svg>
            </button>
          </div>
        </motion.div>
      )}

      {/* Fab Butonu (Kulaklıklı Destek İkonlu) */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="absolute bottom-6 right-6 w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-white pointer-events-auto"
        style={{ backgroundColor: config.color }}
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        ) : (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 14a8 8 0 0116 0" />
            <rect x="2" y="12" width="3" height="5" rx="1.5" fill="currentColor" />
            <rect x="19" y="12" width="3" height="5" rx="1.5" fill="currentColor" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.5 8.5 0 018.5 8.5v.5z" />
            <circle cx="9" cy="12" r="1" fill="currentColor" />
            <circle cx="12" cy="12" r="1" fill="currentColor" />
            <circle cx="15" cy="12" r="1" fill="currentColor" />
          </svg>
        )}
      </motion.button>
    </div>
  );
}