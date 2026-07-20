const express = require('express');
const router = express.Router();
const chatService = require('../services/chatService');

router.post('/', async (req, res) => {
    try {
        const { message, lang } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Mesaj alanı zorunludur.' });
        }

        // lang bilgisini service'e gönderiyoruz (varsayılan 'TR')
        const reply = await chatService.generateReply(message, lang || 'TR');

        res.json({ reply });
    } catch (error) {
        console.error('API Route Hatası:', error);
        res.status(500).json({ error: 'Sunucu hatası oluştu.' });
    }
});

module.exports = router;