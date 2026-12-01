// The City Folio: Rent, the City Wall, the Guildhall, the Bailiff, the Bell Tower and the Rent-counting Actions.
// Run: node tests/cs20-city.js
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

chk('Twenty-four', D.CITY.length===24 && new Set(D.CITY.map(d=>d.suit)).size===6 && D.CITY.every(d=>d.burn&&d.folio==='city'), 'twenty-four City cards (twelve, six tenants and six charters), every suit, each with a burn');
chk('Opt-in', !D.withFolios(D.STARTER,{}).some(d=>d.folio==='city') && lib.filter(d=>d.folio==='city').length===24, 'the City Folio joins the deck only when asked');
// Rent: a rival pays more beside a claimed Market Hall, and the owner banks 1◇
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','market-hall',q);
  const h=mk(st,plainId); st.players[p].hand.push(h); st.players[p].ap=30;
  const base=+E.rawDef(st,h).cost, cells=E.legalCells(st,h);
  chk('Rent cost', cells['1,0']===base+2, 'a rival pays Rent 2 on top of the cost ('+cells['1,0']+'●)');
  const t0=st.players[q].tokens; st=must(st,{t:'play',uid:h,k:'1,0'});
  chk('Rent paid', st.players[q].tokens===t0+1 && st.players[p].ap===30-base-2, 'the owner banks 1◇; the placer paid '+(base+2)+'●');
  chk('Rent log', st.log.some(l=>/pays 2● Rent to Market Hall/.test(l)), 'the log names the Rent');
  const h2=mk(st,plainId); st.players[q].hand.push(h2); st.cur=q; chk('Own rent', E.legalCells(st,h2)['-1,0']===base, 'an owner pays no Rent to their own card'); }
{ let st=ready(game()); const p=st.cur; put(st,'0,0','market-hall',null); const h=mk(st,plainId); st.players[p].hand.push(h);
  chk('Unclaimed', E.legalCells(st,h)['1,0']===+E.rawDef(st,h).cost, 'an unclaimed Rent card charges nothing');
  st.cards[st.board['0,0'][0]].claimants=[1-p]; st.cards[st.board['0,0'][0]].ruined=true; chk('Ruined', E.legalCells(st,h)['1,0']===+E.rawDef(st,h).cost, 'a Ruined one neither'); }
// two Rent cards around one space both charge
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','market-hall',q); put(st,'2,0','counting-house',q); const h=mk(st,plainId); st.players[p].hand.push(h);
  chk('Two rents', E.legalCells(st,h)['1,0']===+E.rawDef(st,h).cost+5, 'Market Hall and Counting House between them charge 5●'); }
