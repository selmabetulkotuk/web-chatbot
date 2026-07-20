require('dotenv').config();

class ChatService {
    async generateReply(userMessage, lang = 'TR') {
        const endpoint = 'http://10.199.0.11/v1/chat/completions'; 
        const apiKey = 'stj-cb277efdd078c422eb11e2d10785';
        const modelName = 'qwen2.5-coder';

        let systemPrompt = "";
        if (lang === 'EN') {
            systemPrompt = "CRITICAL INSTRUCTION: You must reply ONLY in English. Do not use Turkish under any circumstances, even if the user asks in Turkish. You are Huna, the official digital assistant of Konya Metropolitan Municipality.";
        } else {
            systemPrompt = "KRİTİK TALİMAT: Kesinlikle yalnızca Türkçe yanıt ver. Sen Konya Büyükşehir Belediyesi kurumsal dijital asistanı Huna'sın.";
        }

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
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userMessage }
                    ],
                    temperature: 0.3 
                })
            });

            if (!response.ok) {
                console.error(`LLM Sunucu Hatası: ${response.status} ${response.statusText}`);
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