// The City Folio's charters: Charter N gives a card you own Rent N (Rent never above 4). Chartered cards charge Rent,
// bank for their owners, count as landlords for tenants, Tavern Row and the Notary, and lose it when Ruined.
// Run: node tests/cs22-charters.js
const D=require('../src/data.js'), E=require('../src/engine.js'), B=require('../src/bots.js');
const R=[]; const chk=(n,c,m)=>R.push([n,c?'PASS':'FAIL',m]);
const lib=D.withFolios(D.STARTER,{city:true});
const game=(o)=>E.newGame(lib,Object.assign({players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Hedonist'}],seed:52,contest:true,city:true,adjDiscount:false,enforceWeak:false},o||{}));
const must=(st,a)=>{ const n=E.apply(st,a); if(n.error) throw new Error(a.t+': '+n.error); return n; };
const plain=d=>(d.type==='Structure')&&!(d.mods&&Object.keys(d.mods).length)&&!d.perTurn&&!(d.onPlay&&d.onPlay.length)&&!d.folio;
const mk=(st,id)=>{ const u='t'+(st.uid++); st.cards[u]={uid:u,def:id,suit:null,ruined:false,overwhelmed:false,claimants:[],tokens:0,copyOf:null,prevClaimants:null,fixed:false}; return u; };
const put=(st,k,id,p)=>{ const u=mk(st,id); st.board[k]=[u]; if(p!=null) st.cards[u].claimants=[p]; return u; };
const byId=id=>lib.find(d=>d.id===id), plainOf=suit=>lib.find(d=>plain(d)&&d.suit===suit&&d.place.length===4).id;
const ready=(st)=>{ st=must(st,{t:'startTurn'}); st.players.forEach(q=>q.foundationPlaced=true); return st; };
const CH=['fair-charter','letters-patent','watch-house','sextons-fee','common-rights','assessors-office'];
const cast=(st,p,id,ans)=>{ const u=mk(st,id); st.players[p].hand.push(u); st.players[p].ap=30; st=must(st,{t:'cast',uid:u}); let i=0; while(st.pending&&i++<5){ const pd=st.pending; st=must(st,{t:'answer',v:pd.kind==='cell'?(ans!==undefined?ans:pd.options[0]):true}); } return st; };

chk('Six', CH.every(id=>byId(id)&&byId(id).burn&&byId(id).onPlay.some(s=>s.do==='charter')) && new Set(CH.map(id=>byId(id).suit)).size===6, 'six charter cards, one a suit, each with a burn');
// Fair Charter gives a plain card of yours Rent 1, and +2●
{ let st=ready(game()); const p=st.cur, q=1-p; const t=plainOf('Tome'); const u=put(st,'0,0',t,p); put(st,'5,5',t,q);
  chk('No rent', E.rentOf(st,u)===0 && !E.isRent(st,'0,0'), 'a plain card charges no Rent');
  const u0=mk(st,'fair-charter'); st.players[p].hand.push(u0); st.players[p].ap=3; st=must(st,{t:'cast',uid:u0});
  chk('Asks', st.pending&&st.pending.verb==='charter'&&st.pending.options.includes('0,0')&&!st.pending.options.includes('5,5'), 'it offers your own cards, not a rival’s');
  st=must(st,{t:'answer',v:'0,0'}); while(st.pending) st=must(st,{t:'answer',v:true});
  chk('Chartered', E.rentOf(st,u)===1 && E.isRent(st,'0,0') && st.players[p].ap===2 && st.log.some(l=>/charters .*Rent 1/.test(l)), 'the card now has Rent 1, and Fair Charter gave 2●');
  // a rival placing beside it pays 1● more and the owner banks 1◇
  st=must(st,{t:'endTurn'}); while(st.pending) st=must(st,{t:'answer',v:null}); st=must(st,{t:'startTurn'});
  const h=mk(st,plainOf('Leaf')); st.players[q].hand.push(h); st.players[q].ap=20;
  const t0=st.players[p].tokens; st=must(st,{t:'play',uid:h,k:'1,0'}); while(st.pending) st=must(st,{t:'answer',v:null});
  chk('Charges', st.players[p].tokens===t0+1 && st.log.some(l=>/pays 1● Rent/.test(l)), 'a rival who builds beside it pays Rent 1, and its owner banks 1◇'); }
// Letters Patent: 2 for a Sceptre card; Rent never above 4; Ruin removes it
{ let st=ready(game()); const p=st.cur; const s1=put(st,'0,0',plainOf('Sceptre'),p); const c=put(st,'2,0','counting-house',p);
  st=cast(st,p,'letters-patent','0,0'); chk('Patent', E.rentOf(st,s1)===2, 'Letters Patent charters a Sceptre card for 2');
  st=cast(st,p,'letters-patent','2,0'); chk('Cap', E.rentOf(st,c)===4, 'Counting House (Rent 3) + 2 stops at Rent 4');
  const f0=mk(st,'fair-charter'); st.players[p].hand.push(f0); st.players[p].ap=30; const sF=must(st,{t:'cast',uid:f0}); const pd=sF.pending; chk('Full', !pd||!pd.options||!pd.options.includes('2,0'), 'a card at Rent 4 can’t be chartered again');
  st.cards[s1].ruined=true; chk('Ruined', !E.isRent(st,'0,0'), 'a Ruined chartered card charges nothing'); }
// Sexton's Fee: one per buried card, at least 1, up to 3
{ let st=ready(game()); const p=st.cur; const u=put(st,'0,0',plainOf('Bone'),p); st.board['0,0'].push(mk(st,plainOf('Tome')),mk(st,plainOf('Leaf')));
  st=cast(st,p,'sextons-fee','0,0'); chk('Sexton', E.rentOf(st,u)===2, 'two cards buried under it: Rent 2');
  const v=put(st,'3,0',plainOf('Bone'),p); st=cast(st,p,'sextons-fee','3,0'); chk('Sexton min', E.rentOf(st,v)===1, 'none buried: still Rent 1'); }
// Common Rights: Leaf cards only
{ let st=ready(game()); const p=st.cur; put(st,'0,0',plainOf('Tome'),p); const l=put(st,'2,0',plainOf('Leaf'),p);
  const u0=mk(st,'common-rights'); st.players[p].hand.push(u0); st.players[p].ap=5; st=must(st,{t:'cast',uid:u0});
  chk('Leaf only', st.pending&&st.pending.options.join()==='2,0', 'only the Leaf card is offered'); }
// Watch House: charters a card of yours next to it when placed
{ let st=ready(game()); const p=st.cur; const a=put(st,'0,0',plainOf('Tome'),p); const b=put(st,'3,0',plainOf('Tome'),p);
  const w=mk(st,'watch-house'); st.players[p].hand.push(w); st.players[p].ap=30; st=must(st,{t:'play',uid:w,k:'1,0'});
  chk('Watch', st.pending&&st.pending.options.join()==='0,0', 'it offers only the card of yours next to it'); st=must(st,{t:'answer',v:'0,0'});
  chk('Watch charter', E.rentOf(st,a)===1&&E.rentOf(st,b)===0, 'that card gains Rent 1'); }
// Assessor's Office: 1◇ per Rent card you own; a chartered card counts; tenants and Tavern Row see charters
{ let st=ready(game()); const p=st.cur, q=1-p; const a=put(st,'0,0',plainOf('Tome'),p); put(st,'0,2','market-hall',p);
  const o=mk(st,'assessors-office'); st.players[p].hand.push(o); st.players[p].ap=30; st=must(st,{t:'play',uid:o,k:'-1,0'}); st=must(st,{t:'answer',v:'0,0'}); st=must(st,{t:'claim',k:'-1,0'});
  chk('Assessor', E.cardValue(st,'-1,0',p)===2, 'two Rent cards owned (Market Hall and the chartered card): 2◇');
  put(st,'1,0','pie-stall',q); chk('Tenant sees charter', E.tenantBonus(st,'1,0',q)===2, 'a rival’s Pie Stall beside the chartered card: Tenant 2 × Rent 1');
}
// Bots: games with the City Folio finish and charter things
{ let charters=0, rent=0; for(let g=0; g<4; g++){ let st=E.newGame(lib,{players:[{name:'A',arch:'Archbishop'},{name:'B',arch:'Gardener'},{name:'C',arch:'Cryptkeeper'}],seed:900+g,contest:true,city:true}); let guard=0;
    const strats=['greedy','tactician','raider']; while(st.winner==null&&st.round<=30&&guard++<400){ if(st.pending){ st=B.resolve(st,st.cur,strats[st.cur],strats); if(!st) break; continue; } const s=B.turn(st,{played:{},abil:{},left:[],inc:[]},strats); if(!s) break; st=s; }
    charters+=st.log.filter(l=>/ charters /.test(l)).length; rent+=st.log.filter(l=>/ pays \d+● Rent/.test(l)).length; }
  chk('Bots', charters>0, 'four 3-player bot games: '+charters+' charters, '+rent+' Rent payments'); }
R.forEach(r=>console.log(r[1],r[0],'—',r[2])); const f=R.filter(r=>r[1]==='FAIL').length; console.log(f?f+' FAILED':'all '+R.length+' passed');
