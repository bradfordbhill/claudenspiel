// The City Folio's tenants: Tenant N scores N◇ per ● of Rent its rival neighbours charge (up to 10◇); a tenant placed
// beside a rival's Rent card signs the lease (claims itself); a tenant and its landlord can't contest each other;
// the Billet is warded beside one; Scriveners' Lodging draws for them when placed. Run: node tests/cs21-tenants.js
const D=require('../src/data.js'), E=require('../src/engine.js'), B=require('../src/bots.js');
const R=[]; const chk=(n,c,m)=>R.push([n,c?'PASS':'FAIL',m]);
const lib=D.withFolios(D.STARTER,{city:true});
const game=(o)=>E.newGame(lib,Object.assign({players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Hedonist'}],seed:51,contest:true,adjDiscount:false,enforceWeak:false},o||{}));
const must=(st,a)=>{ const n=E.apply(st,a); if(n.error) throw new Error(a.t+': '+n.error); return n; };
const plain=d=>(d.type==='Structure')&&!(d.mods&&Object.keys(d.mods).length)&&!d.perTurn&&!(d.onPlay&&d.onPlay.length)&&!d.folio;
const mk=(st,id)=>{ const u='t'+(st.uid++); st.cards[u]={uid:u,def:id,suit:null,ruined:false,overwhelmed:false,claimants:[],tokens:0,copyOf:null,prevClaimants:null,fixed:false}; return u; };
const put=(st,k,id,p)=>{ const u=mk(st,id); st.board[k]=[u]; if(p!=null) st.cards[u].claimants=[p]; return u; };
const plainId=lib.find(d=>plain(d)&&d.suit==='Tome'&&d.place.length===4).id;
const ready=(st)=>{ st=must(st,{t:'startTurn'}); st.players.forEach(q=>q.foundationPlaced=true); return st; };
const TEN=['pie-stall','journeymens-lodge','billet','almshouse','window-box','scriveners-lodging'];

chk('Six', TEN.every(id=>D.CITY.some(d=>d.id===id&&d.mods.tenant>0&&d.burn)) && new Set(TEN.map(id=>D.CITY.find(d=>d.id===id).suit)).size===6, 'six tenants, one a suit, each with a burn');
// Tenant scores per rival Rent card, not per own or unclaimed or Ruined one
{ let st=ready(game()); const p=st.cur, q=1-p; const ps=put(st,'0,0','pie-stall',p);
  chk('Alone', E.cardValue(st,'0,0',p)===1, 'a Pie Stall with no Rent beside it is worth its 1◇');
  const m=put(st,'1,0','market-hall',q); chk('Tenant', E.cardValue(st,'0,0',p)===5, 'beside a rival’s Market Hall (Rent 2): 1◇ + 2×2');
  put(st,'-1,0','debtors-prison',q); chk('Two landlords', E.cardValue(st,'0,0',p)===9, 'and a Debtors’ Prison (Rent 2): 1 + 2×4');
  put(st,'0,1','paupers-field',p); chk('Own rent', E.cardValue(st,'0,0',p)===9, 'your own Rent card pays you no Tenant bonus');
  st.cards[m].ruined=true; chk('Ruined landlord', E.cardValue(st,'0,0',p)===5, 'a Ruined Rent card no longer counts');
  st.cards[ps].ruined=true; chk('Ruined tenant', E.cardValue(st,'0,0',p)===0, 'a Ruined tenant scores nothing'); }
{ let st=ready(game()); const p=st.cur; put(st,'0,0','pie-stall',p); put(st,'1,0','market-hall',null);
  chk('Vacant', E.cardValue(st,'0,0',p)===1, 'an unclaimed Rent card is no landlord'); }
// Guilds: a member of the Guildhall is no tenant of it; an outsider is
{ let st=ready(game()); const p=st.cur, q=1-p; const g=put(st,'1,0','guildhall',q); put(st,'0,0','journeymens-lodge',p);
  chk('Guild tenant', E.cardValue(st,'0,0',p)===7, 'an outsider’s Lodge beside a Guildhall (Rent 2): 3◇ + 2×2');
  st.cards[g].claimants.push(p); chk('Guild member', E.cardValue(st,'0,0',p)===3, 'once you join the guild, it is your own'); }
// Placement: the tenant pays the Rent and still comes out ahead in the score
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','market-hall',q); const h=mk(st,'pie-stall'); st.players[p].hand.push(h); st.players[p].ap=20;
  chk('Pays Rent', E.legalCells(st,h)['1,0']===3+2, 'a Pie Stall pays the Market Hall’s Rent 2 like any card');
  const s0=E.scores(st)[p].total, t0=st.players[q].tokens, m0=st.players[p].meeples; st=must(st,{t:'play',uid:h,k:'1,0'}); if(st.pending) st=must(st,{t:'answer',v:null});
  chk('Signs the lease', st.cards[h].claimants.join()===String(p) && st.players[p].meeples===m0-1 && !st.turn.claimed && st.log.some(l=>/signs the lease/.test(l)), 'placed beside a landlord it claims itself with a meeple, and the turn’s claim is still free');
  chk('Lease', st.players[q].tokens===t0+1 && E.scores(st)[p].total===s0+5, 'the landlord banks 1◇, the tenant scores 5◇');
  chk('No takeover', !E.contestOptions(st,p).includes('0,0'), 'the tenant can’t contest its landlord'); }
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','market-hall',q); const h=mk(st,'pie-stall'); st.players[p].hand.push(h); st.players[p].ap=20; st.players[p].meeples=0;
  st=must(st,{t:'play',uid:h,k:'1,0'}); chk('No meeple', !st.cards[h].claimants.length, 'without a meeple there is no lease'); }
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'1,0','pie-stall',q); const h=mk(st,'market-hall'); st.players[p].hand.push(h); st.players[p].ap=30;
  st=must(st,{t:'play',uid:h,k:'0,0'}); if(st.pending) st=must(st,{t:'answer',v:null}); st=must(st,{t:'claim',k:'0,0'}); st.players[p].ap=30;
  chk('No eviction', !E.contestOptions(st,p).includes('1,0'), 'nor the landlord its tenant');
  const h2=mk(st,plainId); st.board['0,1']=[h2]; st.turn.lastKey='0,1'; put(st,'1,1',plainId,q); chk('Others contest', E.contestOptions(st,p).includes('1,1'), 'other cards contest as usual'); }
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','pie-stall',p); put(st,'1,0','counting-house',q); put(st,'-1,0','market-hall',q); put(st,'0,1','debtors-prison',q);
  chk('Cap', E.cardValue(st,'0,0',p)===11, 'Rent 7 around it: 1◇ + Tenant capped at 10◇'); }
