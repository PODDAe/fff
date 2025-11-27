function rps(choice){
  const opts=['rock','paper','scissors']; const u=(choice||'').toLowerCase();
  if(!opts.includes(u)) return 'Usage: /rps <rock|paper|scissors>';
  const b = opts[Math.floor(Math.random()*3)];
  if(b===u) return `Tie! We both chose ${b}.`;
  const win=(u==='rock'&&b==='scissors')||(u==='paper'&&b==='rock')||(u==='scissors'&&b==='paper');
  return win ? `You win! ${u} beats ${b}.` : `I win! ${b} beats ${u}.`;
}
function trivia(){
  const qs=[{q:'Largest ocean?',a:'Pacific'},{q:'Capital of Japan?',a:'Tokyo'},{q:'Red Planet?',a:'Mars'}];
  const p=qs[Math.floor(Math.random()*qs.length)];
  return `Trivia: ${p.q} (Answer: ${p.a})`;
}
module.exports={ rps, trivia };