// Guildhall: shared, members pay nothing, every member banks
{ let st=ready(game({players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Hedonist'},{name:'C',arch:'Warmonger'}]})); const p=st.cur;
  const g=put(st,'0,0','guildhall',(p+1)%3); st.cards[g].claimants.push((p+2)%3);
  chk('Guild score', E.kingdom(st,(p+1)%3).includes('0,0') && E.kingdom(st,(p+2)%3).includes('0,0') && E.cardValue(st,'0,0',(p+1)%3)===5, 'both members own it and score 5◇');
  const h=mk(st,plainId); st.players[p].hand.push(h); st.players[p].ap=30; const a=st.players[(p+1)%3].tokens, b=st.players[(p+2)%3].tokens;
  st=must(st,{t:'play',uid:h,k:'0,1'}); chk('Guild rent', st.players[(p+1)%3].tokens===a+1 && st.players[(p+2)%3].tokens===b+1, 'an outsider’s Rent pays every member 1◇');
  st.cards[g].claimants.push(p); const h2=mk(st,plainId); st.players[p].hand.push(h2); chk('Member', E.legalCells(st,h2)['-1,0']===+E.rawDef(st,h2).cost, 'a member pays no Rent'); }
// City Wall
{ let st=ready(game()); const p=st.cur, q=1-p; const w=put(st,'0,0','city-wall',q), mine=put(st,'1,0',plainId,q), far=put(st,'3,0',plainId,q);
  chk('Walled', E.walled(st,'1,0') && E.warded(st,'1,0') && !E.walled(st,'3,0') && !E.walled(st,'0,0'), 'a card next to its owner’s Wall is warded; the Wall itself and far cards are not');
  const res={player:p,srcKey:null,ctx:{}}; st.res={kind:'t',src:null,player:p,steps:[],i:0};
  const ruinable=E.legalCells; const before=st.cards[mine].ruined;
  st.turn.lastKey='2,0'; st.board['2,0']=[mk(st,plainId)]; st.players[p].ap=20;
  chk('No contest', !E.contestOptions(st,p).includes('1,0'), 'it can’t be contested');
  st.cards[w].ruined=true; chk('Wall falls', !E.walled(st,'1,0'), 'a Ruined Wall protects nothing'); }
{ const wall=D.CITY.find(d=>d.id==='city-wall'); chk('Wall sides', wall.place.join()==='E,W', 'the Wall goes only east or west of a card'); }
// Bailiff: only rivals' cards beside your Rent cards
{ let st=ready(game()); const p=st.cur, q=1-p; put(st,'0,0','market-hall',p); put(st,'1,0',plainId,q); put(st,'5,5',plainId,q);
  const b=mk(st,'bailiff'); st.players[p].hand.push(b); st.players[p].ap=20; st=must(st,{t:'cast',uid:b});
  const opts=st.pending?st.pending.options:[]; chk('Bailiff', opts.length===1 && opts[0]==='1,0', 'the Bailiff can reach only the rival’s card beside your Rent card');
  st=must(st,{t:'answer',v:'1,0'}); chk('Evicted', st.cards[st.board['1,0'][0]].ruined, 'and Ruins it'); }
// Bell Tower and the Actions
{ let st=ready(game()); const p=st.cur; put(st,'0,0','bell-tower',p); for(let i=1;i<=8;i++) put(st,i+',0',plainId,null);
  chk('Bell Tower', E.cardValue(st,'0,0',p)===2, '9 cards on the board: 2◇ (one per four)');
  put(st,'0,1','market-hall',1-p); put(st,'0,2','paupers-field',p);
  const t=mk(st,'tavern-row'); st.players[p].hand.push(t); st.players[p].ap=3; st=must(st,{t:'cast',uid:t}); const ap1=st.players[p].ap; if(st.pending) st=must(st,{t:'answer',v:'1,0'});
  chk('Tavern Row', ap1===2+4, 'Tavern Row: 2● and 2● for each of the 2 claimed Rent cards');
  const n=mk(st,'notary'); st.players[p].hand.push(n); st.players[p].ap=3; const h0=st.players[p].hand.length; st=must(st,{t:'cast',uid:n}); const h1=st.players[p].hand.length; if(st.pending) st=must(st,{t:'answer',v:'2,0'});
  chk('Notary', h1===h0-1+2, 'the Notary draws 1 and 1 more for the Rent card you own'); }
// bots play the folio without error
{ let done=0, rent=0; for(let g=0; g<3; g++){ let s=E.newGame(lib,{players:[{name:'A',arch:'Gardener'},{name:'B',arch:'Warmonger'},{name:'C',arch:'Archbishop'}],seed:810+g,contest:true}), strats=['tactician','greedy','raider'], n=0;
    while(s.winner==null&&n++<400){ if(s.pending){ s=B.resolve(s,s.cur,strats[s.cur],strats); continue; } const t=B.turn(s,B.newStats(),strats); if(!t) break; s=t; }
    if(s.winner!=null) done++; rent+=s.rentPaid||0; }
  chk('Bots', done===3, 'three bot games with the City Folio finish ('+rent+'● of Rent paid)'); }

R.forEach(r=>console.log(r[1],r[0],'—',r[2])); const f=R.filter(r=>r[1]==='FAIL').length; console.log(f?f+' FAILED':'all '+R.length+' passed'); process.exit(f?1:0);
