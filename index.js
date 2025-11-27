require('dotenv').config();
const path = require('path');
const express = require('express');
const app = express();
const whatsapp = require('./src/whatsapp');
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/qr', (req, res) => res.json({ qr: whatsapp.getQRCode(), status: whatsapp.getStatus() }));

app.listen(PORT, () => console.log(`Cyber XMD dashboard: http://localhost:${PORT}`));
whatsapp.start().catch(err => { console.error('WhatsApp start failed:', err); process.exit(1); });
