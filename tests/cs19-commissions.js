// Sealed Commissions (opts.commissions): two secret letters each, judged on the board, paid when the game ends.
// Run: node tests/cs19-commissions.js
const D=require('../src/data.js'), E=require('../src/engine.js'), B=require('../src/bots.js'), K=require('../src/deeds.js');
const R=[]; const chk=(n,c,m)=>R.push([n,c?'PASS':'FAIL',m]);
const game=(o)=>E.newGame(D.STARTER,Object.assign({players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Hedonist'}],seed:41,contest:true,commissions:true},o||{}));
const plain=d=>(d.type==='Structure'||d.type==='Building')&&!(d.mods&&Object.keys(d.mods).length)&&!d.perTurn&&!d.reaction;
const pick=(st,suit)=>{ const x=st.deck.find(u=>plain(E.rawDef(st,u))&&(!suit||E.rawDef(st,u).suit===suit)); st.deck.splice(st.deck.indexOf(x),1); return x; };
const put=(st,k,p,suit)=>{ const u=pick(st,suit); st.board[k]=[u]; st.cards[u].claimants=p==null?[]:[p]; return u; };

let st=game();
chk('Deal', st.players.every(p=>p.commissions.length===2) && new Set(st.players.flatMap(p=>p.commissions)).size===4, 'two letters each, no letter dealt twice');
chk('Off', !E.newGame(D.STARTER,{players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Hedonist'}],seed:41}).players[0].commissions, 'no letters unless the game asks for them');
chk('Sandbox', !E.newGame(D.STARTER,{players:[{name:'A',arch:'Gardener'}],sandbox:true,commissions:true}).opts.commissions, 'none in the sandbox');
{ const c={}; for(let g=0;g<200;g++) game({seed:900+g}).players.forEach(p=>p.commissions.forEach(x=>c[x]=(c[x]||0)+1)); const v=Object.values(c);
  chk('Even deal', v.length===E.COMM_IDS.length && Math.min(...v)>=35, 'every letter is dealt about as often over 200 deals ('+Math.min(...v)+'–'+Math.max(...v)+', 57 expected)'); }
// the road: four of p's cards in one unbroken row, a rival's card between counts as road
{ let s=game(); s.players[0].commissions=['wall','herald'];
  put(s,'0,0',0); put(s,'1,0',0); put(s,'2,0',1); put(s,'3,0',0);
  let c=E.commissionsOf(s,0)[0]; chk('Road 3', c.have===3 && !c.done, 'three of mine on a road: 3 of 4');
  put(s,'4,0',0); c=E.commissionsOf(s,0)[0]; chk('Road 4', c.done, 'a fourth on the same road fulfils it, a rival’s card between');
  chk('Hidden in score', E.scores(s)[0].comm===0 && E.scores(s)[0].total===E.scores(s)[0].cards+E.scores(s)[0].tokens, 'a fulfilled letter adds nothing while sealed');
  const red=E.redact(s,1); chk('Sealed', red.players[0].commissions.every(x=>x==='?') && red.players[1].commissions[0]!=='?', 'a rival sees only that the letters exist; you see yours');
  chk('Sealed progress', E.commissionsOf(red,0).every(c=>c.sealed&&c.value===0), 'a sealed letter has no progress for the rival to read');
  // a gap breaks the road
  s.board['2,0']=[]; delete s.board['2,0']; c=E.commissionsOf(s,0)[0]; chk('Gap', !c.done && c.have===2, 'an empty space breaks the road');
  E.openSeals(s); chk('Open', s.sealsOpen && E.scores(s)[0].comm===0, 'when the seals break only letters fulfilled then pay'); }
// the suit letters
{ let s=game(); s.players[1].commissions=['mono','ruinward'];
  ['0,0','1,0','0,1','1,1'].forEach(k=>put(s,k,1,'Goblet')); chk('Dyers', E.commissionsOf(s,1)[0].done, 'four Goblet cards fulfil the Dyers’ Guild');
  const r=put(s,'2,0',null); s.cards[r].ruined=true; const r2=put(s,'2,1',null); s.cards[r2].ruined=true;
  chk('Ruins 2', E.commissionsOf(s,1)[1].have===2, 'two Ruins on the border: 2 of 3'); }
// treasury counts banking only, not the seat handicap
{ let s=game({players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Hedonist'},{name:'C',arch:'Warmonger'}]}); s.players[0].commissions=['treasury','mint'];
  chk('Treasury', E.commissionsOf(s,0)[0].have===0 && s.players[0].tokens>0, 'the seat handicap’s ◇ is not banking');
  s=E.apply(s,{t:'startTurn'}); s.players[0].ap=12; s.players[0].foundationPlaced=true; s=E.apply(s,{t:'endTurn'});
  chk('Banked', s.players[0].bankedAll===2 && E.commissionsOf(s,0)[0].have===2, 'banking 2◇ counts 2 toward the Treasury'); }
// a whole bot game: the seals open at the end and the winner is judged with them
{ let s=game({seed:77,players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Warmonger'},{name:'C',arch:'Archbishop'}]}), k=0; const strats=['greedy','tactician','greedy'];
  while(s&&s.winner==null&&k++<400) s=s.pending?B.resolve(s,s.cur,strats[s.cur],strats):B.turn(s,B.newStats(),strats);
  const sc=E.scores(s), best=Math.max(...sc.map(x=>x.total));
  chk('Bot game', s && s.winner!=null && s.sealsOpen, 'bots finish a game and the seals break');
  chk('Winner', sc[s.winner].total===best, 'the winner has the highest total with the letters counted');
  chk('Log', s.log.some(l=>/seals break/.test(l)), 'the log reads each player’s letters');
  chk('Chronicle', s.chron[s.chron.length-1].t.every((v,i)=>v===sc[i].total), 'the Chronicle’s last line includes the letters');
  const f=K.facts(s,0); chk('Deed facts', typeof f.commDone==='number' && typeof f.sealWin==='boolean', 'the deeds can see the letters'); }
// the Genius plays a commission game without reading the rivals' letters
{ let s=game({seed:5}); s=E.apply(s,{t:'startTurn'}); const w=B.determinize(s,0,()=>0.5);
  chk('Genius blind', w.players[1].commissions.every(x=>x==='?') && w.players[0].commissions[0]!=='?', 'the Genius’s imagined worlds keep the rivals’ letters sealed'); }

R.forEach(r=>console.log(r[1],r[0],'—',r[2])); const f=R.filter(r=>r[1]==='FAIL').length; console.log(f?f+' FAILED':'all '+R.length+' passed'); process.exit(f?1:0);
