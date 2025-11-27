const { default: makeWASocket, useSingleFileAuthState, DisconnectReason, makeInMemoryStore } = require('@adiwajshing/baileys');
const pino = require('pino');
const fs = require('fs');
const path = require('path');
const qrcode = require('qrcode');
const handler = require('./commands/handler');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const authFile = path.join(dataDir, 'auth_info.json');

const { state, saveState } = useSingleFileAuthState(authFile);
const store = makeInMemoryStore({});
let sock = null;
let latestQR = null;
let status = 'disconnected';

async function start(){
  const logger = pino({ level: 'info' });
  sock = makeWASocket({ logger, printQRInTerminal: false, auth: state });
  store.bind(sock.ev);

  sock.ev.on('creds.update', saveState);

  sock.ev.on('connection.update', async (u) => {
    const { connection, lastDisconnect, qr } = u;
    if (qr){ latestQR = await qrcode.toDataURL(qr); status='qr'; console.log('[Cyber XMD] QR ready — open /qr to scan.'); }
    if (connection){ status = connection; console.log('[Cyber XMD] connection:', connection); }
    if (connection === 'close'){
      const code = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = code !== DisconnectReason.loggedOut;
      console.log('[Cyber XMD] closed. shouldReconnect=', shouldReconnect);
      if (shouldReconnect) start();
      else { try{ fs.unlinkSync(authFile);}catch(e){} latestQR=null; }
    }
    if (connection === 'open'){ latestQR=null; console.log('✅ Cyber XMD connected'); }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages && messages[0];
    if (!msg || !msg.message) return;
    if (msg.key.fromMe) return;
    if (msg.key?.remoteJid === 'status@broadcast') return;
    const from = msg.key.remoteJid;
    const sender = msg.key.participant || from;
    const body = (msg.message.conversation
      || msg.message?.extendedTextMessage?.text
      || msg.message?.imageMessage?.caption
      || '').trim();
    try{ await handler.handle({ sock, message: msg, body, from, sender }); }
    catch(e){ console.error('Command error:', e); }
  });

  return sock;
}

function getQRCode(){ return latestQR; }
function getStatus(){ return status; }

module.exports = { start, getQRCode, getStatus };
