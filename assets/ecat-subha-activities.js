// ---------- QUESTION BANK (WBBSE, CISCE, CBSE PCM, 1–8, ECAT) ----------
    const QUESTIONS = [
      { b:"WBBSE", band:"9-12", sub:"Physical Sci", q:"SI unit of electric charge:", a:["Coulomb (C)","Volt (V)","Ampere (A)","Ohm (Ω)"], c:0, n:"Q = I × t, in Coulombs (C)." },
      { b:"WBBSE", band:"9-12", sub:"Physical Sci", q:"Boyle's Law at constant temperature:", a:["P ∝ 1/V","P ∝ V","V ∝ T","P ∝ T"], c:0, n:"PV = constant." },
      { b:"WBBSE", band:"9-12", sub:"Physical Sci", q:"Lens used to correct Myopia:", a:["Concave lens","Convex lens","Cylindrical","Bifocal"], c:0, n:"Diverging lens shifts image to retina." },
      { b:"WBBSE", band:"9-12", sub:"Life Sci", q:"Mendel's monohybrid phenotypic ratio:", a:["3 : 1","1 : 2 : 1","9 : 3 : 3 : 1","1 : 1"], c:0, n:"Dominant : Recessive = 3 : 1." },
      { b:"WBBSE", band:"9-12", sub:"History", q:"Founder of Brahmo Samaj (1828):", a:["Raja Rammohan Roy","Swami Vivekananda","Vidyasagar","Bankim Chandra"], c:0, n:"Founded in Kolkata." },
      { b:"WBBSE", band:"9-12", sub:"Geography", q:"Highest peak in West Bengal:", a:["Sandakphu","Darjeeling Peak","Susunia","Ajodhya"], c:0, n:"On the Singalila Ridge (~3,636 m)." },
      { b:"WBBSE", band:"6-8", sub:"Geography", q:"Sundarbans is famous for:", a:["Mangroves & Royal Bengal Tiger","Tea gardens","Coal mines","Sand dunes"], c:0, n:"Largest mangrove delta." },
      { b:"WBBSE", band:"1-5", sub:"GK", q:"Capital of West Bengal:", a:["Kolkata","Howrah","Siliguri","Asansol"], c:0, n:"Kolkata is the capital." },

      { b:"CISCE", band:"9-12", sub:"Physics", q:"Kirchhoff's Voltage Law conserves:", a:["Energy","Charge","Momentum","Mass"], c:0, n:"Sum of voltages in a closed loop is zero." },
      { b:"CISCE", band:"9-12", sub:"Physics", q:"SI unit of self-inductance:", a:["Henry (H)","Tesla (T)","Weber (Wb)","Farad (F)"], c:0, n:"Measured in Henry." },
      { b:"CISCE", band:"9-12", sub:"Chemistry", q:"Molecular formula of Benzene:", a:["C₆H₆","C₆H₁₂","C₆H₁₄","C₅H₆"], c:0, n:"Aromatic 6-carbon ring." },
      { b:"CISCE", band:"9-12", sub:"CS / Java", q:"Size of Java 'int' primitive:", a:["32 bits","16 bits","64 bits","8 bits"], c:0, n:"Always 32 bits signed." },
      { b:"CISCE", band:"9-12", sub:"CS / Boolean", q:"By De Morgan's Law, (A + B)' =", a:["A' · B'","A' + B'","A · B","A + B'"], c:0, n:"Complement of OR is AND of complements." },
      { b:"CISCE", band:"6-8", sub:"Math", q:"Sum of angles in a triangle:", a:["180°","360°","90°","270°"], c:0, n:"Always 180°." },
      { b:"CISCE", band:"1-5", sub:"Science", q:"Gas taken in for photosynthesis:", a:["Carbon dioxide","Oxygen","Nitrogen","Argon"], c:0, n:"CO₂ in, O₂ out." },

      { b:"CBSE", band:"9-12", sub:"Physics", q:"Gauss's Law net flux =", a:["q / ε₀","q · ε₀","ε₀ / q","Zero always"], c:0, n:"Φ = q_enclosed / ε₀." },
      { b:"CBSE", band:"9-12", sub:"Physics", q:"Photoelectric Kmax equation:", a:["hν − φ₀","hν + φ₀","φ₀ − hν","h/λ"], c:0, n:"Photon energy minus work function." },
      { b:"CBSE", band:"9-12", sub:"Chemistry", q:"Carbon hybridization in CH₄:", a:["sp³","sp²","sp","sp³d"], c:0, n:"Tetrahedral sp³." },
      { b:"CBSE", band:"9-12", sub:"Chemistry", q:"Unit of k for a first-order reaction:", a:["s⁻¹","mol·L⁻¹·s⁻¹","L·mol⁻¹·s⁻¹","mol·s⁻¹"], c:0, n:"Time inverse." },
      { b:"CBSE", band:"9-12", sub:"Math", q:"Derivative of eˣ is:", a:["eˣ","xeˣ⁻¹","1/x","ln(x)"], c:0, n:"Self-derivative." },
      { b:"CBSE", band:"9-12", sub:"Math", q:"∫(1/x) dx =", a:["ln|x| + C","−1/x² + C","x + C","eˣ + C"], c:0, n:"Natural log antiderivative." },
      { b:"CBSE", band:"6-8", sub:"Science", q:"SI unit of Force:", a:["Newton (N)","Joule (J)","Pascal (Pa)","Watt (W)"], c:0, n:"Measured in Newtons." },
      { b:"CBSE", band:"1-5", sub:"Math", q:"What is 7 × 8?", a:["56","54","48","64"], c:0, n:"7 × 8 = 56." },

      { b:"ECAT", band:"9-12", sub:"Physics", q:"SI unit of magnetic flux:", a:["Weber (Wb)","Tesla (T)","Farad (F)","Henry (H)"], c:0, n:"1 Wb = 1 T·m²." },
      { b:"ECAT", band:"9-12", sub:"Physics", q:"Dimensional formula of Force:", a:["[MLT⁻²]","[ML²T⁻²]","[MLT⁻¹]","[ML²T⁻¹]"], c:0, n:"F = ma." },
      { b:"ECAT", band:"9-12", sub:"Physics", q:"Two 6 Ω resistors in parallel:", a:["3 Ω","12 Ω","6 Ω","1.5 Ω"], c:0, n:"R/n = 6/2 = 3 Ω." },
      { b:"ECAT", band:"9-12", sub:"Math", q:"sin(30°) + cos(60°) =", a:["1","1/2","√3","0"], c:0, n:"0.5 + 0.5 = 1." },
      { b:"ECAT", band:"9-12", sub:"Math", q:"What is log₁₀(100)?", a:["2","1","10","3"], c:0, n:"10² = 100." },
      { b:"ECAT", band:"9-12", sub:"English", q:"Synonym of 'ABUNDANT':", a:["Plentiful","Scarce","Fragile","Silent"], c:0, n:"Large quantities." }
    ];

    const TF_ITEMS = [
      { b:"CBSE", band:"1-5", s:"The Sun is a star.", ans:true, n:"Yes! Closest star to Earth." },
      { b:"WBBSE", band:"6-8", s:"Darjeeling is famous for tea.", ans:true, n:"True!" },
      { b:"CISCE", band:"6-8", s:"Sound travels through a vacuum.", ans:false, n:"False — needs a medium." },
      { b:"CBSE", band:"9-12", s:"Momentum is a scalar quantity.", ans:false, n:"False — it is a vector." },
      { b:"WBBSE", band:"9-12", s:"Derivative of a constant is 0.", ans:true, n:"True!" },
      { b:"CISCE", band:"9-12", s:"RAM is permanent non-volatile memory.", ans:false, n:"False — RAM is volatile." },
      { b:"ECAT", band:"9-12", s:"Photons have zero rest mass.", ans:true, n:"True!" }
    ];

    const SORT_ITEMS = [
      { t:"Newton (N)", h:"Force", k:"mech" }, { t:"Joule (J)", h:"Energy", k:"mech" },
      { t:"Tesla (T)", h:"Magnetic Field", k:"em" }, { t:"Ohm (Ω)", h:"Resistance", k:"em" },
      { t:"H₂SO₄", h:"Strong Acid", k:"chem" }, { t:"NaOH", h:"Strong Base", k:"chem" }
    ];
    const MATCH_PAIRS = [["West Bengal","Kolkata"],["Ohm's Law","V = IR"],["Force","Newton"],["-OH Group","Alcohol"],["AND Gate","A · B"],["1 Byte","8 Bits"]];
    const WORD_BANK = [
      { w:"PHOTON", h:"Quantum of light with zero rest mass" },
      { w:"NEWTON", h:"SI unit of Force" },
      { w:"BENZENE", h:"Aromatic hydrocarbon with formula C₆H₆" },
      { w:"KOLKATA", h:"Capital city of West Bengal" },
      { w:"MYOPIA", h:"Short-sightedness corrected by concave lens" },
      { w:"AMPERE", h:"SI unit of electric current" }
    ];
    const ELEMENTS = [
      { sym:"H", name:"Hydrogen", z:1, m:1, shells:[1], col:"#38bdf8" },
      { sym:"He", name:"Helium", z:2, m:4, shells:[2], col:"#a78bfa" },
      { sym:"C", name:"Carbon", z:6, m:12, shells:[2,4], col:"#22d3ee" },
      { sym:"N", name:"Nitrogen", z:7, m:14, shells:[2,5], col:"#34d399" },
      { sym:"O", name:"Oxygen", z:8, m:16, shells:[2,6], col:"#fb7185" },
      { sym:"Na", name:"Sodium", z:11, m:23, shells:[2,8,1], col:"#fbbf24" },
      { sym:"Cl", name:"Chlorine", z:17, m:35, shells:[2,8,7], col:"#4ade80" }
    ];
    const MISSIONS = [
      { id:"q3", label:"3 Quiz Correct", target:3, xp:30 },
      { id:"tile", label:"Flip 1 Mystery Tile", target:1, xp:25 },
      { id:"word", label:"Play Word Rescue", target:1, xp:25 },
      { id:"atom", label:"Explore Atom Lab", target:1, xp:20 }
    ];

    // ---------- State ----------
    const STORE_KEY = 'ecat_study_hub_v5';
    let st = { board:"ALL", band:"ALL", mode:"practice", pace:60, xp:0, sound:true, best:{quiz:0,tiles:0,tf:0,match:0,sort:0,rocket:0}, m:{q3:0,tile:0,word:0,atom:0}, done:{} };
    try { const s = JSON.parse(localStorage.getItem(STORE_KEY)||'null'); if(s){ Object.assign(st,s); st.best=Object.assign({quiz:0,tiles:0,tf:0,match:0,sort:0,rocket:0},s.best||{}); st.m=Object.assign({q3:0,tile:0,word:0,atom:0},s.m||{}); st.done=s.done||{}; } } catch(e){}
    const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch(e){} };

    let timerId = null, rafId = null, curGame = null;
    const stopAll = () => { if(timerId){clearInterval(timerId);timerId=null;} if(rafId){cancelAnimationFrame(rafId);rafId=null;} try{window.speechSynthesis?.cancel();}catch(e){} };
    const shuffle = a => [...a].sort(() => Math.random()-0.5);
    const poolOf = arr => { const f = arr.filter(x => (st.board==="ALL"||x.b===st.board)&&(st.band==="ALL"||x.band===st.band)); return f.length ? f : arr; };

    let actx = null;
    function beep(freq, dur=0.11, type='triangle', vol=0.07) {
      if(!st.sound) return;
      if(window.ECATSound){window.ECATSound.play(freq>=500?'correct':'wrong');return;}
      try { if(!actx) actx = new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended') actx.resume().catch(()=>{}); const o=actx.createOscillator(), g=actx.createGain(); o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(vol,actx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001,actx.currentTime+dur); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime+dur+0.02); } catch(e){}
    }
    const confettiPop = (n=55) => { if(typeof confetti==='function') confetti({particleCount:n, spread:72, origin:{y:.65}}); };
    const shockwave = (x,y) => { const r=document.createElement('div'); r.className='warp-ring'; r.style.left=(x-40)+'px'; r.style.top=(y-40)+'px'; document.body.appendChild(r); setTimeout(()=>r.remove(),750); };
    const floatPts = (txt, good=true) => { const el=document.createElement('div'); el.className='float-pts '+(good?'text-emerald-300':'text-rose-400'); el.textContent=txt; document.body.appendChild(el); setTimeout(()=>el.remove(),850); };
    let toastT = null;
    const toast = msg => { const t=document.getElementById('toast'); t.textContent=msg; t.classList.remove('hidden-toast'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.add('hidden-toast'),1900); };
    function addXP(v){ st.xp+=v; save(); renderUI(); }
    function setBest(k,v){ if(v>(st.best[k]||0)){ st.best[k]=v; save(); renderUI(); } }
    function hitMission(id){ const def=MISSIONS.find(x=>x.id===id); if(!def||st.done[id]) return; st.m[id]=Math.min(def.target,(st.m[id]||0)+1); if(st.m[id]>=def.target){ st.done[id]=true; addXP(def.xp); confettiPop(75); toast(`Mission Done: ${def.label} (+${def.xp} XP)`); } save(); renderMissions(); }

    const VIEWS = ['welcomeView','hubView','externalView','atomView','hangmanView','flashView','quizView','tilesView','wheelView','tfView','matchView','sortView','rocketView'];
    function show(id){ VIEWS.forEach(v=>document.getElementById(v).classList.toggle('hidden',v!==id)); window.scrollTo({top:0,behavior:'smooth'}); }
    const openHub = () => { stopAll(); curGame=null; renderUI(); renderMissions(); show('hubView'); };
    const openWelcome = () => { stopAll(); curGame=null; buildKineticTitle(); show('welcomeView'); };
    const openExt = () => { stopAll(); curGame=null; show('externalView'); };

    function renderUI(){
      document.getElementById('xpNum').textContent = st.xp;
      document.getElementById('lvNum').textContent = Math.floor(st.xp/100)+1;
      document.getElementById('soundBtn').textContent = st.sound ? '🔊' : '🔇';
      document.getElementById('poolCount').textContent = poolOf(QUESTIONS).length;
      ['quiz','tiles','tf','match','sort','rocket'].forEach(k=>{ const el=document.getElementById('best-'+k); if(el) el.textContent=st.best[k]||0; });
      document.querySelectorAll('.board-btn').forEach(b=>b.className='board-btn px-3 py-1.5 rounded-xl text-xs font-bold '+(b.dataset.board===st.board?'bg-white text-indigo-700':'bg-slate-800 text-slate-200'));
      document.querySelectorAll('.band-btn').forEach(b=>b.className='band-btn px-3 py-1 rounded-xl text-xs font-bold '+(b.dataset.band===st.band?'bg-indigo-600 text-white':'bg-slate-800 text-slate-300'));
      document.querySelectorAll('.pace-btn').forEach(b=>b.className='pace-btn py-1 rounded-lg text-[11px] font-bold '+(Number(b.dataset.pace)===st.pace?'bg-cyan-600 text-white':'text-slate-400'));
      document.getElementById('modePracticeBtn').className = st.mode==='practice'?'py-1 rounded-lg text-[11px] font-bold bg-indigo-600 text-white':'py-1 rounded-lg text-[11px] font-bold text-slate-400';
      document.getElementById('modeEcatBtn').className = st.mode==='ecat'?'py-1 rounded-lg text-[11px] font-bold bg-rose-600 text-white':'py-1 rounded-lg text-[11px] font-bold text-slate-400';
    }
    function renderMissions(){
      const g=document.getElementById('missionGrid'); g.innerHTML=''; let done=0;
      MISSIONS.forEach(m=>{ const isD=!!st.done[m.id]; if(isD) done++; const pct=Math.round(((st.m[m.id]||0)/m.target)*100);
        g.innerHTML+=`<div class="rounded-xl p-2.5 border ${isD?'bg-emerald-500/15 border-emerald-400/40':'bg-slate-900/60 border-slate-700'}"><div class="flex justify-between text-[11px] font-bold"><span>${m.label}</span><span class="text-amber-300">${isD?'✓':'+'+m.xp}</span></div><div class="h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden"><div class="h-full bg-emerald-400 transition-all" style="width:${pct}%"></div></div></div>`;
      });
      document.getElementById('missionBadge').textContent=`${done} / ${MISSIONS.length} Done`;
    }

    function buildKineticTitle(){
      const h1=document.getElementById('kineticTitle'); h1.innerHTML=''; let idx=0;
      [{t:'Welcome to',c:'text-white'},{t:'ECAT Subha Activities.',c:'grad-text'}].forEach((ln,li)=>{
        const d=document.createElement('div');
        const words=ln.t.split(' ');
        words.forEach((word,wordIndex)=>{
          const group=document.createElement('span');
          group.className='kinetic-word';
          [...word].forEach(ch=>{
            const sp=document.createElement('span');
            sp.className=`k-letter ${ln.c}`;
            sp.textContent=ch;
            sp.style.animationDelay=`${0.08+idx*0.026}s`;
            idx++;
            group.appendChild(sp);
          });
          d.appendChild(group);
          if(wordIndex<words.length-1) d.appendChild(document.createTextNode(' '));
        });
        h1.appendChild(d);
        if(li===0) d.classList.add('mb-1');
      });
    }

    // ---------- 3D BOHR ATOM LAB ----------
    const ac = document.getElementById('atomCanvas'), ax = ac.getContext('2d');
    let curEl = ELEMENTS[2], atomAng = 0;
    function startAtomLab(){
      stopAll(); curGame='atom'; hitMission('atom'); show('atomView');
      const eb=document.getElementById('elementBtns'); eb.innerHTML='';
      ELEMENTS.forEach(el=>{
        const b=document.createElement('button'); b.type='button';
        b.className='px-3 py-1.5 rounded-xl text-xs font-extrabold border transition '+(el.sym===curEl.sym?'bg-cyan-600 border-cyan-300 text-white':'bg-slate-800 border-slate-600 text-slate-300 hover:text-white');
        b.textContent=`${el.sym} (${el.z})`;
        b.onclick=()=>{ curEl=el; beep(520,.08); startAtomLab(); };
        eb.appendChild(b);
      });
      document.getElementById('atomInfoBadge').textContent=`Z = ${curEl.z} • ${curEl.name}`;
      document.getElementById('atomStats').innerHTML=`<div><div class="text-slate-400">Protons / Electrons</div><div class="text-base font-black text-cyan-300">${curEl.z}</div></div><div><div class="text-slate-400">Mass Number</div><div class="text-base font-black text-amber-300">${curEl.m}</div></div><div><div class="text-slate-400">Shell Config</div><div class="text-base font-black text-emerald-300">${curEl.shells.join(', ')}</div></div>`;
      ac.width = Math.max(280, ac.parentElement.clientWidth-32); ac.height=330;
      rafId = requestAnimationFrame(drawAtom);
    }
    function drawAtom(){
      if(curGame!=='atom') return;
      const w=ac.width, h=ac.height, cx=w/2, cy=h/2;
      ax.clearRect(0,0,w,h);
      atomAng += 0.025;
      // Nucleus
      ax.save(); ax.shadowColor=curEl.col; ax.shadowBlur=24;
      ax.fillStyle=curEl.col; ax.beginPath(); ax.arc(cx,cy,22,0,Math.PI*2); ax.fill(); ax.restore();
      ax.fillStyle='#020617'; ax.font='900 15px Inter, sans-serif'; ax.textAlign='center'; ax.textBaseline='middle'; ax.fillText(curEl.sym,cx,cy);
      // Shells & orbiting electrons
      curEl.shells.forEach((cnt, sIdx)=>{
        const rx = 56 + sIdx*40, ry = rx * 0.56;
        ax.save(); ax.translate(cx,cy); ax.rotate(sIdx*0.55 - 0.3);
        ax.strokeStyle='rgba(148,163,184,0.35)'; ax.lineWidth=1.5;
        ax.beginPath(); ax.ellipse(0,0,rx,ry,0,0,Math.PI*2); ax.stroke();
        for(let i=0;i<cnt;i++){
          const a = atomAng*(1.2 - sIdx*0.22) + (i*Math.PI*2/cnt);
          const ex = Math.cos(a)*rx, ey = Math.sin(a)*ry;
          ax.shadowColor='#22d3ee'; ax.shadowBlur=12;
          ax.fillStyle='#e0f2fe'; ax.beginPath(); ax.arc(ex,ey,6,0,Math.PI*2); ax.fill();
        }
        ax.restore();
      });
      rafId = requestAnimationFrame(drawAtom);
    }

    // ---------- WORD RESCUE (ANIMATED SVG) ----------
    let hm = { w:'', h:'', guessed:new Set(), lives:6 };
    function startHangman(){
      stopAll(); curGame='hangman'; hitMission('word');
      const pick = WORD_BANK[Math.floor(Math.random()*WORD_BANK.length)];
      hm = { w:pick.w, h:pick.h, guessed:new Set(), lives:6 };
      document.getElementById('hmHint').textContent = `Hint: ${hm.h}`;
      document.getElementById('hmMsg').classList.add('hidden');
      renderHM(); show('hangmanView');
    }
    function renderHM(){
      document.getElementById('hmLives').textContent = hm.lives;
      document.getElementById('hmShieldRing').style.strokeDashoffset = String(314*(1 - hm.lives/6));
      document.getElementById('hmShieldRing').setAttribute('stroke', hm.lives<=2?'#fb7185':'#22d3ee');
      const wBox=document.getElementById('hmWord'); wBox.innerHTML='';
      let won=true;
      [...hm.w].forEach(ch=>{
        const showCh = hm.guessed.has(ch); if(!showCh) won=false;
        const sp=document.createElement('span'); sp.className='w-9 h-11 rounded-lg bg-slate-800 border-b-2 border-cyan-400 flex items-center justify-center';
        sp.textContent = showCh ? ch : ''; wBox.appendChild(sp);
      });
      const kBox=document.getElementById('hmKeys'); kBox.innerHTML='';
      [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach(l=>{
        const used=hm.guessed.has(l);
        const b=document.createElement('button'); b.type='button'; b.disabled=used||won||hm.lives<=0;
        b.className='py-2 rounded-lg text-xs font-black '+(used?(hm.w.includes(l)?'bg-emerald-600/40 text-emerald-200':'bg-rose-900/40 text-rose-400'):'bg-slate-800 hover:bg-indigo-600 text-white');
        b.textContent=l;
        b.onclick=()=>{
          hm.guessed.add(l);
          if(hm.w.includes(l)) beep(620); else { hm.lives--; beep(190,.15,'sawtooth'); }
          renderHM();
        };
        kBox.appendChild(b);
      });
      const msg=document.getElementById('hmMsg');
      if(won){ msg.classList.remove('hidden'); msg.className='text-sm font-extrabold text-emerald-300'; msg.textContent=`🎉 Saved! +25 XP — ${hm.w}`; addXP(25); confettiPop(); }
      else if(hm.lives<=0){ msg.classList.remove('hidden'); msg.className='text-sm font-extrabold text-rose-300'; msg.textContent=`Shield down! Word was: ${hm.w}`; }
    }

    // ---------- VOICE FLASHCARDS (WEB SPEECH API) ----------
    let fcList=[], fcI=0, fcMast=0;
    function startFlash(){
      stopAll(); curGame='flash'; fcList=shuffle(poolOf(QUESTIONS)); fcI=0; fcMast=0;
      document.getElementById('fcTotal').textContent=fcList.length; document.getElementById('fcMastered').textContent=0;
      renderFlash(); show('flashView');
    }
    function renderFlash(){
      const q=fcList[fcI%fcList.length];
      document.getElementById('fcCard').classList.remove('flipped');
      document.getElementById('fcIdx').textContent=(fcI%fcList.length)+1;
      document.getElementById('fcMeta').textContent=`${q.b} • Class ${q.band} • ${q.sub}`;
      document.getElementById('fcFront').textContent=q.q;
      document.getElementById('fcBack').textContent=q.a[q.c];
      document.getElementById('fcNote').textContent=q.n;
    }
    document.getElementById('fcCard').addEventListener('click',()=>document.getElementById('fcCard').classList.toggle('flipped'));
    document.getElementById('fcNextBtn').addEventListener('click',()=>{ fcI++; renderFlash(); });
    document.getElementById('fcGotBtn').addEventListener('click',()=>{ fcMast++; document.getElementById('fcMastered').textContent=fcMast; addXP(5); beep(680); fcI++; renderFlash(); });
    document.getElementById('fcSpeakBtn').addEventListener('click',()=>{
      const q=fcList[fcI%fcList.length];
      const flipped=document.getElementById('fcCard').classList.contains('flipped');
      const txt=flipped ? `Answer: ${q.a[q.c]}. ${q.n}` : q.q;
      try { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(txt)); } catch(e){ toast('Speech unavailable'); }
    });

    // ---------- QUIZ / TILES / WHEEL / TF / MATCH / SORT / ROCKET ----------
    let qS={};
    function startQuiz(){ stopAll(); curGame='quiz'; qS={pool:shuffle(poolOf(QUESTIONS)),score:0,streak:0,time:st.pace,lock:false,cur:null}; show('quizView'); nextQ(); timerId=setInterval(()=>{qS.time--; document.getElementById('qTimer').textContent=qS.time; if(qS.time<=0){stopAll();setBest('quiz',qS.score);confettiPop();toast(`Score: ${qS.score}`);openHub();}},1000); }
    function nextQ(){ qS.lock=false; if(!qS.pool.length) qS.pool=shuffle(poolOf(QUESTIONS)); const raw=qS.pool.pop(); const opts=shuffle(raw.a.map((t,i)=>({t,ok:i===raw.c}))); qS.cur={raw,opts}; document.getElementById('qScore').textContent=qS.score; document.getElementById('qStreak').textContent=qS.streak; document.getElementById('qStreakWrap').classList.toggle('streak-glow',qS.streak>=3); document.getElementById('qTimer').textContent=qS.time; document.getElementById('qMeta').textContent=`${raw.b} • ${raw.band}`; document.getElementById('qSubject').textContent=raw.sub; document.getElementById('qText').textContent=raw.q; document.getElementById('qFeedback').classList.add('hidden'); const box=document.getElementById('qOpts'); box.innerHTML=''; opts.forEach((o,i)=>{ const b=document.createElement('button'); b.type='button'; b.className='text-left px-4 py-3 rounded-xl bg-slate-900/75 border border-slate-600 hover:border-indigo-400 font-semibold text-sm flex gap-3'; b.innerHTML=`<span class="text-indigo-300 font-black">${i+1}</span><span>${o.t}</span>`; b.onclick=()=>pickQ(i); box.appendChild(b); }); }
    function pickQ(i){ if(qS.lock||!qS.cur) return; qS.lock=true; const ok=qS.cur.opts[i].ok; const fb=document.getElementById('qFeedback'); fb.classList.remove('hidden'); if(ok){ const pts=st.mode==='ecat'?4:1; qS.score+=pts; qS.streak++; beep(660); addXP(10); hitMission('q3'); floatPts(`+${pts}`,true); fb.className='rounded-xl p-3 text-sm font-semibold bg-emerald-500/20 text-emerald-200'; fb.textContent='✓ '+qS.cur.raw.n; } else { const pen=st.mode==='ecat'?-1:0; qS.score+=pen; qS.streak=0; beep(190,.15,'sawtooth'); floatPts(pen<0?'-1':'✗',false); fb.className='rounded-xl p-3 text-sm font-semibold bg-rose-500/20 text-rose-200'; fb.textContent='✗ '+qS.cur.raw.n; } setBest('quiz',qS.score); document.getElementById('qScore').textContent=qS.score; document.getElementById('qStreak').textContent=qS.streak; setTimeout(()=>{if(curGame==='quiz'&&qS.time>0) nextQ();},820); }

    let tScore=0;
    function startTiles(){ stopAll(); curGame='tiles'; tScore=0; document.getElementById('tileScore').textContent=0; document.getElementById('tileModal').classList.add('hidden'); const g=document.getElementById('tileGrid'); g.innerHTML=''; for(let i=1;i<=12;i++){ const b=document.createElement('button'); b.type='button'; b.className='h-20 sm:h-24 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 font-black text-2xl shadow-lg hover:scale-105 transition'; b.textContent=i; b.onclick=()=>openTile(b); g.appendChild(b); } show('tilesView'); }
    function openTile(btn){ if(btn.disabled) return; btn.disabled=true; btn.className='h-20 sm:h-24 rounded-2xl bg-slate-800 text-slate-500 font-bold text-sm'; hitMission('tile'); document.getElementById('tileModal').classList.remove('hidden'); const res=document.getElementById('tileResult'); res.classList.add('hidden'); const box=document.getElementById('tileOpts'); box.innerHTML=''; if(Math.random()<0.28){ btn.textContent='★ +50'; tScore+=50; addXP(20); confettiPop(); beep(780); setBest('tiles',tScore); document.getElementById('tileScore').textContent=tScore; document.getElementById('tilePrompt').textContent='POWER-UP! +50 Bonus Points!'; return; } btn.textContent='✓'; const p=poolOf(QUESTIONS); const q=p[Math.floor(Math.random()*p.length)]; document.getElementById('tilePrompt').textContent=`[${q.b} ${q.band}] ${q.q}`; shuffle(q.a.map((t,i)=>({t,ok:i===q.c}))).forEach(o=>{ const ob=document.createElement('button'); ob.type='button'; ob.className='py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-indigo-600 border border-slate-600 text-sm font-semibold'; ob.textContent=o.t; ob.onclick=()=>{ box.innerHTML=''; res.classList.remove('hidden'); if(o.ok){ tScore+=25; addXP(10); beep(660); setBest('tiles',tScore); res.textContent='✓ +25! '+q.n; res.className='text-sm font-bold text-emerald-300'; } else { beep(190,.15,'sawtooth'); res.textContent='✗ '+q.n; res.className='text-sm font-bold text-rose-300'; } document.getElementById('tileScore').textContent=tScore; }; box.appendChild(ob); }); }

    const SLICES=['WBBSE','CISCE','CBSE','ECAT','Math','Science'], WCOL=['#6366f1','#10b981','#f59e0b','#ec4899','#06b6d4','#8b5cf6'];
    let wheelDeg=0;
    function startWheel(){ stopAll(); curGame='wheel'; const svg=document.getElementById('wheelSvg'); svg.innerHTML=''; SLICES.forEach((l,i)=>{ const a0=(i*60-90)*Math.PI/180, a1=((i+1)*60-90)*Math.PI/180, x0=100+95*Math.cos(a0), y0=100+95*Math.sin(a0), x1=100+95*Math.cos(a1), y1=100+95*Math.sin(a1), am=(a0+a1)/2; svg.innerHTML+=`<path d="M100,100 L${x0},${y0} A95,95 0 0,1 ${x1},${y1} Z" fill="${WCOL[i]}" stroke="#0f172a" stroke-width="2"/><text x="${100+60*Math.cos(am)}" y="${100+60*Math.sin(am)}" fill="#fff" font-size="11" font-weight="800" text-anchor="middle" dominant-baseline="middle">${l}</text>`; }); document.getElementById('wheelChallenge').classList.add('hidden'); show('wheelView'); }
    document.getElementById('spinBtn').addEventListener('click',()=>{ wheelDeg+=1080+Math.floor(Math.random()*360); document.getElementById('wheelSvg').style.transform=`rotate(${wheelDeg}deg)`; beep(520,.08); setTimeout(()=>{ const idx=Math.floor(((360-(wheelDeg%360))%360)/60), p=poolOf(QUESTIONS), q=p[Math.floor(Math.random()*p.length)]; document.getElementById('wheelChallenge').classList.remove('hidden'); document.getElementById('wheelTopicLabel').textContent=`Landed on ${SLICES[idx]} (${q.b})`; document.getElementById('wheelQ').textContent=q.q; const fb=document.getElementById('wheelFb'); fb.classList.add('hidden'); const box=document.getElementById('wheelOpts'); box.innerHTML=''; shuffle(q.a.map((t,i)=>({t,ok:i===q.c}))).forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.className='py-2 px-3 rounded-xl bg-slate-800 hover:bg-pink-600 border border-slate-600 text-sm font-semibold'; b.textContent=o.t; b.onclick=()=>{ fb.classList.remove('hidden'); if(o.ok){addXP(15);confettiPop();beep(660);fb.textContent='✓ +15 XP';fb.className='text-sm font-bold text-emerald-300';} else {beep(190,.15,'sawtooth');fb.textContent='✗ '+q.n;fb.className='text-sm font-bold text-rose-300';} }; box.appendChild(b); }); },3150); });

    let tfS={};
    function startTF(){ stopAll(); curGame='tf'; tfS={pool:shuffle(poolOf(TF_ITEMS)),score:0,time:st.pace,cur:null,lock:false}; show('tfView'); nextTF(); timerId=setInterval(()=>{tfS.time--;document.getElementById('tfTimer').textContent=tfS.time;if(tfS.time<=0){stopAll();setBest('tf',tfS.score);confettiPop();openHub();}},1000); }
    function nextTF(){ tfS.lock=false; if(!tfS.pool.length) tfS.pool=shuffle(poolOf(TF_ITEMS)); tfS.cur=tfS.pool.pop(); document.getElementById('tfScore').textContent=tfS.score; document.getElementById('tfMeta').textContent=`${tfS.cur.b} • ${tfS.cur.band}`; document.getElementById('tfText').textContent=tfS.cur.s; document.getElementById('tfFb').classList.add('hidden'); }
    function pickTF(v){ if(tfS.lock||!tfS.cur) return; tfS.lock=true; const fb=document.getElementById('tfFb'); fb.classList.remove('hidden'); if(v===tfS.cur.ans){ const p=st.mode==='ecat'?4:1; tfS.score+=p; addXP(10); beep(660); floatPts(`+${p}`,true); fb.className='rounded-xl p-3 text-sm font-semibold bg-emerald-500/20 text-emerald-200'; } else { const p=st.mode==='ecat'?-1:0; tfS.score+=p; beep(190,.15,'sawtooth'); floatPts(p<0?'-1':'✗',false); fb.className='rounded-xl p-3 text-sm font-semibold bg-rose-500/20 text-rose-200'; } setBest('tf',tfS.score); fb.textContent=tfS.cur.n; document.getElementById('tfScore').textContent=tfS.score; setTimeout(()=>{if(curGame==='tf'&&tfS.time>0) nextTF();},700); }

    let mS={};
    function startMatch(){ stopAll(); curGame='match'; const deck=[]; MATCH_PAIRS.forEach((p,i)=>deck.push({id:i,t:p[0]},{id:i,t:p[1]})); mS={cards:shuffle(deck),open:[],moves:0,pairs:0,busy:false}; document.getElementById('mMoves').textContent=0; document.getElementById('mPairs').textContent=0; const g=document.getElementById('mGrid'); g.innerHTML=''; mS.cards.forEach(c=>{ const b=document.createElement('button'); b.type='button'; b.className='flip-card h-24 sm:h-28'; b.innerHTML=`<div class="flip-inner"><div class="flip-face bg-gradient-to-br from-purple-600 to-indigo-600 font-black text-2xl">?</div><div class="flip-face flip-back bg-slate-800 border-2 border-purple-400 text-xs sm:text-sm font-extrabold">${c.t}</div></div>`; b.onclick=()=>{ if(mS.busy||b.classList.contains('flipped')||b.classList.contains('matched')) return; b.classList.add('flipped'); mS.open.push({b,id:c.id}); if(mS.open.length===2){ mS.moves++; document.getElementById('mMoves').textContent=mS.moves; const [x,y]=mS.open; if(x.id===y.id){ beep(680); x.b.classList.add('matched'); y.b.classList.add('matched'); mS.open=[]; mS.pairs++; document.getElementById('mPairs').textContent=mS.pairs; if(mS.pairs===6){ const sc=Math.max(10,120-mS.moves*5); setBest('match',sc); addXP(35); confettiPop(); setTimeout(openHub,950); } } else { mS.busy=true; beep(200,.12,'sawtooth'); setTimeout(()=>{x.b.classList.remove('flipped');y.b.classList.remove('flipped');mS.open=[];mS.busy=false;},650); } } }; g.appendChild(b); }); show('matchView'); }

    let sS={};
    function startSort(){ stopAll(); curGame='sort'; sS={pool:shuffle(SORT_ITEMS),score:0,time:st.pace,cur:null,lock:false}; show('sortView'); nextSort(); timerId=setInterval(()=>{sS.time--;document.getElementById('sTimer').textContent=sS.time;if(sS.time<=0){stopAll();setBest('sort',sS.score);confettiPop();openHub();}},1000); }
    function nextSort(){ sS.lock=false; if(!sS.pool.length) sS.pool=shuffle(SORT_ITEMS); sS.cur=sS.pool.pop(); document.getElementById('sScore').textContent=sS.score; document.getElementById('sTimer').textContent=sS.time; document.getElementById('sTerm').textContent=sS.cur.t; document.getElementById('sHint').textContent=sS.cur.h; document.getElementById('sFb').classList.add('hidden'); }
    function pickSort(b){ if(sS.lock||!sS.cur) return; sS.lock=true; const fb=document.getElementById('sFb'); fb.classList.remove('hidden'); if(b===sS.cur.k){ sS.score+=10; addXP(8); beep(660); floatPts('+10',true); fb.className='rounded-xl p-3 text-sm font-semibold bg-emerald-500/20 text-emerald-200'; fb.textContent='✓ Correct!'; } else { beep(190,.14,'sawtooth'); floatPts('✗',false); fb.className='rounded-xl p-3 text-sm font-semibold bg-rose-500/20 text-rose-200'; fb.textContent='✗ Next one!'; } setBest('sort',sS.score); document.getElementById('sScore').textContent=sS.score; setTimeout(()=>{if(curGame==='sort'&&sS.time>0) nextSort();},550); }

    const rc=document.getElementById('rocketCanvas'), rx=rc.getContext('2d');
    let rS={x:200,score:0,lives:3,orbs:[],l:false,r:false,w:600,h:340};
    function sizeRocket(){ rS.w=Math.max(280,rc.parentElement.clientWidth-32); rc.width=rS.w; rc.height=rS.h; }
    function spawnWave(){ const a=2+Math.floor(Math.random()*9), b=2+Math.floor(Math.random()*9), ans=a+b; document.getElementById('rPrompt').textContent=`${a} + ${b} = ?`; const lanes=shuffle([.2,.5,.8]); rS.orbs=[ans,ans+2,Math.max(1,ans-1)].map((v,i)=>({x:lanes[i]*rS.w,y:-25-i*32,v,ok:i===0,vy:1.65+Math.min(2,rS.score*.04)})); }
    function startRocket(){ stopAll(); curGame='rocket'; show('rocketView'); sizeRocket(); rS.x=rS.w/2; rS.score=0; rS.lives=3; document.getElementById('rScore').textContent=0; document.getElementById('rLives').textContent='❤️❤️❤️'; spawnWave(); rafId=requestAnimationFrame(loopRocket); }
    function loopRocket(){ if(curGame!=='rocket') return; rx.clearRect(0,0,rS.w,rS.h); if(rS.l) rS.x-=6.5; if(rS.r) rS.x+=6.5; rS.x=Math.max(36,Math.min(rS.w-36,rS.x)); rx.fillStyle='#06b6d4'; rx.beginPath(); rx.roundRect(rS.x-36,rS.h-34,72,16,8); rx.fill(); let next=false; for(const o of rS.orbs){ o.y+=o.vy; rx.fillStyle='#6366f1'; rx.beginPath(); rx.arc(o.x,o.y,24,0,Math.PI*2); rx.fill(); rx.fillStyle='#fff'; rx.font='bold 14px Inter, sans-serif'; rx.textAlign='center'; rx.textBaseline='middle'; rx.fillText(o.v,o.x,o.y); if(Math.abs(o.x-rS.x)<48&&Math.abs(o.y-(rS.h-26))<26){ if(o.ok){beep(680);rS.score+=10;setBest('rocket',rS.score);addXP(5);floatPts('+10',true);}else{beep(190,.15,'sawtooth');rS.lives--;floatPts('MISS',false);} next=true; break; } if(o.y>rS.h+25&&o.ok){rS.lives--;next=true;break;} } document.getElementById('rScore').textContent=rS.score; document.getElementById('rLives').textContent='❤️'.repeat(Math.max(0,rS.lives)); if(rS.lives<=0){stopAll();confettiPop();openHub();return;} if(next) spawnWave(); rafId=requestAnimationFrame(loopRocket); }

    // ---------- Constellation ----------
    const cosmos=document.getElementById('cosmosCanvas'), cctx=cosmos.getContext('2d');
    const SYMS=['E=mc²','∫dx','F=ma','V=IR','π','Δ','Σ','Ω','λ','θ'];
    let mouse={x:-999,y:-999}, nodes=[];
    function initCosmos(){ cosmos.width=innerWidth; cosmos.height=innerHeight; nodes=Array.from({length:28},(_,i)=>({x:Math.random()*cosmos.width,y:Math.random()*cosmos.height,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4,sym:i<12?SYMS[i%SYMS.length]:null,r:1.5+Math.random()*1.5})); }
    function drawCosmos(){ cctx.clearRect(0,0,cosmos.width,cosmos.height); for(const n of nodes){ const dx=n.x-mouse.x,dy=n.y-mouse.y,d=Math.hypot(dx,dy); if(d<120&&d>1){n.vx+=(dx/d)*.05;n.vy+=(dy/d)*.05;} n.vx*=.99;n.vy*=.99;n.x+=n.vx;n.y+=n.vy; if(n.x<0||n.x>cosmos.width)n.vx*=-1; if(n.y<0||n.y>cosmos.height)n.vy*=-1; } for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const d=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y); if(d<125){cctx.strokeStyle=`rgba(148,163,184,${(1-d/125)*.14})`;cctx.beginPath();cctx.moveTo(nodes[i].x,nodes[i].y);cctx.lineTo(nodes[j].x,nodes[j].y);cctx.stroke();}} cctx.font='700 12px Inter,sans-serif';cctx.textAlign='center';cctx.textBaseline='middle'; for(const n of nodes){ if(n.sym){cctx.fillStyle='rgba(165,180,252,.36)';cctx.fillText(n.sym,n.x,n.y);}else{cctx.fillStyle='rgba(34,211,238,.42)';cctx.beginPath();cctx.arc(n.x,n.y,n.r,0,Math.PI*2);cctx.fill();} } requestAnimationFrame(drawCosmos); }

    // ---------- Wire Events ----------
    document.getElementById('brandBtn').addEventListener('click',openHub);
    document.getElementById('navWelcomeBtn').addEventListener('click',openWelcome);
    document.getElementById('navHubBtn').addEventListener('click',openHub);
    document.getElementById('navExtBtn').addEventListener('click',openExt);
    document.querySelectorAll('.back-hub').forEach(b=>b.addEventListener('click',openHub));
    document.getElementById('soundBtn').addEventListener('click',()=>{st.sound=!st.sound;save();renderUI();});

    const mag=document.getElementById('magneticWrap');
    mag.addEventListener('pointermove',e=>{const r=mag.getBoundingClientRect();mag.style.transform=`translate(${(e.clientX-(r.left+r.width/2))*.2}px,${(e.clientY-(r.top+r.height/2))*.2}px) scale(1.04)`;});
    mag.addEventListener('pointerleave',()=>{mag.style.transform='translate(0,0) scale(1)';});
    document.getElementById('enterHubBtn').addEventListener('click',e=>{beep(660);shockwave(e.clientX,e.clientY);confettiPop(65);setTimeout(openHub,220);});

    const cBtn=document.getElementById('chargeQuickBtn'),cFill=document.getElementById('chargeFill'),cLbl=document.getElementById('chargeLabel');
    let cVal=0,cT=null;
    function stopCharge(go){ if(cT){clearInterval(cT);cT=null;} cVal=0; cFill.style.width='0%'; cLbl.textContent='🔥 Hold to Launch Quiz'; if(go){confettiPop(80);beep(780);startQuiz();} }
    cBtn.addEventListener('pointerdown',e=>{e.preventDefault();if(cT)return;cT=setInterval(()=>{cVal+=5;cFill.style.width=Math.min(100,cVal)+'%';cLbl.textContent=`Charging ${Math.min(100,cVal)}%`;if(cVal>=100)stopCharge(true);},36);});
    ['pointerup','pointerleave','pointercancel'].forEach(ev=>cBtn.addEventListener(ev,()=>{if(cVal<100)stopCharge(false);}));

    document.querySelectorAll('.theme-btn').forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.themeSet; if(t==='aurora')document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme',t); document.querySelectorAll('.theme-btn').forEach(x=>x.className=x===b?'theme-btn px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white':'theme-btn px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300');}));
    document.getElementById('replayWelcomeBtn').addEventListener('click',buildKineticTitle);
    document.querySelectorAll('.board-btn').forEach(b=>b.addEventListener('click',()=>{st.board=b.dataset.board;save();renderUI();}));
    document.querySelectorAll('.band-btn').forEach(b=>b.addEventListener('click',()=>{st.band=b.dataset.band;save();renderUI();}));
    document.querySelectorAll('.pace-btn').forEach(b=>b.addEventListener('click',()=>{st.pace=Number(b.dataset.pace);save();renderUI();}));
    document.getElementById('modePracticeBtn').addEventListener('click',()=>{st.mode='practice';save();renderUI();});
    document.getElementById('modeEcatBtn').addEventListener('click',()=>{st.mode='ecat';save();renderUI();});
    document.getElementById('resetMissionsBtn').addEventListener('click',()=>{st.m={q3:0,tile:0,word:0,atom:0};st.done={};save();renderMissions();toast('Missions reset!');});

    document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>{
      const g=b.dataset.game;
      if(g==='quiz')startQuiz(); else if(g==='tiles')startTiles(); else if(g==='wheel')startWheel();
      else if(g==='tf')startTF(); else if(g==='match')startMatch(); else if(g==='sort')startSort();
      else if(g==='rocket')startRocket(); else if(g==='atom')startAtomLab(); else if(g==='hangman')startHangman();
      else if(g==='flash')startFlash();
    }));

    document.getElementById('hmNewBtn').addEventListener('click',startHangman);
    document.getElementById('qSkipBtn').addEventListener('click',()=>{if(!qS.lock&&qS.time>0)nextQ();});
    document.getElementById('tileResetBtn').addEventListener('click',startTiles);
    document.getElementById('mReset').addEventListener('click',startMatch);
    document.getElementById('tfTrue').addEventListener('click',()=>pickTF(true));
    document.getElementById('tfFalse').addEventListener('click',()=>pickTF(false));
    document.querySelectorAll('.sort-btn').forEach(b=>b.addEventListener('click',()=>pickSort(b.dataset.bucket)));
    ['mousedown','touchstart'].forEach(ev=>{document.getElementById('rLeft').addEventListener(ev,()=>rS.l=true);document.getElementById('rRight').addEventListener(ev,()=>rS.r=true);});
    ['mouseup','touchend','mouseleave'].forEach(ev=>{document.getElementById('rLeft').addEventListener(ev,()=>rS.l=false);document.getElementById('rRight').addEventListener(ev,()=>rS.r=false);});
    rc.addEventListener('pointermove',e=>{if(curGame==='rocket')rS.x=e.clientX-rc.getBoundingClientRect().left;});

    document.addEventListener('keydown',e=>{
      if(curGame==='quiz'&&['1','2','3','4'].includes(e.key)) pickQ(Number(e.key)-1);
      if(curGame==='tf'){if(e.key==='ArrowLeft')pickTF(true);if(e.key==='ArrowRight')pickTF(false);}
      if(curGame==='sort'){if(e.key==='1')pickSort('mech');if(e.key==='2')pickSort('em');if(e.key==='3')pickSort('chem');}
      if(curGame==='rocket'){if(e.key==='ArrowLeft')rS.l=true;if(e.key==='ArrowRight')rS.r=true;}
    });
    document.addEventListener('keyup',e=>{if(e.key==='ArrowLeft')rS.l=false;if(e.key==='ArrowRight')rS.r=false;});

    const modal=document.getElementById('linkModal');
    document.getElementById('linkBtn').addEventListener('click',()=>modal.classList.remove('hidden'));
    document.getElementById('closeLink').addEventListener('click',()=>modal.classList.add('hidden'));
    document.getElementById('doneLink').addEventListener('click',()=>modal.classList.add('hidden'));
    const copyStr=t=>{if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>toast('Copied!')).catch(()=>fbCopy(t));else fbCopy(t);};
    const fbCopy=t=>{const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Copied!');}catch(e){}document.body.removeChild(ta);};
    document.getElementById('copyHtml').addEventListener('click',()=>copyStr(document.getElementById('htmlSnip').textContent));
    document.getElementById('copyMd').addEventListener('click',()=>copyStr(document.getElementById('mdSnip').textContent));

    window.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
    window.addEventListener('resize',()=>{initCosmos();if(curGame==='rocket')sizeRocket();});

    window.onload=()=>{initCosmos();drawCosmos();buildKineticTitle();renderUI();renderMissions();};
