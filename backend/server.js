require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const chatRoutes = require('./routes/chatRoutes'); 


const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());


app.use('/api/chat', chatRoutes);

app.listen(PORT, () => {
    console.log(`🚀 KBB Huna AI Sunucusu Aktif!`);
    console.log(`API Köprüsü şu adreste dinleniyor: http://localhost:${PORT}`);
});