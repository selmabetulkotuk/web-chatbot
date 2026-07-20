const chatService = require('../services/chatService');

const handleChat = async (req, res) => {
    try {
        const { message } = req.body;
        
        if (!message) {
            return res.status(400).json({ error: "Mesaj alanı boş olamaz!" });
        }
        
        const reply = await chatService.generateReply(message);
        
        res.json({ reply: reply });
        
    } catch (error) {
        console.error("Chat Hatası:", error);
        res.status(500).json({ error: "Sunucu tarafında bir hata oluştu." });
    }
};

module.exports = { handleChat };