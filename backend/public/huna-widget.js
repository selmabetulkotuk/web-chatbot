(function () {
    let adminConfig = window.HunaWidgetConfig || {};
    const savedAdminData = localStorage.getItem('hunaDatabaseSim');
    if (savedAdminData) {
        try {
            const parsedData = JSON.parse(savedAdminData);
            adminConfig = { ...adminConfig, ...parsedData };
        } catch (e) {
            console.error("Admin ayarları okunamadı.");
        }
    }

    const widgetSettings = {
        primaryColor: adminConfig.color || '#fbc115',
        subtitleText: adminConfig.subtitle || 'KBB Dijital Asistanı',
        welcomeMessage: adminConfig.welcomeMessage || 'Merhaba! Size nasıl yardımcı olabilirim? 🌟',
        systemPrompt: adminConfig.systemPrompt || "You are Huna, the official AI assistant of Konya Büyükşehir Belediyesi. Always respond in Turkish."
    };

    let conversationHistory = [];
    const CHAT_STORAGE_KEY = 'huna_chat_session';

    const hostElement = document.createElement('div');
<<<<<<< HEAD:backend/public/huna-widget.js
hostElement.id = 'huna-widget-host';

hostElement.style.position = 'absolute';
hostElement.style.zIndex = '2147483647'; 

document.body.appendChild(hostElement);
=======
    hostElement.id = 'huna-widget-host';
    document.body.appendChild(hostElement);

>>>>>>> dd4700a60f83f928e1b98fb416787fbfdb25cd44:src/huna-widget.js
    const shadow = hostElement.attachShadow({ mode: 'open' });

    const template = document.createElement('template');
    template.innerHTML = `
        <style>
            /* Markdown İçerik Stilleri - (Style etiketinin içine alındı) */
            .msg-bubble p { margin: 0 0 8px 0; line-height: 1.5; }
            .msg-bubble p:last-child { margin: 0; }
            .msg-bubble ul, .msg-bubble ol { margin: 8px 0; padding-left: 20px; }
            .msg-bubble li { margin-bottom: 4px; }
            .msg-bubble strong { font-weight: 700; color: #111; }
            .msg-bubble code { 
                background: rgba(0,0,0,0.08); 
                padding: 2px 6px; 
                border-radius: 4px; 
                font-family: 'Courier New', Courier, monospace; 
                font-size: 13px;
            }
            .msg-bubble pre { 
                background: #2d2d2d; 
                color: #f8f8f2; 
                padding: 12px; 
                border-radius: 8px; 
                overflow-x: auto; 
                font-size: 13px;
                margin: 8px 0;
            }
            .msg-bubble pre code { background: transparent; color: inherit; padding: 0; }

            :host {
                --huna-primary: ${widgetSettings.primaryColor};
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }
            .huna-widget-container {
                position: fixed;
                bottom: 30px;
                right: 30px;
                z-index: 999999;
                pointer-events: none;
            }
            .huna-fab {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: var(--huna-primary);
                color: white;
                border: none;
                font-size: 24px;
                cursor: pointer;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
                transition: transform 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                pointer-events: auto;
            }
            .huna-panel {
                position: fixed;
                bottom: 110px;
                right: 30px;
                pointer-events: auto;
                width: 380px;
                height: 550px;
                background-color: #ffffff;
                border-radius: 16px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.15);
                display: flex;
                flex-direction: column;
                overflow: hidden;
                transition: opacity 0.3s ease, transform 0.3s ease;
                text-align: left; /* Dış sitenin ortalamasını engeller */
            }
            .huna-panel.hidden {
                opacity: 0;
                transform: scale(0.95);
                pointer-events: none;
            }
            #huna-chat-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                background-color: var(--huna-primary);
                color: white;
                padding: 15px 20px;
                cursor: move;
            }
            .header-profile { display: flex; align-items: center; gap: 12px; }
            .huna-avatar {
                width: 40px; height: 40px;
                background-color: rgba(255, 255, 255, 0.2);
                border-radius: 50%; display: flex;
                align-items: center; justify-content: center;
                font-weight: bold; font-size: 18px; border: 2px solid white;
            }
            .header-info h3 { margin: 0; font-size: 16px; font-weight: 600; }
            .header-info p { margin: 2px 0 0 0; font-size: 12px; opacity: 0.9; }
            .huna-header-actions { display: flex; align-items: center; gap: 15px; }
            .huna-lang-toggle {
                display: flex; gap: 2px;
                background: rgba(255, 255, 255, 0.2);
                padding: 3px; border-radius: 12px;
                font-size: 11px; cursor: pointer; font-weight: bold;
            }
            .huna-lang-toggle span {
                padding: 3px 6px; border-radius: 10px;
                transition: all 0.3s ease; color: rgba(255, 255, 255, 0.8);
            }
            .huna-lang-toggle span.active { background: white; color: var(--huna-primary); }
            #huna-close-btn {
                background: transparent; border: none; color: white;
                font-size: 22px; cursor: pointer; line-height: 1;
            }
            .huna-chat-body {
                flex: 1; padding: 20px; background-color: #f8f9fa;
                overflow-y: auto; display: flex; flex-direction: column; gap: 15px;
            }
            .message { display: flex; width: 100%; }
            .message.bot { justify-content: flex-start; }
            .message.user { justify-content: flex-end; }
            .msg-bubble {
                max-width: 80%; padding: 12px 16px; border-radius: 14px;
                font-size: 14px; line-height: 1.4; word-wrap: break-word;
                text-align: left; /* Yazıların sola hizalı kalmasını garanti eder */
            }
            .message.bot .msg-bubble { background-color: #ffffff; color: #333; box-shadow: 0 2px 5px rgba(0,0,0,0.05); border-bottom-left-radius: 2px; }
            .message.user .msg-bubble { background-color: var(--huna-primary); color: white; border-bottom-right-radius: 2px; }
            .huna-input-area {
                padding: 15px; background-color: white;
                border-top: 1px solid #eee; display: flex; gap: 10px;
            }
            .huna-input-area input {
                flex: 1; border: 1px solid #ddd; padding: 12px;
                border-radius: 8px; outline: none; font-size: 14px;
            }
            .huna-input-area button {
                background-color: var(--huna-primary); color: white;
                border: none; width: 45px; height: 45px;
                border-radius: 8px; cursor: pointer; font-weight: bold;
            }
        </style>

        <div class="huna-widget-container">
            <button id="huna-toggle-btn" class="huna-fab">💬</button>
            <div id="huna-chat-panel" class="huna-panel hidden">
                <div id="huna-chat-header">
                    <div class="header-profile">
                        <div class="huna-avatar">H</div>
                        <div class="header-info">
                            <h3 id="huna-title">Huna AI</h3>
                            <p id="huna-subtitle">${widgetSettings.subtitleText}</p>
                        </div>
                    </div>
                    <div class="huna-header-actions">
                        <div class="huna-lang-toggle">
                            <span id="lang-tr" class="active">TR</span>
                            <span id="lang-en">EN</span>
                        </div>
                        <button id="huna-close-btn">&times;</button>
                    </div>
                </div>
                <div class="huna-chat-body"></div>
                <div class="huna-input-area">
                    <input type="text" id="huna-user-input" placeholder="Mesajınızı yazın..." autocomplete="off">
                    <button id="huna-send-btn">➤</button>
                </div>
            </div>
        </div>
    `;
    
    shadow.appendChild(template.content.cloneNode(true));

    const toggleBtn = shadow.getElementById('huna-toggle-btn');
    const closeBtn = shadow.getElementById('huna-close-btn');
    const chatPanel = shadow.getElementById('huna-chat-panel');
    const sendBtn = shadow.getElementById('huna-send-btn');
    const userInput = shadow.getElementById('huna-user-input');
    const chatBody = shadow.querySelector('.huna-chat-body');
    const langTr = shadow.getElementById('lang-tr');
    const langEn = shadow.getElementById('lang-en');

    function saveChatHistory() {
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(conversationHistory));
    }

    function appendMessage(text, sender, isWelcomeMsg = false) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender);
        const bubbleDiv = document.createElement('div');
        bubbleDiv.classList.add('msg-bubble');
        
        // HATA BURADA DÜZELTİLDİ: If / Else bloğu doğru kuruldu
        if (sender === 'bot') {
            bubbleDiv.innerHTML = marked.parse(text);
        } else {
            bubbleDiv.innerText = text;
        }
        
        messageDiv.appendChild(bubbleDiv);
        chatBody.appendChild(messageDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
        
        if (isWelcomeMsg) {
            conversationHistory.push({ role: "assistant", content: text });
            saveChatHistory();
        }
        return bubbleDiv;
    }

   function loadChatHistory() {
        const savedChat = localStorage.getItem(CHAT_STORAGE_KEY);
        if (savedChat) {
            try {
                const parsedHistory = JSON.parse(savedChat);
                
                // 🚀 YENİ EKLENEN KISIM: Admin ayarları değişmiş mi kontrolü
                const oldSystemPrompt = parsedHistory[0]?.content;
                const oldWelcomeMessage = parsedHistory[1]?.content;
                
                // Eğer admin panelindeki güncel mesajlar, hafızadakiyle uyuşmuyorsa:
                if (oldSystemPrompt !== widgetSettings.systemPrompt || oldWelcomeMessage !== widgetSettings.welcomeMessage) {
                    return false; // Geçmişi yoksay ve yeni ayarlarla sıfırdan başlat!
                }

                conversationHistory = parsedHistory;
                chatBody.innerHTML = ''; 
                conversationHistory.forEach(msg => {
                    if (msg.role === 'assistant') appendMessage(msg.content, 'bot', false);
                    else if (msg.role === 'user') appendMessage(msg.content, 'user', false);
                });
                return true;
            } catch(e) {}
        }
        return false;
    }

    function resetChatSession(prompt, welcome) {
        conversationHistory = [{ role: "system", content: prompt || widgetSettings.systemPrompt }];
        chatBody.innerHTML = '';
        appendMessage(welcome || widgetSettings.welcomeMessage, 'bot', true);
        saveChatHistory();
    }

    if (!loadChatHistory()) {
        resetChatSession();
    }

