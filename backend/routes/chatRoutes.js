const express = require('express');
const router = express.Router();
const chatService = require('../services/chatService');

router.post('/', async (req, res) => {
    try {
        const { message, lang, systemPrompt } = req.body;
        console.log("🚨 BACKEND'E GELEN PROMPT:", systemPrompt);

        if (!message) {
            return res.status(400).json({ error: 'Mesaj alanı zorunludur.' });
        }

        const reply = await chatService.generateReply(message, lang || 'TR', systemPrompt || '');

        res.json({ reply });
    } catch (error) {
        console.error('API Route Hatası:', error);
        res.status(500).json({ error: 'Sunucu hatası oluştu.' });
    }
});

module.exports = router;