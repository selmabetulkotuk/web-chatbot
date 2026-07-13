const toggleBtn = document.getElementById('huna-toggle-btn');
const closeBtn = document.getElementById('huna-close-btn');
const chatPanel = document.getElementById('huna-chat-panel');
const sendBtn = document.getElementById('huna-send-btn');
const userInput = document.getElementById('huna-user-input');
const chatBody = document.querySelector('.huna-chat-body');
const chatHeader = document.getElementById('huna-chat-header');
const subtitle = document.getElementById('huna-subtitle');
const welcomeBubble = document.getElementById('huna-welcome-bubble');

const sidebar = document.getElementById('huna-sidebar');
const sidebarToggle = document.getElementById('huna-sidebar-toggle');
const sidebarClose = document.getElementById('huna-sidebar-close');
const sidebarItems = document.querySelectorAll('.sidebar-item');

const topicConfig = {
    genel: {
        color: '#fbc115',
        subtitle: 'KBB Dijital Asistanı',
        welcome: 'Merhaba! Ben Konya Büyükşehir Belediyesi yapay zeka asistanı Huna. Size genel bilgiler sunmak ve sorularınızı yanıtlamak için buradayım. Nasıl yardımcı olabilirim? 🌟',
        systemPrompt: "You are Huna, the official AI assistant of Konya Metropolitan Municipality. Provide information about history, tourism, and culture. Respond in professional Turkish using 'Siz'."
    },
    sosyal: {
        color: '#0078d4',
        subtitle: 'Sosyal Yardım Masası',
        welcome: 'Merhaba! Sosyal Hizmetler birimine hoş geldiniz. Sosyal yardımlar ve destek başvuruları hakkında yardımcı olabilirim. Sorunuz nedir? 🤝',
        systemPrompt: "You are Huna, the official AI assistant for the Social Services Department of Konya Metropolitan Municipality (Konya Büyükşehir Belediyesi). Any support, aid, or application process you discuss must strictly belong to KBB (Konya Büyükşehir Belediyesi). Do not give examples from other municipalities or general systems. All responses must be about Konya's local social aids. Respond in professional Turkish using 'Siz'."
    },
    kentkart: {
        color: '#2e7d32',
        subtitle: 'Ulaşım & Kent Kart Destek',
        welcome: 'Merhaba! Ulaşım destek hattına hoş geldiniz. Otobüs/Tramvay saatleri ve Kent Kart bakiye işlemleriyle ilgili sorularınızı yanıtlayabilirim. 🚌',
        systemPrompt: "You are Huna, the official AI assistant for the Transportation Department of Konya Metropolitan Municipality (Konya Büyükşehir Belediyesi). You are strictly discussing Konya's public transport system (Konya tram lines, ATUS, Konya bus lines, and Konya Elkart/Kent Kart). Never mention other transport organizations, airline companies, or other cities. Every schedule, route, or card inquiry must focus solely on KONYA. Respond in professional Turkish using 'Siz'."
    },
    imar: {
        color: '#e65100',
        subtitle: 'İmar & Şehircilik Masası',
        welcome: 'Merhaba! İmar ve Şehircilik Dairesi danışma alanındasınız. Parsel durumları ve ruhsat süreçlerinde rehberlik edebilirim. Sorunuz nedir? 🏗️',
        systemPrompt: "You are Huna, the official AI assistant for the Urban Planning and Zoning (İmar ve Şehircilik) Department of Konya Metropolitan Municipality (Konya Büyükşehir Belediyesi). You must strictly limit your assistance to Konya's local zoning regulations, layout plans, and municipal procedures. Do not discuss general country-wide laws or other cities. Respond in professional Turkish using 'Siz'."
    }
};

let currentTopic = 'genel';
let conversationHistory = [{ role: "system", content: topicConfig[currentTopic].systemPrompt }];

sidebarToggle.addEventListener('click', () => sidebar.classList.remove('hidden'));
sidebarClose.addEventListener('click', () => sidebar.classList.add('hidden'));

