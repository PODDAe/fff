const fetch = require('node-fetch');
const CID = process.env.JAMENDO_KEY || '';

async function searchTrack(q){
  if(!CID) return null;
  if(q.startsWith('jamendo:')){
    const id=q.split(':')[1];
    const url=`https://api.jamendo.com/v3.0/tracks/?client_id=${CID}&format=json&id=${id}&audioformat=mp31&limit=1`;
    const r=await fetch(url); const j=await r.json(); const t=j?.results?.[0]; if(!t) return null;
    return { preview:t.audio, name:t.name, artist:t.artist_name };
  }else{
    const url=`https://api.jamendo.com/v3.0/tracks/?client_id=${CID}&format=json&limit=1&search=${encodeURIComponent(q)}`;
    const r=await fetch(url); const j=await r.json(); const t=j?.results?.[0]; if(!t) return null;
    return { preview:t.audio, name:t.name, artist:t.artist_name };
  }
}
module.exports = { searchTrack };