<<<<<<< HEAD:backend/public/huna-widget.js
   async function fetchHunaResponse(userMessage) {
        // Kullanıcının mesajını geçmişe ekle ve ekrana yaz
=======
    async function fetchHunaResponse(userMessage) {
>>>>>>> dd4700a60f83f928e1b98fb416787fbfdb25cd44:src/huna-widget.js
        conversationHistory.push({ role: "user", content: userMessage });
        saveChatHistory(); 
        const botBubble = appendMessage("...", 'bot');

<<<<<<< HEAD:backend/public/huna-widget.js
        // Kullanıcı girişini geçici olarak kilitle
        userInput.disabled = true; 
        sendBtn.disabled = true;

        try {
            // ARTIK DİREKT KENDİ EXPRESS.JS BACKEND'İMİZE GİDİYORUZ
            const response = await fetch('http://localhost:3000/api/chat', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json'
                },
                // Express.js'in beklediği 'message' değişkenini gönderiyoruz
                body: JSON.stringify({ message: userMessage })
            });

            if (!response.ok) throw new Error("Sunucu hatası");
            
            // Backend'den gelen JSON'ı çöz
            const data = await response.json();
            
            if (data.reply) {
                // Express'ten dönen cevabı Markdown olarak ekrana bas
                botBubble.innerHTML = marked.parse(data.reply);
                
                // Cevabı hafızaya kaydet
                conversationHistory.push({ role: "assistant", content: data.reply });
                saveChatHistory();
            } else {
                throw new Error("Sunucudan beklenen cevap formatı gelmedi.");
            }

        } catch (error) {
            console.error("Bağlantı Hatası:", error);
            botBubble.innerText = "Huna AI servisine şu an ulaşılamıyor.";
            conversationHistory.pop(); // Hata olduysa son kullanıcı mesajını geçmişten sil
            saveChatHistory();
        } finally {
            // Hata olsa da olmasa da kilitleri aç
            userInput.disabled = false; 
            sendBtn.disabled = false; 
            userInput.focus();
            if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
=======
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
                    stream: true
                })
            });

            if (!response.ok) throw new Error("API hatası");
            userInput.disabled = true; sendBtn.disabled = true;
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
                                botBubble.innerHTML = marked.parse(fullBotResponse);
                                if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
                            }
                        } catch (e) {}
                    }
                }
            }
            conversationHistory.push({ role: "assistant", content: fullBotResponse });
            saveChatHistory();
        } catch (error) {
            botBubble.innerText = "Huna LLM servisine şu an ulaşılamıyor.";
            conversationHistory.pop(); saveChatHistory();
        } finally {
            userInput.disabled = false; sendBtn.disabled = false; userInput.focus();
>>>>>>> dd4700a60f83f928e1b98fb416787fbfdb25cd44:src/huna-widget.js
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

    toggleBtn.addEventListener('click', () => {
        chatPanel.classList.toggle('hidden');
        if (!chatPanel.classList.contains('hidden')) userInput.focus();
    });

    closeBtn.addEventListener('click', () => chatPanel.classList.add('hidden'));

    langTr.addEventListener('click', (e) => {
        e.stopPropagation();
        langTr.classList.add('active'); langEn.classList.remove('active');
        userInput.placeholder = "Mesajınızı yazın...";
        resetChatSession(widgetSettings.systemPrompt, widgetSettings.welcomeMessage);
    });

    langEn.addEventListener('click', (e) => {
        e.stopPropagation();
        langEn.classList.add('active'); langTr.classList.remove('active');
        userInput.placeholder = "Type your message...";
        resetChatSession(widgetSettings.systemPrompt + " You MUST reply completely in English.", "Hello! How can I help you today?");
    });
    const chatHeader = shadow.getElementById('huna-chat-header');
    
    if (chatHeader && chatPanel) {
        let isDragging = false;
        let startX, startY, initialX, initialY;
        
        chatHeader.addEventListener('mousedown', (e) => {

            if (e.composedPath().some(el => el.classList && el.classList.contains('huna-header-actions'))) return;
            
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
            let newLeft = initialX + (e.clientX - startX);
            let newTop = initialY + (e.clientY - startY);
            const panelWidth = chatPanel.offsetWidth;
            const panelHeight = chatPanel.offsetHeight;
            
            if (newLeft < 0) newLeft = 0;
            if (newLeft + panelWidth > window.innerWidth) newLeft = window.innerWidth - panelWidth;
            if (newTop < 0) newTop = 0;
            if (newTop + panelHeight > window.innerHeight) newTop = window.innerHeight - panelHeight;
            
            chatPanel.style.left = `${newLeft}px`;
            chatPanel.style.top = `${newTop}px`;
        }
        
        function mouseUpHandler() {
            isDragging = false;
            document.removeEventListener('mousemove', mouseMoveHandler);
            document.removeEventListener('mouseup', mouseUpHandler);
        }
    }
})(); 