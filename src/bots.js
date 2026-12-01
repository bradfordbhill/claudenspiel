/* Kartenspiel bots, shared by the single-player game (ui.js) and the balance simulator (tools/sim2.js).
   Bot styles (how a bot plays):
     greedy    – best short-term gain for itself
     tactician – greedy, plus uses every ready ability every turn (Tithing Hall, Funeral Pyre, Confessional, University, ...)
     raider    – values damage to opponents highly; aims Ruins and Curses at opponents' biggest ● and ◇ producers; also uses abilities
     warlord   – plays for War and Conquest: values every Ruin and Overwhelm it causes, Reserves, and pressure on rival cards
                 (enemy-suit neighbours piling up toward their Overwhelm number); uses every ability, aims like a raider
   Archetype goals (what a bot plays for, whatever its style), read from its Foundation by profile():
     Archbishop  (Cathedral, 6◇ per Sceptre in your Kingdom)        keeps and plays Sceptre cards
     Hedonist    (Palace, 4◇ / 3◇ per Goblet in / out of it)       keeps and plays Goblet cards
     Philosopher (Observatory, 5◇ per different suit in it)        keeps cards of suits its Kingdom lacks, recolours toward them
     Cryptkeeper (Mausoleum, 3◇ per buried card in it)             keeps Actions and Blessings, which get buried once played
     Gardener    (Orchard, 4◇ per card in the largest region)      keeps cards to grow the region
     Warmonger   (Warcamp, ◇ and 12● Reserves per Ruin/Overwhelm)  values Ruins, Overwhelm pressure and Reserves, and spends Reserves
   Every archetype treats cards of its banned suit as dead: they are the first to be discarded, buried or swapped away
   (Discard 2, draw 1). Every bot places its Foundation where it scores best with open space around it.
   Every bot move is tried on a copy of the state with KEngine.apply and scored with evalState; the best one is kept.
   The bots see the whole state, including other players' hands, though they only look at their own. */
