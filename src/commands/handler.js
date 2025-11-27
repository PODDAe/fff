const path = require('path');
const fs = require('fs');
const ytdl = require('ytdl-core');
const openai = require('../services/openai');
const jamendo = require('../services/jamendo');
const games = require('./games');

const prefix = '/';
const startTime = Date.now();
const pad = n => String(n).padStart(2,'0');
function uptime(){ const s=Math.floor((Date.now()-startTime)/1000); const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60; return `${pad(h)}:${pad(m)}:${pad(sec)}`; }

async function handle({ sock, message, body, from, sender }){
  if (!body || !body.startsWith(prefix)) return;
  const [raw, ...rest] = body.split(' ');
  const cmd = raw.slice(1).toLowerCase();
  const args = rest;

  if (cmd === 'alive'){
    const owner = process.env.BOT_OWNER_NUMBER || 'owner@unknown';
    const caption = `🤖 CYBER XMD is Online ✅
Uptime: ${uptime()}
Mode: AI + Commands Ready
Owner: ${owner}`;
    const logo = path.join(__dirname, '..', '..', 'assets', 'logo.gif');
    if (fs.existsSync(logo)) await sock.sendMessage(from, { image: fs.readFileSync(logo), caption });
    else await sock.sendMessage(from, { text: caption });
    return;
  }

  if (cmd === 'ping'){ await sock.sendMessage(from, { text:'Pong! ✅' }); return; }

  if (cmd === 'ai'){
    const prompt = args.join(' ');
    if (!prompt) return void await sock.sendMessage(from, { text:'Usage: /ai <message>' });
    const reply = await openai.chatReply(from, prompt);
    await sock.sendMessage(from, { text: reply }); return;
  }

  if (cmd === 'play'){
    const q = args.join(' ');
    if (!q) return void await sock.sendMessage(from, { text:'Usage: /play <search terms or jamendo:<id>>' });
    const result = await jamendo.searchTrack(q);
    if (!result) return void await sock.sendMessage(from, { text:'No Jamendo preview found.' });
    await sock.sendMessage(from, { audio: { url: result.preview }, mimetype: 'audio/mpeg', caption: `${result.name||'Track'} — ${result.artist||''}` });
    return;
  }

  if (cmd === 'yt'){
    const url = args[0];
    if (!url || !ytdl.validateURL(url)) return void await sock.sendMessage(from, { text:'Usage: /yt <youtube-url>' });
    const info = await ytdl.getInfo(url);
    const title = info.videoDetails?.title || 'download';
    const tmp = path.join(__dirname, '..', '..', 'tmp'); fs.mkdirSync(tmp, { recursive:true });
    const out = path.join(tmp, `${Date.now()}.mp3`);
    await new Promise((resolve, reject) => {
      const stream = ytdl(url, { filter:'audioonly', quality:'highestaudio' });
      const ws = fs.createWriteStream(out); stream.pipe(ws);
      ws.on('finish', resolve); ws.on('error', reject);
    });
    const buf = fs.readFileSync(out);
    await sock.sendMessage(from, { audio: buf, mimetype: 'audio/mpeg', fileName: `${title}.mp3` });
    try{ fs.unlinkSync(out);}catch(e){}
    return;
  }

  if (cmd === 'rps'){ await sock.sendMessage(from, { text: games.rps(args[0]) }); return; }
  if (cmd === 'trivia'){ await sock.sendMessage(from, { text: games.trivia() }); return; }

  if (cmd === 'boomtext'){
    const txt = args.join(' ') || 'CYBER XMD';
    const logo = path.join(__dirname, '..', '..', 'assets', 'logo.gif');
    if (fs.existsSync(logo)) await sock.sendMessage(from, { image: fs.readFileSync(logo), caption:`Boom — ${txt}` });
    else await sock.sendMessage(from, { text:`Boom — ${txt}` });
    return;
  }

  if (cmd === 'sticker'){
    const q = message?.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!q || !q.imageMessage) return void await sock.sendMessage(from, { text:'Reply to an image with /sticker' });
    const buffer = await sock.downloadMediaMessage({ message: { imageMessage: q.imageMessage } });
    await sock.sendMessage(from, { sticker: buffer }); return;
  }

  await sock.sendMessage(from, { text:`Unknown command: ${cmd}` });
}

module.exports = { handle };
