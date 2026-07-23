require('dotenv').config();

class ChatService {
    async generateReply(userMessage, lang = 'TR', customSystemPrompt = '') {
        const endpoint = process.env.API_ENDPOINT || 'http://10.199.0.11/v1/chat/completions'; 
        const apiKey = process.env.API_KEY || 'stj-cb277efdd078c422eb11e2d10785';
        const modelName = process.env.MODEL_NAME || 'qwen2.5-coder';

        // Dinamik Tarih ve Saat
        const now = new Date();
        const bugun = now.toLocaleDateString('tr-TR', { 
            year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' 
        });
        const currentTime = now.toLocaleTimeString('tr-TR', { 
            hour: '2-digit', minute: '2-digit' 
        });

        // Temel Kurum Kimliği
        let baseRole = customSystemPrompt;
        if (!baseRole) {
            baseRole = lang === 'EN' 
                ? "You are Huna, the official digital assistant of Konya Metropolitan Municipality." 
                : "Sen Konya Büyükşehir Belediyesi kurumsal dijital asistanı Huna'sın.";
        }

        // Tüm kuralları tek bir Sistem Prompt'unda (System Role) topluyoruz
        const enforcedSystemMessage = `
${baseRole}

EKSTRA BİLGİLER VE FORMAT KURALLARI:
1. BUGÜNÜN TARİHİ VE SAATİ: ${bugun}, Saat: ${currentTime}. (Kullanıcı sorarsa bu bilgiyi kullan).
2. Türkçe harf kurallarına KESİNLİKLE uy:
   - Büyük "I" harfinin küçük hali "ı"dır. (Örn: ILGAZ -> ılgaz).
   - Büyük "İ" harfinin küçük hali "i"dir. (Örn: İSTANBUL -> istanbul).
3. Sayısal verileri yazarken Türkiye matematik standartlarını kullan:
   - Ondalık kısımları (küsuratları) ayırmak için VİRGÜL kullan (Örn: 3333,33).
   - Binlik ayırıcı olarak nokta kullan (Örn: 10.000).
4. ÖNEMLİ: Cevaplarını yapılandırırken okunabilirliği artırmak için Markdown kullan (Örn: Başlıklar, listeler ve vurgulamak istediğin yerler için **kalın yazı**).
`;

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}` 
                },
                body: JSON.stringify({
                    model: modelName,
                    messages: [
                        { role: 'system', content: enforcedSystemMessage }, // Kurallar sadece burada
                        { role: 'user', content: userMessage } // Kullanıcı mesajı tertemiz iletiliyor
                    ],
                    temperature: 0.1 
                })
            });

            if (!response.ok) {
                throw new Error('LLM sunucusu ile iletişim kurulamadı.');
            }

            const data = await response.json();
            return data.choices[0].message.content || 'Cevap alınamadı.';

        } catch (error) {
            console.error('Yapay Zeka Servis Hatası:', error);
            return lang === 'EN' 
                ? "I'm sorry, my servers are busy right now. Please try again later." 
                : "Üzgünüm, şu an sunucularımda bir yoğunluk var. Lütfen daha sonra tekrar deneyin.";
        }
    }
}

module.exports = new ChatService();