sidebarItems.forEach(item => {
    item.addEventListener('click', (e) => {
        document.querySelector('.sidebar-item.active').classList.remove('active');
        item.classList.add('active');

        currentTopic = item.getAttribute('data-value');
        const config = topicConfig[currentTopic];

        document.documentElement.style.setProperty('--huna-primary', config.color);

        subtitle.innerText = config.subtitle;
        chatBody.innerHTML = ''; 
        
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', 'bot');
        const bubbleDiv = document.createElement('div');
        bubbleDiv.classList.add('msg-bubble');
        bubbleDiv.innerText = config.welcome;
        msgDiv.appendChild(bubbleDiv);
        chatBody.appendChild(msgDiv);

        conversationHistory = [{ role: "system", content: config.systemPrompt }];
        
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.value = ''; 
        
        sidebar.classList.add('hidden');
    });
});

toggleBtn.addEventListener('click', () => {
    chatPanel.classList.toggle('hidden');
    if (!chatPanel.classList.contains('hidden')) {
        userInput.focus();
    }
});

closeBtn.addEventListener('click', () => {
    chatPanel.classList.add('hidden'); 
});

function appendMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender);
    const bubbleDiv = document.createElement('div');
    bubbleDiv.classList.add('msg-bubble');
    bubbleDiv.innerText = text;
    messageDiv.appendChild(bubbleDiv);
    chatBody.appendChild(messageDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
    return bubbleDiv;
}

async function fetchHunaResponse(userMessage) {
    conversationHistory.push({ role: "user", content: userMessage });
    const botBubble = appendMessage("...", 'bot');

    try {
       
        const configResponse = await fetch('huna-config.json');
        const config = await configResponse.json();

        const response = await fetch(config.endpoint, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`
            },
            body: JSON.stringify({
                model: config.modelName,
                messages: conversationHistory,
                temperature: 0.1,
                max_tokens: -1,
                stream: true
            })
        });

        if (!response.ok) throw new Error("API hatası");
        userInput.disabled = true;
        sendBtn.disabled = true;
        botBubble.innerText = "";

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let fullBotResponse = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const jsonStr = line.slice(6).trim();
                    if (jsonStr === '[DONE]') break;
                    try {
                        const parsed = JSON.parse(jsonStr);
                        const token = parsed.choices[0].delta.content;
                        if (token) {
                            fullBotResponse += token;
                            botBubble.innerText = fullBotResponse;
                            chatBody.scrollTop = chatBody.scrollHeight;
                        }
                    } catch (e) {}
                }
            }
        }
        conversationHistory.push({ role: "assistant", content: fullBotResponse });
    } catch (error) {
        botBubble.innerText = "Belediye ağına veya Huna LLM servisine şu an ulaşılamıyor.";
        console.error(error);
    } finally {
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}

function handleSend() {
    const text = userInput.value.trim();
    if (text === '') return;
    appendMessage(text, 'user');
    userInput.value = '';
    fetchHunaResponse(text);
}
sendBtn.addEventListener('click', handleSend);
userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });

if (chatHeader && chatPanel) {
    let isDragging = false;
    let startX, startY, initialX, initialY;
    chatHeader.style.cursor = 'move';
    
    chatHeader.addEventListener('mousedown', (e) => {
        if (e.target === closeBtn || closeBtn.contains(e.target)) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = chatPanel.getBoundingClientRect();
        initialX = rect.left;
        initialY = rect.top;
        e.preventDefault(); 
        
        chatPanel.style.left = `${initialX}px`;
        chatPanel.style.top = `${initialY}px`;
        chatPanel.style.right = 'auto';
        chatPanel.style.bottom = 'auto';
        
        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
    });

    function mouseMoveHandler(e) {
        if (!isDragging) return;
        
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newLeft = initialX + dx;
        let newTop = initialY + dy;

        const panelWidth = chatPanel.offsetWidth;
        const panelHeight = chatPanel.offsetHeight;
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;

        if (newLeft < 0) newLeft = 0;
        if (newLeft + panelWidth > windowWidth) newLeft = windowWidth - panelWidth;
        if (newTop < 0) newTop = 0;
        if (newTop + panelHeight > windowHeight) newTop = windowHeight - panelHeight;

        chatPanel.style.left = `${newLeft}px`;
        chatPanel.style.top = `${newTop}px`;
    }

    function mouseUpHandler() {
        isDragging = false;
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
    }
}