var KBots = (function () {
  const E = typeof KEngine !== 'undefined' ? KEngine : require('./engine.js');
  const MAIN = { Archbishop: 'Sceptre', Hedonist: 'Goblet', Warmonger: 'Sword', Cryptkeeper: 'Bone', Gardener: 'Leaf', Philosopher: 'Tome' };

  // Apply an action, or null if it's illegal. While planning (st._botLog exists), each state remembers the actions that led to it.
  // In an imagined world (the Genius's), a step can reach a card the world doesn't hold; that counts as illegal too.
  function ap(st,a){let r; try{ r=E.apply(st,a); }catch(e){ if(!st.sharedDefs) throw e; return null; } if(r.error) return null; if(st._botLog) r._botLog=st._botLog.concat([a]); return r;}
  function tot(st,p){return E.scores(st)[p].total;}
  function oppSum(st,p,f){let m=0;st.players.forEach((q,i)=>{if(i!==p&&!q.out)m+=f(st,i)});return m;}
  function oppBest(st,p){let m=0;st.players.forEach((q,i)=>{if(i!==p&&!q.out)m=Math.max(m,tot(st,i))});return m;}
  // Ruins and Overwhelms credited to player p so far (from the log).
  function ruinsBy(st,p){ const me=' by '+st.players[p].name+'.'; return st.log.filter(l=>(/ is (Ruined|Overwhelmed) by /.test(l))&&l.endsWith(me)).length; }
  // How close rival cards are to being Overwhelmed: each enemy-suit neighbour counts, one away from the number counts triple.
  function pressure(st,p){ let s=0; E.keys(st).forEach(k=>{ const u=E.top(st,k), c=st.cards[u]; if(c.ruined||!c.claimants.length||c.claimants.includes(p)||E.untargetable(st,u)) return;
    const oc=E.overwhelmCount(st,k); if(!oc||!oc.n) return; s+= oc.n>=oc.th-1 ? 3 : oc.n/oc.th; }); return s; }
  function cardWorth(st,k){ const u=E.top(st,k), c=st.cards[u]; if(!c.claimants.length) return 0; return E.cardValue(st,k,c.claimants[0])+2*E.cardIncome(st,k); }

  // ---- Archetype goals ----
  // What player p's archetype plays for, read from their Foundation's rules (so an edited Foundation still works):
  // kind = its scoring rule, n = ◇ per unit, suit = the suit it counts, weak = the suit it cannot play,
  // war = it is paid for Ruins and Overwhelms (Warcamp).
  function profile(st,p){ const pl=st.players[p]; const fd=pl&&pl.foundation&&st.defs[pl.foundation]; if(!fd) return null;
    const s=fd.score||{kind:'none'}, m=fd.mods||{};
    return { arch:pl.arch, kind:s.kind, n:+s.n||0, suit:s.suit||fd.suit, weak:st.opts.enforceWeak!==false?(fd.weakTo||''):'',
      war:!!(m.payoutOnRuin||m.payoutOnOverwhelm||m.reserveOnRuin) }; }
  // Suits already in p's Kingdom.
  function kingdomSuits(st,p){ const s={}; E.kingdom(st,p).forEach(k=>{ const u=E.top(st,k); if(u&&!st.cards[u].ruined) s[E.suitOf(st,u)]=1; }); return s; }
  // A hand card p can never play: its archetype's banned suit.
  function dead(st,p,u,g){ const d=E.rawDef(st,u); return !!(g&&g.weak&&d.suit===g.weak&&d.type!=='Foundation'); }
  // How much p's archetype wants to keep hand card u, in ◇ it is likely to bring later (a dead card is below zero).
  function fit(st,p,u,g,ks){ if(!g) return 0; const d=E.rawDef(st,u);
    if(d.type==='Foundation') return 50;
    if(dead(st,p,u,g)) return -5;
    switch(g.kind){
      case 'perSuitInKingdom': case 'perSuitSplit': return d.suit===g.suit ? 0.4*g.n : 0;
      case 'perDistinctSuitInKingdom': return (ks||kingdomSuits(st,p))[d.suit] ? 0 : 0.4*g.n;
      case 'perBuriedInKingdom': return (d.type==='Action'||d.type==='Blessing'||(d.onPlay||[]).some(s=>/bury/i.test(s.do||''))) ? 0.4*g.n : 0;
      case 'largestRegion': return E.needsPlacement(d) ? 0.25*g.n : 0;
    }
    return 0; }
  // Worth of a hand card when choosing what to keep: its archetype fit, plus a little for cost (pricier cards do more).
  function keepValue(st,p,u,g,ks){ return fit(st,p,u,g,ks) + 0.15*(+E.rawDef(st,u).cost||0); }
  function suitsFor(st,p,g){ return g&&g.kind==='perDistinctSuitInKingdom' ? kingdomSuits(st,p) : null; }
  // Progress toward p's archetype goal that the score doesn't show yet: the cards held for that goal (for the
  // Philosopher, one per missing suit), minus a little for each dead card clogging the hand.
  function goal(st,p){ const pl=st.players[p]; if(!pl||pl.out) return 0; const g=profile(st,p); if(!g) return 0;
    const ks=suitsFor(st,p,g); let v=0; const seen={};
    pl.hand.forEach(u=>{ const d=E.rawDef(st,u); if(d.type==='Foundation') return;
      if(ks&&!dead(st,p,u,g)){ if(ks[d.suit]||seen[d.suit]) return; seen[d.suit]=1; }
      v+=Math.max(-1,fit(st,p,u,g,ks)); });
    return v; }

  // The answer this bot (player `me`, style `strat`) gives to the pending prompt, whoever it is addressed to.
  function choose(st,me,strat){ const pd=st.pending, p=pd.player; let v;
    if(strat==='genius') return geniusChoose(st,p);
    if(pd.kind==='cell'&&p===me&&pd.verb==='ferry'){ // The Ferry: try every card and landing, keep the best (or none)
      let best=null,bv=0.5; for(const k of pd.options){ const n=ap(st,{t:'answer',v:k}); if(!n||!n.pending) continue; for(const to of n.pending.options){ const m=ap(n,{t:'answer',v:to}); if(!m) continue; const e=evalState(st,m,me,strat); if(e>bv){bv=e;best=k;} } } return best; }
    if(pd.kind==='cell'&&p===me&&pd.verb==='move'&&st.res&&st.res.sub&&st.res.sub.stage==='to') return trial(st,me,strat,pd.options.concat([null]));
    if(pd.kind==='cell'&&pd.verb==='charter'){ // The City's Charters: the card of ours with the most open ground beside it, where rivals will build (and pay)
      let best=pd.options[0],bv=-1e9; pd.options.forEach((k,i)=>{ const v=E.n4(k).filter(x=>!E.top(st,x)).length*2+(pd.amounts?pd.amounts[i]:1)*1.5+0.1*E.cardValue(st,k,p); if(v>bv){bv=v;best=k;} }); return best; }
    if(pd.kind==='cell'){ const opts=pd.options;
      if((strat==='warlord'||strat==='gsim')&&p===me&&pd.verb!=='bury'&&opts.length<=12){ v=trial(st,me,strat,opts.concat(pd.optional?[null]:[])); }
      else if(pd.verb==='ruin'||pd.verb==='curse'||(pd.verb==='target'&&p===me)){
        let best=null,bv=-1e9; opts.forEach(k=>{const u=E.top(st,k); if(!u){ if(bv<-1e8){bv=-1e8;best=k;} return;} const c=st.cards[u]; const own=c.claimants.includes(p); const s=own?-100:(strat==='raider'||strat==='warlord'?cardWorth(st,k):(c.claimants.length?E.cardValue(st,k,c.claimants[0])+E.cardIncome(st,k):0)); if(s>bv){bv=s;best=k}});
        v=(pd.optional&&bv<=0&&pd.verb!=='target')?null:best; }
      else if(pd.verb==='suit'){ let best=opts[0]; for(const k of opts){ if(st.cards[E.top(st,k)].claimants.includes(p)){best=k;break;} } v=best; }
      else if(pd.verb==='bury'){ let best=opts[0]; for(const k of opts){ if(E.kingdom(st,p).includes(k)){best=k;break;} } v=best; }
      else v=opts[0]; }
    else if(pd.kind==='hand'){
      // Give up the cards p's archetype needs least, dead cards first. Setting a card aside to play free later keeps the best one.
      const g=profile(st,p), ks=suitsFor(st,p,g), best=/^Set a card aside/.test(pd.prompt||'');
      const pool=(pd.options||st.players[p].hand).slice().sort((a,b)=>{ const d=keepValue(st,p,a,g,ks)-keepValue(st,p,b,g,ks); return best?-d:d; });
      v=pool.slice(0,pd.count); }
    // Recolouring its own card: try each suit and keep the one that helps its archetype most.
    else if(pd.kind==='suit'&&p===me&&(strat==='warlord'||!recolouringRival(st,p))){ v=trial(st,me,strat,pd.options); }
    else if(pd.kind==='suit'){ v=MAIN[st.players[p].arch]; if(!pd.options.includes(v)) v=pd.options[0];
      // when recolouring an opponent's card, a raider picks a suit that is an enemy of its neighbours' owners
      if(strat==='raider'&&recolouringRival(st,p)) v=pd.options.includes('Sword')?'Sword':pd.options[0]; }
    else if(pd.kind==='player'&&strat==='gsim'&&p===me&&pd.options.length>1){ v=trial(st,me,strat,pd.options); }
    else if(pd.kind==='player'){ v=pd.options.length?pd.options[0]:null; }
    else if(pd.kind==='confirm'&&strat==='gsim'&&p===me){ v=trial(st,me,strat,[true,false]); }
    else if(pd.kind==='confirm'){ v = (st.res&&st.res.kind==='reaction') ? true : (p===me); }
    else v=true;
    return v; }
  // Is the pending suit choice recolouring a card p doesn't own?
  function recolouringRival(st,p){ const pk=st.res&&st.res.sub&&st.res.sub.picked; if(!pk||!pk.length) return false; const t=E.top(st,pk[0]); return !!(t&&!st.cards[t].claimants.includes(p)); }
  // Answer every pending prompt the way this bot would. Returns the new state, or null if it got stuck.
  // With strats (a style per seat), each prompt is answered in the style of the player it is addressed to.
  function resolve(st,me,strat,strats){
    let g=0; while(st&&st.pending&&g++<16){ const pd=st.pending, who=strats&&strats[pd.player]!=null&&pd.player!==me?pd.player:me;
      const sty=who===me?strat:strats[who], v=sty==='genius'?geniusChoose(st,who):choose(st,who,sty==='genius'?'tactician':sty);
      const n=ap(st,{t:'answer',v}); if(!n) { const n2=ap(st,{t:'answer',v:pd.kind==='cell'?(pd.options[0]||null):v}); if(!n2) return null; st=n2; } else st=n; }
    if(st&&st.reveal) st=ap(st,{t:'closeReveal'}); return st; }
  // Answer a prompt by trying each option and keeping the one that scores best (a quick look ahead).
  function trial(st,me,strat,opts){ let best=opts[0],bv=-1e9; for(const o of opts){ const n=ap(st,{t:'answer',v:o}); if(!n) continue; const v=evalState(st,n,me,strat); if(v>bv){bv=v;best=o;} } return best; }
  // How much better st is than st0 for player p: own ◇ and ● gained, progress toward its archetype's goal,
  // minus what opponents gained. A player paid for War (Warcamp) values it like a warlord, whatever its style.
  let SAFETY=+(typeof process!=='undefined'&&process.env&&process.env.CS_SAFETY!=null?process.env.CS_SAFETY:0);   // off: measured, careful play is no stronger (51.6% vs 50.6% over 494 paired games), and it smothers War
  // The Lindworm (opts.worm): the chance its hoard wins, from its forecast against where the leader will end. A loss to it is
  // a loss for everyone, so every bot weighs it (WORM_W◇ of margin for a sure loss).
  const WORM_W=+(typeof process!=='undefined'&&process.env&&process.env.CS_WORMW!=null?process.env.CS_WORMW:14);
  function wormRisk(st){ if(!st.worm) return 0; if(st.wormWon) return 1; if(st.winner!=null) return 0;
    const T=+st.opts.target||52, lead=oppBest(st,-1), end=st.lastRound?lead:Math.max(T+3,lead); return 1/(1+Math.exp(-(E.wormForecast(st)-end)/4)); }
  function evalState(st0,st,p,strat){ if(strat==='gsim') return gEval(st,p)-gEval(st0,p);
    if(st.worm) return evalState0(st0,st,p,strat) - WORM_W*(wormRisk(st)-wormRisk(st0)); return evalState0(st0,st,p,strat); }
  // Sealed Commissions (opts.commissions): a bot works toward its own two letters. A fulfilled one is worth its ◇ (paid
  // when the seals break); one under way, a share that grows with the square of its progress, so the last step counts most.
  // Rivals' letters are sealed: the Genius credits each with COMM_GUESS◇, what a sealed letter paid on average in self-play.
  const COMM_W=+(typeof process!=='undefined'&&process.env&&process.env.CS_COMMW!=null?process.env.CS_COMMW:1), COMM_GUESS=2.5;
  function commEval(st,p){ if(!st.opts.commissions||st.sealsOpen||!COMM_W) return 0; let v=0;
    for(const c of E.commissionsOf(st,p)) v+= c.sealed?COMM_GUESS : c.done?c.value : 0.6*c.value*(c.have/c.need)*(c.have/c.need);
    return COMM_W*v; }
  // The City Folio: a claimed Rent card of p's with open ground beside it will bank 1◇ each time a rival builds there.
  // RENT_W◇ per open neighbour (two at most a card), so Charters and landlords are worth something before anyone pays.
  const RENT_W=+(typeof process!=='undefined'&&process.env&&process.env.CS_RENTW!=null?process.env.CS_RENTW:0.4);
  function rentPotential(st,p){ if(!RENT_W||!st.opts.city) return 0; let v=0;
    for(const k of E.kingdom(st,p)){ if(!E.isRent(st,k)) continue; v+=Math.min(2,E.n4(k).filter(x=>!E.top(st,x)).length); }
    return v; }
  function evalState0(st0,st,p,strat){
    const rem=6, g=profile(st,p);
    // Claudenspiel: SAFETY weighs the bot's own cards at risk of Overwhelm (CS_SAFETY in the simulator; 0 by default).
    let mine=(tot(st,p)-tot(st0,p)) + RENT_W*(rentPotential(st,p)-rentPotential(st0,p)) + 0.5*(E.income(st,p)-E.income(st0,p))*rem/3 + (goal(st,p)-goal(st0,p)) + SAFETY*(danger(st0,p)-danger(st,p)) + (commEval(st,p)-commEval(st0,p));
    if(g&&g.war&&strat!=='warlord') mine+=2*(ruinsBy(st,p)-ruinsBy(st0,p)) + 1*(pressure(st,p)-pressure(st0,p)) + 0.15*((st.players[p].reserve||0)-(st0.players[p].reserve||0));
    if(strat==='warlord') return mine + 3*(ruinsBy(st,p)-ruinsBy(st0,p)) + 1.5*(pressure(st,p)-pressure(st0,p)) + 0.25*((st.players[p].reserve||0)-(st0.players[p].reserve||0))
      - 0.5*(oppSum(st,p,tot)-oppSum(st0,p,tot));
    if(strat==='raider') return mine - 1.0*(oppSum(st,p,tot)-oppSum(st0,p,tot)) - 0.4*(oppSum(st,p,E.income)-oppSum(st0,p,E.income))*rem/3;
    return mine - 0.6*(oppBest(st,p)-oppBest(st0,p)); }
  // Try every possible claim and keep the best one, if any is worth it.
  function bestClaim(st,p,strat){ let best=null,bv=0.01; for(const k of E.claimOptions(st,p)){ const s=ap(st,{t:'claim',k}); if(!s) continue; const v=evalState(st,s,p,strat); if(v>bv){bv=v;best=s;} } return best; }
  // Use ready abilities. Greedy bots only use ●-for-◇ exchanges.
  function useAbilities(st,p,strat,stats){
    for(let pass=0;pass<3;pass++){ let used=false;
      for(const k of E.keys(st)){ if(!E.abilityReady(st,k)) continue; const d=E.def(st,E.top(st,k));
        if((strat==='greedy'||strat==='quick') && !(d.ability&&d.ability.kind==='exchange')) continue;
        const s=resolve(ap(st,{t:'ability',k}),p,strat); if(!s||s.pending) continue;
        if(strat!=='raider' && strat!=='warlord' && d.ability.kind!=='exchange' && evalState(st,s,p,strat) < (strat==='gsim'?0.05:-0.5)) continue;
        st=s; used=true; stats.abil[d.id]=(stats.abil[d.id]||0)+1; }
      if(!used) break; }
    return st; }
  // Where to put the Foundation: the space that scores best now, with open space around it to grow into,
  // and away from enemy-suit cards that count toward Overwhelming it.
  function placeFoundation(st,p,strat){ const u=st.players[p].foundationUid, L=E.legalCells(st,u); let best=null,bv=-1e9;
    const en=E.enemies(st,E.rawDef(st,u).suit);
    for(const k of Object.keys(L).slice(0,24)){ const s=resolve(ap(st,{t:'play',uid:u,k}),p,strat); if(!s) continue;
      const xy=E.XY(k); let open=0, foes=0;
      for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){ if(!dx&&!dy) continue; const t=E.top(s,E.K(xy[0]+dx,xy[1]+dy)); if(!t) open++; else if(en.includes(E.suitOf(s,t))) foes++; }
      const v=evalState(st,s,p,strat)+0.3*open-1.5*foes; if(v>bv){bv=v;best=s;} }
    return best; }
  // Discard 2, draw 1 while the hand holds two cards this archetype can't play (or one, in a hand of five or more).
  function swapDead(st,p,stats){ for(let i=0;i<2;i++){ const g=profile(st,p); if(!g||!g.weak) break; const ks=suitsFor(st,p,g);
      const hand=st.players[p].hand.filter(u=>E.rawDef(st,u).type!=='Foundation').sort((a,b)=>keepValue(st,p,a,g,ks)-keepValue(st,p,b,g,ks));
      const nDead=hand.filter(u=>dead(st,p,u,g)).length;
      if(hand.length<2||st.deck.length<3||!(nDead>=2||(nDead===1&&hand.length>=5))) break;
      const s=ap(st,{t:'swap',uids:hand.slice(0,2)}); if(!s) break; st=s; stats.swaps=(stats.swaps||0)+1; }
    return st; }
  // Out of meeples, a bot can no longer claim anything new. Instead of starting its turn it takes back the meeple on its
  // least valuable card when that card is cheap to give up, or after round 10 whatever it is worth (else it can stall for good).
  function reclaim(st,p){ const pl=st.players[p]; if(pl.meeples>0||!pl.foundationPlaced) return null; let best=null,bw=1e9;
    E.keys(st).forEach(k=>{ const u=E.top(st,k), c=st.cards[u]; if(!u||c.fixed||c.ascended||!c.claimants.includes(p)) return;
      const w=E.cardValue(st,k,p)+2*E.cardIncome(st,k); if(w<bw){bw=w;best=k;} });
    if(best==null) return null;
    const playable=pl.hand.filter(u=>!E.playBlock(st,p,u)).length;
    if(bw>3+(playable>=2?3:0)&&st.round<=10) return null;
    return ap(st,{t:'reclaim',k:best}); }
  function newStats(){ return {played:{},abil:{},left:[],inc:[]}; }
  // One whole bot turn for st.cur (strats[seat] = style): start, Foundation, abilities, then up to 6 best plays
  // (each with its best claim), dead cards swapped away, then end. A turn already started is carried on from where it is.
  // ● available includes Reserves (Warcamp).
  function turn(st,stats,strats){ const p=st.cur, strat=strats[p];
    if(strat==='genius') return geniusTurn(st,stats,strats);
    if(!(st.turn&&st.turn.started)){ const r=reclaim(st,p); if(r){ stats.reclaims=(stats.reclaims||0)+1; return r; } }
    let s0=st.turn&&st.turn.started?st:ap(st,{t:'startTurn'}); if(!s0) return null; st=mainPhase(s0,p,strat,stats);
    stats.left.push(st.players[p].ap); stats.inc.push(E.income(st,p));
    let e=ap(st,{t:'endTurn'}); if(e&&e.pending) e=resolve(e,p,strat); if(e) st=e; else return null;
    return st; }
  // The body of a started turn, up to (not including) endTurn: Foundation, abilities, up to 6 best plays (each with
  // its best claim), a last claim, abilities again, dead cards swapped away.
  // 'quick' (the Genius's model of its opponents) looks at fewer spaces; 'gsim' (the Genius thinking) at more, and it
  // plays anything that helps, since ● left at the end of a turn is lost anyway.
  function mainPhase(st,p,strat,stats){ const pl=()=>st.players[p], gs=strat==='gsim', cells=strat==='quick'?8:gs?16:14;
    st=marketDraws(st,p); st=burnCard(st,p,strat,stats);
    if(st.worm&&wormRisk(st)>0.4) st=strikeWorm(st,p,strat,stats);   // the Lindworm close to winning: strike before building
    if(!pl().foundationPlaced){ const s=placeFoundation(st,p,strat); if(s) st=s; }
    if(strat!=='greedy'&&strat!=='quick') st=useAbilities(st,p,strat,stats);
    for(let it=0; it<6; it++){ let best=null,bv=gs?0.05:0.5; const cash=E.funds(pl());
      for(const u of pl().hand){ const d=st.defs[st.cards[u].def]; if(E.playBlock(st,p,u)) continue;
        if(!E.needsPlacement(d)){ if((E.isFree(st,u)?0:+d.cost)>cash) continue; let s=resolve(ap(st,{t:'cast',uid:u}),p,strat); if(!s||s.pending) continue; const v=evalState(st,s,p,strat)+(gs?0:0.8-0.12*d.cost); if(v>bv){bv=v;best={s,u,d}} continue; }
        const L=E.legalCells(st,u); let ks=Object.keys(L).filter(k=>L[k]<=cash);
        if((d.mods||{}).tenant) ks=ks.filter(k=>E.rentsAt(st,k,p).length).concat(ks.filter(k=>!E.rentsAt(st,k,p).length));   // a tenant looks beside the landlords first
        ks=ks.slice(0,cells);
        for(const k of ks){ let s=resolve(ap(st,{t:'play',uid:u,k}),p,strat); if(!s||s.pending) continue; const c=st.turn.claimed?s:(bestClaim(s,p,strat)||s); const v=evalState(st,c,p,strat)-(gs?0:0.12*L[k])+(d.type==='Grounds'&&(!gs||RACE.grounds)?groundsWorth(st,c,p)*(gs?RACE.grounds:1):0); if(v>bv){bv=v;best={s,u,d,k}} } }
      if(!best) break; st=best.s; stats.played[best.d.id]=(stats.played[best.d.id]||0)+1;
      if(!st.turn.claimed){ const c=bestClaim(st,p,strat); if(c) st=c; } }
    if(!st.turn.claimed){ const c=bestClaim(st,p,strat); if(c) st=c; }
    if(strat!=='greedy'&&strat!=='quick') st=useAbilities(st,p,strat,stats); else st=useAbilities(st,p,'greedy',stats);
    st=burnCard(st,p,strat,stats); st=buyClaim(st,p,strat,stats); st=contestCard(st,p,strat,stats); st=strikeWorm(st,p,strat,stats);
    return swapDead(st,p,stats); }
  // Claudenspiel: what laying a Grounds card does, which the ◇-and-● scoring can't see: Marsh shelters the bot's own cards
  // that are close to Overwhelm, Battlefield exposes rivals' cards, Crossroads opens cheap spaces next to its own.
  function groundsWorth(st0,st,p){ return GROUNDS_W*((danger(st0,p)-danger(st,p)) + 0.6*(pressure(st,p)-pressure(st0,p)) + newGrounds(st,p)); }
  // Claudenspiel 1.0: Library, Barrow and Shrine pay off later, so value them by the bot's own cards beside them:
  // a Library is a draw for each future build there, a Barrow pays a Cryptkeeper's burials, a Shrine shelters claims from contest.
  function newGrounds(st,p){ const k=st.turn&&st.turn.lastKey, u=k&&E.top(st,k); if(!u) return 0; const m=E.rawDef(st,u).mods||{};
    const mine=E.n4(k).filter(x=>{const t=E.top(st,x); return t&&st.cards[t].claimants.indexOf(p)>=0;}).length;
    const open=E.n4(k).filter(x=>!E.top(st,x)).length; let v=0;
    if(m.libraryDraw) v+=0.5*Math.min(2,open)+0.2*mine;
    if(m.barrowVP) v+=(st.players[p].arch==='Cryptkeeper'?1.2:0.3)*mine;
    if(m.peace&&st.opts.contest) v+=0.7*mine;
    return v; }
  let GROUNDS_W=+(typeof process!=='undefined'&&process.env&&process.env.CS_GROUNDS!=null?process.env.CS_GROUNDS:1);
  // The market: take a face-up card worth keeping (by the archetype's keep value), else draw blind. Done first, for options.
  let MARKET_BAR=+(typeof process!=='undefined'&&process.env&&process.env.CS_MARKETBAR!=null?process.env.CS_MARKETBAR:1.8);
  function marketDraws(st,p){ let g=0; while(st.opts.market&&st.turn&&st.turn.toDraw>0&&g++<6){ const pr=profile(st,p), ks=suitsFor(st,p,pr);
      let best=null,bv=MARKET_BAR; (st.market||[]).forEach(u=>{ const v=keepValue(st,p,u,pr,ks)+(E.playBlock(st,p,u)?-9:0); if(v>bv){bv=v;best=u;} });
      const s=ap(st,{t:'draw',from:best||'deck'}); if(!s) break; st=s; } return st; }
  // Burn (opts.burn): try burning each card in hand (a Bone under each card of the Kingdom, a Sceptre followed by its best
  // claim) and keep the best, if it beats what the card is worth kept. ● and cards in hand count by rough exchange rates
  // (6● bank for 1◇; a card in hand is worth about 0.6◇ of pace), since the score alone can't see them.
  // A burn that buries or wards is tried on each card of the Kingdom (most valuable first for a ward); one that claims again
  // is followed by its best claim.
  function burnTries(st,p,u){ if(!E.burnNeedsCell(st,u)) return [{t:'burn',uid:u}]; let ks=E.kingdom(st,p);
    if(E.burnSteps(st,u).some(x=>x.k==='ward')) ks=ks.filter(k=>!st.cards[E.top(st,k)].ruined).sort((a,b)=>E.cardValue(st,b,p)-E.cardValue(st,a,p));
    return ks.slice(0,8).map(k=>({t:'burn',uid:u,k})); }
  function reclaims(st,u){ return E.burnSteps(st,u).some(x=>x.k==='reclaim'); }
  let BURN_KEEP=+(typeof process!=='undefined'&&process.env&&process.env.CS_BURNKEEP!=null?process.env.CS_BURNKEEP:0.5);
  function burnCard(st,p,strat,stats){ if(!st.opts.burn||!st.turn||!st.turn.started||st.turn.burned||st.pending||st.res) return st;
    const pr=profile(st,p), ks=suitsFor(st,p,pr), pl=st.players[p]; let best=null,bv=0.3;
    // Per-card burns: a meeple, a discount and a ward are worth something the score can't see yet.
    const wardV=(s)=>{ let v=0; if(s.wards) for(const u in s.wards) if(!(st.wards&&st.wards[u]!=null)){ const k=E.keys(s).find(x=>E.top(s,x)===u); if(k) v+=0.12*E.cardValue(s,k,p); } return v; };
    const worth=(s)=>evalState(st,s,p,strat)+(strat==='gsim'?0:0.15*((s.players[p].ap||0)-(pl.ap||0))+0.6*(s.players[p].hand.length-pl.hand.length+1)+0.8*(s.players[p].meeples-pl.meeples)+0.12*((s.turn&&s.turn.cheap)||0)+wardV(s));
    for(const u of pl.hand){ const d=E.rawDef(st,u); if(d.type==='Foundation') continue; const kv=BURN_KEEP*keepValue(st,p,u,pr,ks);
      const tries=burnTries(st,p,u);
      for(const a of tries){ let s=ap(st,a); if(!s) continue; if(s.pending) s=resolve(s,p,strat); if(!s||s.pending) continue;
        if(reclaims(st,u)){ const c=bestClaim(s,p,strat); if(!c) continue; s=c; }
        const v=worth(s)-kv; if(v>bv){bv=v;best={s,d};} } }
    if(!best) return st; stats.burned=stats.burned||{}; stats.burned[best.d.id]=(stats.burned[best.d.id]||0)+1; return best.s; }
  // Contest (opts.contest): take a rival's card when the swing beats what the ● would bank (8● ≈ 1.3◇).
  function contestCard(st,p,strat,stats){ let best=null,bv=strat==='gsim'?1:1.3;
    E.contestOptions(st,p).forEach(k=>{ const s=ap(st,{t:'contest',k}); if(!s) return; const v=evalState(st,s,p,strat); if(v>bv){bv=v;best=s;} });
    if(!best) return st; stats.contested=(stats.contested||0)+1; return best; }
  // The Lindworm: strike when the lower risk (and the Slayer's Laurel) beats what the 8● would bank.
  function strikeWorm(st,p,strat,stats){ if(!st.worm||!st.turn||st.turn.struck||(st.players[p].ap||0)<E.STRIKE_PRICE) return st;
    const s=ap(st,{t:'strike'}); if(!s) return st; const bar=strat==='gsim'?0.3:(st.opts.banking?1.0:0.2);
    if(evalState(st,s,p,strat)>bar){ stats.struck=(stats.struck||0)+1; return s; } return st; }
  // Claudenspiel: pay for a second claim when the best claim is worth more than the ● would bank (10● ≈ 1.7◇).
  function buyClaim(st,p,strat,stats){ if(!st.opts.buyClaim||!st.turn.claimed||st.turn.boughtClaim) return st;
    const s=ap(st,{t:'buyClaim'}); if(!s) return st; const c=bestClaim(s,p,strat); if(!c) return st;
    const bar=strat==='gsim'?1:(st.opts.banking?1.7:0.5);
    if(evalState(st,c,p,strat)>bar){ stats.bought=(stats.bought||0)+1; return c; } return st; }

  // The rest of the current player's turn as a list of actions, for replaying one at a time (single player).
  // It ends with endTurn and any answers given right after it; replay stops early at a prompt meant for someone else.
  // ---- The Genius ----
  // The strongest fair player: it never looks at anything a player at the table couldn't see. Every decision starts
  // from E.redact (its own hand, the board, the discard pile; other hands and the deck order hidden), and the hidden
  // cards are filled in at random from the cards it hasn't seen, several times over ("worlds"). In those imagined
  // worlds it:
  //   1. lists its opening moves (every card at every space with its best claim, every ability, every claim) and keeps
  //      the best few, plus its plain best line;
  //   2. plays each one out to the end of its turn, thinking in 'gsim' (each prompt answered by trying every option);
  //   3. lets every opponent reply with a full turn of its own ('quick', an archetype-aware greedy model), in each world;
  //   4. scores where that leaves the race (gEval) and keeps the line that does best on average.
  // It then plays that line up to the first moment it learns something new (a draw, a revealed card, a prompt for
  // someone else) and thinks again from the real game. KBots.GENIUS sets how many worlds, lines and milliseconds it uses.
  // 0.7: the Genius plays its imagined lines like a tactician and judges them the tactician's way ('diff'): measured +10 points
  // over a tactician in paired 2-player games, where the race model ('race', 'gsim') had fallen behind under Claudenspiel's rules.
  const GENIUS={ worlds:3, lines:5, budget:1500, depth:1, policy:'tactician', opp:'quick', judge:'diff' };
  const now=()=>Date.now();
  // A small seeded random generator, so a decision is repeatable (seeded from what the player can see).
  function rng(seed){ let a=seed>>>0||1; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
  function seedOf(st,p){ let h=2166136261; const s=st.round+'|'+st.cur+'|'+p+'|'+st.log.length+'|'+E.keys(st).join(';')+'|'+st.players[p].hand.join(','); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
  // One imagined world for player p: what p can see (E.redact), with every hidden card replaced by a random card it
  // hasn't seen (the library, minus the board, the discard pile and its own hand), and a fresh random seed.
  function determinize(st0,p,R){
    const st=E.redact(st0,p); st.log=[]; st.sharedDefs=true; delete st._botLog; delete st.hsMoves;
    const left={}; Object.keys(st.defs).forEach(id=>{ const d=st.defs[id]; if(d.type==='Foundation'||d.type==='Hidden') return; left[id]=(left[id]||0)+(+d.copies||0); });
    Object.keys(st.cards).forEach(u=>{ const id=st.cards[u].def; if(left[id]) left[id]--; });
    const pool=[]; Object.keys(left).forEach(id=>{ for(let i=0;i<left[id];i++) pool.push(id); });
    for(let i=pool.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); const t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
    const ids=Object.keys(left), pick=()=>pool.length?pool.pop():ids[Math.floor(R()*ids.length)];
    Object.keys(st.cards).forEach(u=>{ if(st.defs[st.cards[u].def]&&st.defs[st.cards[u].def].type==='Hidden') st.cards[u].def=pick(); });
    st.deck=st.deck.map((_,i)=>{ const u='w'+i; st.cards[u]={uid:u,def:pick(),suit:null,ruined:false,overwhelmed:false,claimants:[],tokens:0,copyOf:null,prevClaimants:null,fixed:false}; return u; });
    if(st.worm){ const d=st.worm.deck; for(let i=d.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); const t=d[i]; d[i]=d[j]; d[j]=t; } }
    st.seed=1+Math.floor(R()*2147483000);
    return st; }
  // ◇ the player could lose: its cards one enemy away from being Overwhelmed (its Foundation most of all).
  function danger(st,q){ let d=0; E.kingdom(st,q).forEach(k=>{ const oc=E.overwhelmCount(st,k); if(!oc||!oc.th) return; const u=E.top(st,k), c=st.cards[u];
      const w=c.fixed?15:E.cardValue(st,k,q)+2*E.cardIncome(st,k); if(oc.n>=oc.th-1) d+=0.5*w; else if(oc.n>=oc.th-2) d+=0.15*w; }); return d; }
  // How good st is for p: its chance of winning the race to the target, in percent. Fitted on bot self-play (see
  // README, "The Genius"): a player scores about 6◇ a turn plus 0.8◇ for each playable card in hand (up to 6), and
  // ● per turn makes no measurable difference, since one claim a turn is the real limit. So each player needs
  // (target − ◇) / pace more turns; counting seats in turn order, the player due to get there first is most likely to
  // win: chance ∝ e^(−0.24 × seat-turns). A player's ◇ is adjusted for what the score doesn't show yet: cards held
  // toward its archetype's goal, cards at risk of Overwhelm, War pressure (Warcamp) and Reserves.
  const RACE={ base:6, perCard:0.8, cap:3, perInc:0, lambda:0.24, goalW:0.5, dangerW:1, afford:0.5, bank:0, grounds:0 };
  function gEval(st,p){
    if(st.winner!=null) return st.winner===p?100:0;
    if(st.players[p].out) return 0;
    const sc=E.scores(st), T=+st.opts.target||52, N=st.players.length; let lead=0; sc.forEach((s,i)=>{ if(!st.players[i].out) lead=Math.max(lead,s.total); });
    const soon=Math.min(1,Math.max(0.25,(T-lead)/14));
    let Z=0, mine=0;
    st.players.forEach((pl,q)=>{ if(pl.out) return; const g=profile(st,q);
      // Banking: the player whose turn it is will bank its unspent ● (RACE.bank: whether the Genius counts that).
      const banked=RACE.bank&&q===st.cur&&st.opts.banking&&st.turn&&st.turn.started ? Math.min(E.BANK_MAX,Math.floor((pl.ap||0)/E.BANK_RATE)) : 0;
      const s=sc[q].total + commEval(st,q) + banked + soon*RACE.goalW*goal(st,q) - RACE.dangerW*danger(st,q) + (g&&g.war?0.5*soon*pressure(st,q):0) + 0.15*(pl.reserve||0);
      // Cards it can play and pay for next turn (its ● per turn plus Reserves): with none, it stalls.
      const cash=E.income(st,q)+(pl.reserve||0), cards=pl.hand.filter(u=>!E.playBlock(st,q,u)&&(+E.rawDef(st,u).cost||0)<=cash).length;
      const pace=(RACE.base*(cards||!RACE.afford?1:RACE.afford)+RACE.perCard*Math.min(cards,RACE.cap)+RACE.perInc*Math.min(E.income(st,q),30))*(pl.meeples>0?1:0.6);
      const tau=Math.max(0,T-s)/pace*N + (q-st.cur+N)%N, z=Math.exp(-RACE.lambda*tau); Z+=z; if(q===p) mine=z; });
    return Z?100*mine/Z*(1-wormRisk(st)):0; }
  // Finish p's turn in an imagined world (if it is still p's turn), then let everyone else take theirs; score the
  // position when p's next turn comes round, or the win or loss if the game ends first.
  // How the Genius judges a position: 'race' (gEval, its fitted win chance) or 'diff' (the tactician's measure: own ◇ and
  // ● per turn against the strongest rival's). GENIUS.policy plays out its own lines, GENIUS.opp imagines its rivals.
  function diffEval(st,p){ if(st.winner!=null) return st.winner===p?1000:-1000; if(st.worm) return diffEval0(st,p)-2*WORM_W*wormRisk(st); return diffEval0(st,p); }
  function diffEval0(st,p){ const sc=E.scores(st), v=q=>sc[q].total+E.income(st,q)+goal(st,q)+commEval(st,q);
    let mx=-1e9; st.players.forEach((q,i)=>{ if(i!==p&&!q.out) mx=Math.max(mx,v(i)); }); return v(p)-(mx>-1e9?mx:0); }
  function judge(st,p){ return GENIUS.judge==='diff'?diffEval(st,p):gEval(st,p); }
  function rollout(s,p){ const pol=GENIUS.policy, strats=s.players.map((_,i)=>i===p?pol:GENIUS.opp), stats=newStats(); let g=0;
    if(s.pending) s=resolve(s,p,pol,strats);
    if(s&&s.winner==null&&s.cur===p){ if(!(s.turn&&s.turn.started)) s=ap(s,{t:'startTurn'})||s;
      s=mainPhase(s,p,pol,stats); let e=ap(s,{t:'endTurn'}); if(e&&e.pending) e=resolve(e,p,pol,strats); if(e) s=e; }
    const others=()=>{ while(s&&s.winner==null&&s.cur!==p&&g++<40){ if(s.pending){ s=resolve(s,s.cur,GENIUS.opp,strats); continue; } if(s.reveal){ s=ap(s,{t:'closeReveal'})||s; continue; } s=turn(s,stats,strats); } };
    others();
    // Deeper: its own next turns too (played quickly), each followed by everyone else's.
    for(let d=2;d<=GENIUS.depth&&s&&s.winner==null&&s.cur===p;d++){ const q=strats.slice(); q[p]='quick'; s=turn(s,stats,q); if(s&&s.pending) s=resolve(s,s.cur,'quick',strats); others(); }
    return s?judge(s,p):0; }
  // Replay a line of actions in another world, as far as it still applies there.
  function replay(s,acts){ for(const a of acts){ const n=ap(s,a); if(!n) break; s=n; } return s; }
  // Opening moves from w (p's turn under way, nothing pending), best first, one state each.
  function openings(w,p){ const out=[], add=(s,key)=>{ if(s&&!s.pending) out.push({s,key,v:judge(s,p)}); }, pl=w.players[p], pol=GENIUS.policy;
    add(w,'line');
    if(!pl.foundationPlaced){ const u=pl.foundationUid, L=E.legalCells(w,u); Object.keys(L).slice(0,24).forEach(k=>add(resolve(ap(w,{t:'play',uid:u,k}),p,pol),'F'+k)); }
    else { const cash=E.funds(pl);
      pl.hand.forEach(u=>{ const d=E.rawDef(w,u); if(E.playBlock(w,p,u)) return;
        if(!E.needsPlacement(d)){ if((E.isFree(w,u)?0:+d.cost)<=cash) add(resolve(ap(w,{t:'cast',uid:u}),p,pol),u); return; }
        const L=E.legalCells(w,u); Object.keys(L).filter(k=>L[k]<=cash).slice(0,24).forEach(k=>{ const s=resolve(ap(w,{t:'play',uid:u,k}),p,pol); if(!s||s.pending) return; add(s.turn.claimed?s:(bestClaim(s,p,pol)||s),u); }); });
      E.keys(w).forEach(k=>{ if(E.abilityReady(w,k)) add(resolve(ap(w,{t:'ability',k}),p,pol),'A'+k); });
      E.claimOptions(w,p).forEach(k=>add(ap(w,{t:'claim',k}),'C'+k));
      const bw=ap(w,{t:'buyClaim'}); if(bw) E.claimOptions(bw,p).forEach(k=>add(ap(bw,{t:'claim',k}),'B'+k));
      // Second-edition trials: each market card taken first, and each card burned first, are openings too.
      if(w.opts.market&&w.turn.toDraw>0) (w.market||[]).concat(['deck']).forEach(u=>add(ap(w,{t:'draw',from:u}),'D'+u));
      if(w.opts.burn&&!w.turn.burned) pl.hand.forEach(u=>{ const d=E.rawDef(w,u); if(d.type==='Foundation') return;
        burnTries(w,p,u).forEach(a=>{ let s=ap(w,a); if(s&&s.pending) s=resolve(s,p,pol); if(s&&reclaims(w,u)) s=bestClaim(s,p,pol); add(s,'X'+u); }); }); }
    out.sort((a,b)=>b.v-a.v); const seen={}, keep=[];
    for(const o of out){ if((seen[o.key]||0)>=2&&o.key!=='line') continue; seen[o.key]=(seen[o.key]||0)+1; keep.push(o); if(keep.length>=GENIUS.lines) break; }
    if(!keep.some(o=>o.key==='line')) keep.push(out.find(o=>o.key==='line'));
    return keep; }
  // The part of a line to play now: up to the first thing p learns (a draw, a reveal) or a prompt for someone else.
  function prefix(w,p,acts){ const out=[]; let s=w;
    for(const a of acts){ if(a.t==='answer'&&!(s.pending&&s.pending.player===p)) break;
      const before=s.deck.length, hand=s.players[p].hand.slice(), n=ap(s,a); if(!n) break; out.push(a); s=n;
      if(a.t==='endTurn'||a.t==='reclaim') { if(!(s.pending&&s.pending.player===p)) break; continue; }
      if(s.deck.length<before||(s.reveal&&s.reveal.to===p)||s.players[p].hand.some(u=>!hand.includes(u))) break; }
    return out; }
  // The Genius's candidate whole turns from w0 (its turn under way, nothing pending): each opening played on like a tactician.
  function mainLines(w0,p){ const stats=newStats(); return openings(w0,p).map(o=>{ let s=mainPhase(o.s,p,GENIUS.policy,stats), e=ap(s,{t:'endTurn'}); if(e&&e.pending) e=resolve(e,p,GENIUS.policy); return (e||s)._botLog||[]; }); }
  // The Genius's next actions in the real game st0 (its turn, nothing pending).
  function geniusDecide(st0,p){ const t0=now(), R=rng(seedOf(st0,p)), W=[]; for(let i=0;i<GENIUS.worlds;i++) W.push(determinize(st0,p,R));
    const w0=Object.assign({},W[0],{_botLog:[]}), pl=w0.players[p]; let lines;
    if(!(w0.turn&&w0.turn.started)){
      lines=[[{t:'startTurn'}]];
      if(pl.meeples===0&&pl.foundationPlaced) E.kingdom(w0,p).map(k=>({k,c:w0.cards[E.top(w0,k)]})).filter(o=>!o.c.fixed&&!o.c.ascended)
        .map(o=>({k:o.k,w:E.cardValue(w0,o.k,p)+2*E.cardIncome(w0,o.k)})).sort((a,b)=>a.w-b.w).slice(0,2).forEach(o=>lines.push([{t:'reclaim',k:o.k}]));
      if(lines.length===1) return lines[0]; }
    else lines=mainLines(w0,p);
    const tot=lines.map(()=>0); let done=0;
    for(let i=0;i<W.length;i++){ if(i>0&&now()-t0>GENIUS.budget) break;
      lines.forEach((acts,j)=>{ tot[j]+=rollout(replay(W[i],acts),p); }); done++; }
    let best=0; tot.forEach((v,j)=>{ if(v>tot[best]) best=j; });
    if(GENIUS.debug) GENIUS.debug({lines,values:tot.map(v=>v/done),best,worlds:done,ms:now()-t0});
    const out=prefix(W[0],p,lines[best]);
    return out.length?out:[{t:w0.turn&&w0.turn.started?'endTurn':'startTurn'}]; }
  // The Genius's answer to a prompt addressed to it, tried in imagined worlds (a choice of several cards falls back
  // to keeping what its archetype needs).
  function geniusChoose(st0,p){ const pd=st0.pending; let opts=null;
    if(pd.kind==='cell') opts=pd.options.concat(pd.optional?[null]:[]);
    else if(pd.kind==='suit'||pd.kind==='player') opts=pd.options;
    else if(pd.kind==='confirm') opts=[true,false];
    else if(pd.kind==='hand'&&pd.count===1&&(pd.options||[]).length<=10) opts=pd.options.map(u=>[u]);
    if(!opts||opts.length<2||opts.length>16) return choose(st0,p,'tactician');
    const R=rng(seedOf(st0,p)), tot=opts.map(()=>0), ok=opts.map(()=>0);
    for(let i=0;i<GENIUS.worlds;i++){ const w=determinize(st0,p,R); if(!w.pending) break;
      opts.forEach((o,j)=>{ let n=ap(w,{t:'answer',v:o}); if(!n) return; n=resolve(n,p,'gsim'); if(!n) return; tot[j]+=gEval(n,p); ok[j]++; }); }
    let best=-1; opts.forEach((o,j)=>{ if(ok[j]&&(best<0||tot[j]/ok[j]>tot[best]/ok[best])) best=j; });
    return best<0?choose(st0,p,'tactician'):opts[best]; }
  // A whole Genius turn in the real game (the simulator): decide, play the part it is sure of, look again.
  function geniusTurn(st,stats,strats){ const p=st.cur; let g=0;
    while(st&&st.winner==null&&st.cur===p&&g++<80){
      if(st.pending){ st=resolve(st,p,'genius',strats); continue; }
      if(st.reveal){ st=ap(st,{t:'closeReveal'})||st; if(st.reveal) break; continue; }
      let moved=false;
      for(const a of geniusDecide(st,p)){ const n=ap(st,a); if(!n) break; st=n; moved=true;
        if(a.t==='play'||a.t==='cast'){ const id=st.cards[a.uid]&&st.cards[a.uid].def; if(id) stats.played[id]=(stats.played[id]||0)+1; }
        if(a.t==='ability'){ const u=E.top(st,a.k), id=u&&st.cards[u].def; if(id) stats.abil[id]=(stats.abil[id]||0)+1; }
        if(st.cur!==p||st.pending) break; }
      if(!moved){ const n=ap(st,{t:st.turn&&st.turn.started?'endTurn':'startTurn'}); if(!n) return null; st=n; } }
    return st; }

  // Counsel: the Genius's advice to seat p, whose turn it is (started, nothing pending). It thinks exactly as it does
  // for itself, from p's fair view (hidden cards guessed), and returns what to do now and why:
  // { now: the actions to take before the next draw, line: the whole planned turn, rest: whether it goes on after a draw,
  //   value: its expected race margin (◇ against the best rival, by its rollouts), alt: { acts, value } its next-best idea,
  //   gain: { vp, inc, cards, meeples, rival: { i, vp, inc } } this turn in its imagined game, world: that game }.
  function advise(st0,p){
    if(!st0||st0.winner!=null||st0.cur!==p||!(st0.turn&&st0.turn.started)||st0.pending||st0.res) return null;
    let info=null; const old=GENIUS.debug; GENIUS.debug=x=>{info=x;};
    let now; try{ now=geniusDecide(st0,p); } finally{ GENIUS.debug=old; }
    if(!info) return { now, line: now, rest: false, value: null, alt: null, gain: null, world: null };
    const w=determinize(st0,p,rng(seedOf(st0,p))), line=info.lines[info.best]||now;
    // Its next-best idea: the best line that is a different plan, not the same moves in another order (which ends level).
    const head=acts=>JSON.stringify((acts||[]).filter(a=>a.t!=='answer'&&a.t!=='endTurn').map(a=>JSON.stringify(a)).sort()), h0=head(line);
    let alt=null; info.values.forEach((v,j)=>{ if(j!==info.best&&head(info.lines[j])!==h0&&(!alt||v>alt.value)) alt={acts:info.lines[j],value:v}; });
    // What the line does this turn, in the imagined game: up to and through the end of the turn.
    const s0=E.scores(w), inc0=E.income(w,p), hand0=w.players[p].hand.length, meep0=w.players[p].meeples; let s=w;
    for(const a of line){ const n=ap(s,a); if(!n) break; s=n; if(a.t==='endTurn') break; }
    let g=0; while(s.pending&&s.pending.player===p&&g++<8){ const n=resolve(s,p,'gsim'); if(!n||n===s) break; s=n; }
    const sc=E.scores(s); let rival=null;
    s.players.forEach((q,i)=>{ if(i===p||q.out) return; const dv=sc[i].total-s0[i].total, di=E.income(s,i)-E.income(w,i); if((dv<0||di<0)&&(!rival||dv+di/2<rival.vp+rival.inc/2)) rival={i,vp:dv,inc:di}; });
    const gain={ vp: sc[p].total-s0[p].total, inc: E.income(s,p)-inc0, cards: s.players[p].hand.length-hand0, meeples: s.players[p].meeples-meep0, rival };
    const cut=line.filter(a=>a.t!=='endTurn').length;
    return { now, line, rest: now.filter(a=>a.t!=='endTurn').length<cut, value: info.values[info.best], alt, gain, worlds: info.worlds, world: w }; }

  // Hindsight (Claudenspiel): after the game, the Genius looks back at one of p's turns. st0 is the position when the
  // turn began (started, nothing pending), acts what p actually did, up to the end of the turn. Its own candidate turns
  // and p's are played out in the same imagined worlds (p's fair view, as counsel), with the same rollouts, so the two
  // values compare. Where p's moves stop applying in an imagined world (a card drawn for real isn't there), the rest of
  // the turn is played as the Genius would. Returns { worlds, won, lost ([the Genius's, p's] imagined wins and losses), mine, best, gap, line, acts, same, world, gain, gainMine } or null.
  function hindsight(st0,p,acts,worlds){
    if(!st0||st0.winner!=null||st0.cur!==p||!(st0.turn&&st0.turn.started)||st0.pending||st0.res) return null;
    const R=rng(seedOf(st0,p)^0x5bd1e995), W=[]; for(let i=0;i<(worlds||GENIUS.worlds+1);i++) W.push(determinize(st0,p,R));
    const w0=Object.assign({},W[0],{_botLog:[]}), cut=[]; for(const a of acts){ cut.push(a); if(a.t==='endTurn') break; }
    const lines=mainLines(w0,p).filter(l=>l&&l.length); lines.push(cut); const me=lines.length-1, tot=lines.map(()=>0);
    const won=lines.map(()=>0), lost=lines.map(()=>0);
    W.forEach(w=>lines.forEach((l,j)=>{ const r=rollout(replay(w,l),p); tot[j]+=r; if(r>=999) won[j]++; if(r<=-999) lost[j]++; }));
    let best=0; for(let j=0;j<me;j++) if(tot[j]>tot[best]) best=j;
    const v=tot.map(x=>x/W.length), key=l=>l.filter(a=>a.t!=='endTurn').map(a=>JSON.stringify([a.t,a.uid||null,a.k||null,a.v===undefined?null:a.v])).join('|');
    // The turn p could see before its first draw: if the Genius would have begun the same way, it isn't a different plan.
    const before=l=>key(prefix(W[0],p,l)), same=me===0||before(lines[best])===before(cut)||v[best]<=v[me];
    const gainOf=(l,s)=>{ const s0=E.scores(s), i0=E.income(s,p); for(const a of l){ const n=ap(s,a); if(!n) break; s=n; if(a.t==='endTurn') break; } return { vp:E.scores(s)[p].total-s0[p].total, inc:E.income(s,p)-i0 }; };
    const b=same?me:best; return { worlds:W.length, won:[won[b],won[me]], lost:[lost[b],lost[me]], mine:v[me], best:Math.max(v[best],v[me]), gnow:prefix(W[0],p,same?cut:lines[best]), gap:Math.max(0,v[best]-v[me]), line:same?cut:lines[best], acts:cut, same, world:W[0], gain:gainOf(same?cut:lines[best],W[0]), gainMine:gainOf(cut,st0) }; }

  function plan(st0,style){
    if(style==='genius') return geniusDecide(st0,st0.cur);
    const st=Object.assign({},st0,{_botLog:[]}), end=turn(st,newStats(),st0.players.map(()=>style));
    return end&&end._botLog.length ? end._botLog : [{t:st0.turn&&st0.turn.started?'endTurn':'startTurn'}]; }

  return { STYLES: ['greedy', 'tactician', 'raider', 'warlord', 'genius'], GENIUS: GENIUS, wormRisk: wormRisk, RACE: RACE, plan: plan, choose: choose, resolve: resolve, turn: turn, newStats: newStats, evalState: evalState,
    profile: profile, goal: goal, keepValue: keepValue, determinize: determinize, gEval: gEval, advise: advise, hindsight: hindsight };
})();
if (typeof module !== 'undefined') module.exports = KBots;
