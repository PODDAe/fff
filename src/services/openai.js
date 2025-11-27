const fs = require('fs');
const path = require('path');
const { Configuration, OpenAIApi } = require('openai');

const cfg = new Configuration({ apiKey: process.env.OPENAI_KEY || '' });
const openai = new OpenAIApi(cfg);

const memFile = path.join(__dirname, '..', '..', 'data', 'memory.json');
function load(){ try{ return JSON.parse(fs.readFileSync(memFile)); }catch(e){ return {}; } }
function save(m){ fs.mkdirSync(path.dirname(memFile), { recursive:true }); fs.writeFileSync(memFile, JSON.stringify(m,null,2)); }

async function chatReply(chatId, prompt){
  if(!process.env.OPENAI_KEY) return 'Set OPENAI_KEY in .env first.';
  const mem = load(); mem[chatId]=mem[chatId]||[]; mem[chatId].push({role:'user',content:prompt});
  const messages=[ {role:'system',content:'You are Cyber XMD, a concise, helpful WhatsApp assistant.'}, ...mem[chatId].slice(-6) ];
  try{
    const r = await openai.createChatCompletion({ model:'gpt-4o-mini', messages, max_tokens:250, temperature:0.7 });
    const reply = r.data.choices[0].message.content.trim();
    mem[chatId].push({role:'assistant',content:reply}); save(mem); return reply;
  }catch(e){ return 'AI service error—check OPENAI_KEY/billing.'; }
}

module.exports = { chatReply };