// Billet: warded beside a rival's Rent card, so the Bailiff can't evict it
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','market-hall',p); put(st,'1,0','billet',q); put(st,'0,1',plainId,q);
  chk('Billet ward', E.walled(st,'1,0') && E.warded(st,'1,0') && !E.walled(st,'0,1'), 'a Billet beside a rival’s Rent card is warded; the plain card is not');
  chk('Billet value', E.cardValue(st,'1,0',q)===4, 'and scores 2◇ + 1×2');
  const b=mk(st,'bailiff'); st.players[p].hand.push(b); st.players[p].ap=20; st=must(st,{t:'cast',uid:b});
  const opts=st.pending?st.pending.options:[]; chk('Bailiff turned away', opts.indexOf('1,0')<0 && opts.indexOf('0,1')>=0, 'the Bailiff can evict the plain card, not the Billet'); }
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'1,0','billet',q); chk('Billet bare', !E.walled(st,'1,0'), 'without a landlord the Billet is unprotected');
  put(st,'0,0','market-hall',q); chk('Own landlord', !E.walled(st,'1,0'), 'nor beside its owner’s own Rent card'); }
// Almshouse and Window Box keep their own scores on top
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','window-box',p); put(st,'1,0','physic-garden',q); put(st,'-1,0','window-box',p);
  chk('Window Box', E.cardValue(st,'0,0',p)===1+2 && E.cardValue(st,'1,0',q)===2, 'beside a rival’s Physic Garden (Rent 1): Tenant 1 + 1◇ per Leaf neighbour (2); the garden scores its Leaf neighbour'); }
// Scriveners' Lodging draws for rival Rent cards next to it when placed
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','market-hall',q); put(st,'2,0','counting-house',q);
  const h=mk(st,'scriveners-lodging'); st.players[p].hand.push(h); st.players[p].ap=30; const n0=st.players[p].hand.length;
  st=must(st,{t:'play',uid:h,k:'1,0'}); while(st.pending) st=must(st,{t:'answer',v:st.pending.kind==='confirm'?true:null});
  chk('Scriveners', st.players[p].hand.length===n0-1+2, 'placed between two rival Rent cards it draws 2'); }
{ let st=ready(game()); const p=st.cur; const h=mk(st,'scriveners-lodging'); st.players[p].hand.push(h); st.players[p].ap=30; put(st,'0,0',plainId,null); const n0=st.players[p].hand.length;
  st=must(st,{t:'play',uid:h,k:'1,0'}); while(st.pending) st=must(st,{t:'answer',v:st.pending.kind==='confirm'?true:null});
  chk('Scriveners alone', st.players[p].hand.length===n0-1, 'with no landlord it draws nothing'); }
// bots play the tenants without error
{ let done=0, rent=0; for(let g=0; g<3; g++){ let s=E.newGame(lib,{players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Hedonist'},{name:'C',arch:'Cryptkeeper'}],seed:910+g,contest:true}), strats=['tactician','greedy','raider'], n=0;
    while(s.winner==null&&n++<400){ if(s.pending){ s=B.resolve(s,s.cur,strats[s.cur],strats); continue; } const t=B.turn(s,B.newStats(),strats); if(!t) break; s=t; }
    if(s.winner!=null) done++; rent+=s.rentPaid||0; }
  chk('Bots', done===3, 'three bot games with the tenants finish ('+rent+'● of Rent paid)'); }

R.forEach(r=>console.log(r[1],r[0],'—',r[2])); const f=R.filter(r=>r[1]==='FAIL').length; console.log(f?f+' FAILED':'all '+R.length+' passed'); process.exit(f?1:0);
