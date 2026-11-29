// Sealed Commissions from sim2 output files: how often each letter is fulfilled, what it pays on average, and how
// often the seals change the winner (the leader on the open score is not the winner once the letters are counted).
// Usage: node tools/commstat.js out1.json [out2.json ...]
const fs=require('fs'), E=require('../src/engine.js');
const per={}; let games=0, flips=0, paid=0, letters=0, byArch={};
for(const f of process.argv.slice(2)){ const d=JSON.parse(fs.readFileSync(f)); for(const g of d.games){ if(!g.comm) continue; games++;
  const open=g.scores.map((s,i)=>s-g.comm[i].reduce((a,c)=>a+(c.done?c.value:0),0));
  let lead=0; open.forEach((s,i)=>{ if(s>open[lead]) lead=i; }); if(g.winner>=0&&g.winner!==lead&&open[g.winner]<open[lead]) flips++;
  g.comm.forEach((cs,i)=>cs.forEach(c=>{ const r=per[c.id]=per[c.id]||{n:0,done:0,prog:0}; r.n++; r.prog+=c.have/c.need; letters++; if(c.done){ r.done++; paid+=c.value; }
    const a=byArch[g.archs[i]+' '+c.id]=byArch[g.archs[i]+' '+c.id]||{n:0,done:0}; a.n++; if(c.done) a.done++; })); } }
console.log(games+' games, '+letters+' letters; mean paid per letter '+(paid/letters).toFixed(2)+'◇; seals changed the winner in '+(100*flips/games).toFixed(1)+'%');
Object.keys(per).sort((a,b)=>per[b].done/per[b].n-per[a].done/per[a].n).forEach(id=>{ const r=per[id], c=E.COMMISSIONS[id];
  console.log((c.name).padEnd(22)+' '+String(c.value).padStart(2)+'◇  fulfilled '+(100*r.done/r.n).toFixed(0).padStart(3)+'%  mean progress '+(100*r.prog/r.n).toFixed(0)+'%  EV '+(c.value*r.done/r.n).toFixed(1)+'◇  (n='+r.n+')'); });
if(process.env.ARCH) Object.keys(byArch).sort().forEach(k=>console.log(k.padEnd(28),(100*byArch[k].done/byArch[k].n).toFixed(0)+'%',byArch[k].n));
