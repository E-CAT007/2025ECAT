// ---------- Question Banks ----------
    const PHYSICS_BANK = [
      { q: "What is the SI unit of electric field intensity?", a: ["N/C", "J/C", "N·m", "C/N"], correct: 0, note: "E = F/q, so unit is Newton per Coulomb (also V/m)." },
      { q: "Which formula gives kinetic energy of a body of mass m and velocity v?", a: ["½mv²", "mgh", "mv", "½mv"], correct: 0, note: "KE = ½mv²." },
      { q: "The slope of a velocity–time graph represents:", a: ["Acceleration", "Displacement", "Momentum", "Power"], correct: 0, note: "a = Δv / Δt." },
      { q: "Ohm's law relates voltage (V), current (I), and resistance (R) as:", a: ["V = IR", "V = I/R", "I = VR", "R = IV"], correct: 0, note: "V = I × R." },
      { q: "What is the SI unit of magnetic flux?", a: ["Weber (Wb)", "Tesla (T)", "Henry (H)", "Farad (F)"], correct: 0, note: "1 Weber = 1 T·m²." },
      { q: "Which wave phenomenon proves light is a transverse wave?", a: ["Polarization", "Interference", "Diffraction", "Refraction"], correct: 0, note: "Only transverse waves can be polarized." },
      { q: "According to Einstein, the energy of a photon of frequency f is:", a: ["E = hf", "E = h/f", "E = mc", "E = f/h"], correct: 0, note: "h is Planck's constant." },
      { q: "The dimensional formula of Force is:", a: ["[MLT⁻²]", "[ML²T⁻²]", "[MLT⁻¹]", "[ML²T⁻¹]"], correct: 0, note: "F = ma → mass × length / time²." },
      { q: "In an isothermal process for an ideal gas, what stays constant?", a: ["Temperature", "Pressure", "Volume", "Heat"], correct: 0, note: "Isothermal means ΔT = 0." },
      { q: "Two resistors of 6 Ω each in parallel give an equivalent resistance of:", a: ["3 Ω", "12 Ω", "6 Ω", "1.5 Ω"], correct: 0, note: "R/n = 6/2 = 3 Ω." },
      { q: "What is the speed of light in vacuum (approx.)?", a: ["3 × 10⁸ m/s", "3 × 10⁶ m/s", "3 × 10⁵ m/s", "3 × 10¹⁰ m/s"], correct: 0, note: "c ≈ 3 × 10⁸ m/s." },
      { q: "SI unit of capacitance is:", a: ["Farad", "Coulomb", "Volt", "Watt"], correct: 0, note: "C = Q/V, measured in Farads (F)." },
      { q: "Which particle has zero rest mass?", a: ["Photon", "Electron", "Proton", "Neutron"], correct: 0, note: "Photons always travel at c and have zero rest mass." },
      { q: "Angular momentum L is equal to:", a: ["Iω", "Iα", "½Iω²", "mω"], correct: 0, note: "Moment of inertia × angular velocity." }
    ];

    const ENGLISH_BANK = [
      { q: "Choose the SYNONYM of 'ABUNDANT':", a: ["Plentiful", "Scarce", "Fragile", "Silent"], correct: 0, note: "Abundant means existing in large quantities." },
      { q: "Choose the ANTONYM of 'BENEVOLENT':", a: ["Cruel", "Generous", "Kind", "Gentle"], correct: 0, note: "Benevolent means kind and charitable." },
      { q: "Analogy: BOOK : LIBRARY :: PAINTING : ?", a: ["Gallery", "Canvas", "Brush", "Artist"], correct: 0, note: "Books are kept in a library; paintings in a gallery." },
      { q: "Choose the SYNONYM of 'CONCISE':", a: ["Brief", "Wordy", "Slow", "Hidden"], correct: 0, note: "Concise means short and clear." },
      { q: "Choose the ANTONYM of 'TRANSPARENT':", a: ["Opaque", "Clear", "Bright", "Visible"], correct: 0, note: "Opaque blocks light; opposite of transparent." },
      { q: "Fill in the blank: Neither Ali nor his friends ___ ready.", a: ["are", "is", "was", "has"], correct: 0, note: "Verb agrees with the nearer plural subject 'friends'." },
      { q: "Choose the SYNONYM of 'DILIGENT':", a: ["Hardworking", "Lazy", "Noisy", "Rude"], correct: 0, note: "Diligent means showing steady, careful effort." },
      { q: "Analogy: THERMOMETER : TEMPERATURE :: BAROMETER : ?", a: ["Pressure", "Humidity", "Speed", "Weight"], correct: 0, note: "A barometer measures atmospheric pressure." },
      { q: "Choose the ANTONYM of 'OPTIMISTIC':", a: ["Pessimistic", "Hopeful", "Cheerful", "Calm"], correct: 0, note: "Optimistic expects the best; pessimistic expects the worst." },
      { q: "Choose the correctly spelled word:", a: ["Accommodate", "Acommodate", "Accomodate", "Acomodate"], correct: 0, note: "Double 'c' and double 'm': accommodate." },
      { q: "Fill in the blank: She is fond ___ reading.", a: ["of", "in", "at", "with"], correct: 0, note: "Standard preposition: 'fond of'." },
      { q: "Choose the SYNONYM of 'VIVID':", a: ["Bright", "Dull", "Weak", "Pale"], correct: 0, note: "Vivid means intensely clear or bright." }
    ];

    const MATCH_DECKS = {
      chem: [
        { a: "Na", b: "Sodium" },
        { a: "K", b: "Potassium" },
        { a: "Fe", b: "Iron" },
        { a: "-OH", b: "Alcohol" },
        { a: "-COOH", b: "Carboxylic Acid" },
        { a: "pH < 7", b: "Acidic" }
      ],
      cs: [
        { a: "AND Gate", b: "A · B" },
        { a: "OR Gate", b: "A + B" },
        { a: "Binary 101", b: "Decimal 5" },
        { a: "1 Byte", b: "8 Bits" },
        { a: "RAM", b: "Volatile Memory" },
        { a: "CPU", b: "ALU + CU" }
      ]
    };

    function generateMathQuestion() {
      const types = ['trig', 'deriv', 'log', 'linear', 'power', 'percent'];
      const t = types[Math.floor(Math.random() * types.length)];
      if (t === 'trig') {
        const pool = [
          { q: "What is sin(30°)?", ans: "1/2", wrong: ["√3/2", "1", "0"] },
          { q: "What is cos(60°)?", ans: "1/2", wrong: ["√3/2", "0", "1/√2"] },
          { q: "What is tan(45°)?", ans: "1", wrong: ["0", "√3", "1/√3"] },
          { q: "What is sin(90°)?", ans: "1", wrong: ["0", "1/2", "−1"] },
          { q: "What is cos(0°)?", ans: "1", wrong: ["0", "1/2", "√3/2"] },
          { q: "What is sec(60°)?", ans: "2", wrong: ["1/2", "√2", "√3"] }
        ];
        const p = pool[Math.floor(Math.random() * pool.length)];
        return makeQuestion(p.q, p.ans, p.wrong, "Recall the standard angle table (0°, 30°, 45°, 60°, 90°).");
      }
      if (t === 'deriv') {
        const n = 2 + Math.floor(Math.random() * 5);
        const c = 1 + Math.floor(Math.random() * 4);
        const ans = `${c * n}x${n - 1 === 1 ? '' : '^' + (n - 1)}`;
        return makeQuestion(
          `Find d/dx (${c === 1 ? '' : c}x^${n}):`,
          ans,
          [`${n}x^${n}`, `${c}x^${n - 1}`, `${c * n}x^${n}`],
          "Power rule: d/dx(cxⁿ) = c·n·xⁿ⁻¹."
        );
      }
      if (t === 'log') {
        const pool = [
          { q: "What is log₁₀(100)?", ans: "2", wrong: ["1", "10", "3"] },
          { q: "What is log₁₀(1000)?", ans: "3", wrong: ["2", "100", "4"] },
          { q: "What is log₂(8)?", ans: "3", wrong: ["2", "4", "16"] },
          { q: "What is log₂(16)?", ans: "4", wrong: ["2", "3", "8"] },
          { q: "What is ln(e²)?", ans: "2", wrong: ["1", "e", "0"] },
          { q: "What is log₁₀(1)?", ans: "0", wrong: ["1", "10", "−1"] }
        ];
        const p = pool[Math.floor(Math.random() * pool.length)];
        return makeQuestion(p.q, p.ans, p.wrong, "Remember: log_b(bᵏ) = k.");
      }
      if (t === 'linear') {
        const x = 2 + Math.floor(Math.random() * 9);
        const a = 2 + Math.floor(Math.random() * 4);
        const b = 1 + Math.floor(Math.random() * 8);
        const rhs = a * x + b;
        return makeQuestion(
          `Solve for x: ${a}x + ${b} = ${rhs}`,
          `${x}`,
          [`${x + 1}`, `${x - 1}`, `${x + 2}`],
          `Subtract ${b} then divide by ${a}.`
        );
      }
      if (t === 'power') {
        const base = 2 + Math.floor(Math.random() * 3);
        const exp = 2 + Math.floor(Math.random() * 3);
        const val = Math.pow(base, exp);
        return makeQuestion(
          `Compute ${base}^${exp}:`,
          `${val}`,
          [`${val + base}`, `${base * exp}`, `${val - base}`],
          `Multiply ${base} by itself ${exp} times.`
        );
      }
      // percent
      const pcts = [10, 20, 25, 50];
      const pct = pcts[Math.floor(Math.random() * pcts.length)];
      const num = (1 + Math.floor(Math.random() * 8)) * 20;
      const ans = (pct / 100) * num;
      return makeQuestion(
        `What is ${pct}% of ${num}?`,
        `${ans}`,
        [`${ans + 10}`, `${Math.max(1, ans - 5)}`, `${ans * 2}`],
        `${pct}% = ${pct / 100} × ${num} = ${ans}.`
      );
    }

    function makeQuestion(q, ans, wrongs, note) {
      const options = [ans, ...wrongs.slice(0, 3)];
      const shuffled = shuffle(options.map((text, idx) => ({ text, isCorrect: idx === 0 })));
      return {
        q,
        a: shuffled.map(o => o.text),
        correct: shuffled.findIndex(o => o.isCorrect),
        note
      };
    }

    function shuffle(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    // ---------- Sound (Web Audio API) ----------
    let audioCtx = null;
    let soundOn = true;
    function ensureAudio() {
      if (!soundOn) return null;
      if (!audioCtx) {
        try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    }
    function playTone(freq, dur = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
      const ctx = ensureAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const t = ctx.currentTime + delay;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(gainVal, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }
    function sfxCorrect() { if(window.ECATSound){window.ECATSound.play('correct');return;} playTone(523.25, 0.1, 'triangle', 0.09); playTone(659.25, 0.14, 'triangle', 0.09, 0.07); }
    function sfxWrong() { if(window.ECATSound){window.ECATSound.play('wrong');return;} playTone(210, 0.18, 'sawtooth', 0.05); }
    function sfxWin() { if(window.ECATSound){window.ECATSound.play('victory');return;} playTone(523, 0.12, 'triangle', 0.09); playTone(659, 0.12, 'triangle', 0.09, 0.09); playTone(784, 0.22, 'triangle', 0.1, 0.18); }

    // ---------- Persistent State ----------
    const STORE_KEY = 'ecat_prep_arcade_v1';
    let state = {
      xp: 0,
      best: { physics: 0, math: 0, match: 0, english: 0 },
      scoring: 'practice', // 'practice' (+1/0) | 'ecat' (+4/-1)
      pace: 'normal' // easy (90s) | normal (60s) | rush (35s)
    };
    const PACE_SECONDS = { easy: 90, normal: 60, rush: 35 };

    function loadState() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          state.xp = Number(parsed.xp) || 0;
          state.best = Object.assign({ physics: 0, math: 0, match: 0, english: 0 }, parsed.best || {});
          if (parsed.scoring === 'ecat' || parsed.scoring === 'practice') state.scoring = parsed.scoring;
          if (PACE_SECONDS[parsed.pace]) state.pace = parsed.pace;
        }
      } catch (e) {}
    }
    function saveState() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function updateHubStats() {
      document.getElementById('xpCounter').textContent = state.xp;
      document.getElementById('best-physics').textContent = state.best.physics;
      document.getElementById('best-math').textContent = state.best.math;
      document.getElementById('best-match').textContent = state.best.match;
      document.getElementById('best-english').textContent = state.best.english;
      const total = state.best.physics + state.best.math + state.best.match + state.best.english;
      document.getElementById('bestTotalBadge').textContent = total;

      const isEcat = state.scoring === 'ecat';
      document.getElementById('modeBadge').textContent = isEcat ? '+4 / -1' : '+1 / 0';
      document.getElementById('modePracticeBtn').className = isEcat
        ? 'text-xs font-semibold py-1 rounded-md text-indigo-100 hover:text-white transition'
        : 'text-xs font-semibold py-1 rounded-md bg-white text-indigo-700 shadow-sm transition';
      document.getElementById('modeEcatBtn').className = isEcat
        ? 'text-xs font-semibold py-1 rounded-md bg-white text-indigo-700 shadow-sm transition'
        : 'text-xs font-semibold py-1 rounded-md text-indigo-100 hover:text-white transition';

      document.querySelectorAll('.pace-btn').forEach(btn => {
        const active = btn.dataset.pace === state.pace;
        btn.className = active
          ? 'pace-btn px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white transition'
          : 'pace-btn px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition';
      });
    }

    // ---------- View Navigation ----------
    let activeGame = null;
    let quizTimer = null;
    let matchTimer = null;

    function stopTimers() {
      if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
      if (matchTimer) { clearInterval(matchTimer); matchTimer = null; }
    }

    function showView(id) {
      ['hubView', 'quizView', 'matchView', 'resultView'].forEach(v => {
        document.getElementById(v).classList.toggle('hidden', v !== id);
      });
    }

    function goHome() {
      stopTimers();
      activeGame = null;
      updateHubStats();
      showView('hubView');
    }

    // ---------- Quiz Engine ----------
    let qState = {
      subject: 'physics',
      pool: [],
      current: null,
      locked: false,
      score: 0,
      streak: 0,
      asked: 0,
      correctCount: 0,
      timeLeft: 60,
      totalTime: 60
    };

    function startQuiz(subject) {
      stopTimers();
      activeGame = subject;
      const totalTime = PACE_SECONDS[state.pace];
      qState = {
        subject,
        pool: subject === 'physics' ? shuffle(PHYSICS_BANK) : subject === 'english' ? shuffle(ENGLISH_BANK) : [],
        current: null,
        locked: false,
        score: 0,
        streak: 0,
        asked: 0,
        correctCount: 0,
        timeLeft: totalTime,
        totalTime
      };
      const tagMap = { physics: 'Physics Formula Blitz', math: 'Mental Math Sprint', english: 'English Vocab Dash' };
      document.getElementById('quizSubjectTag').textContent = tagMap[subject];
      updateQuizHud();
      showView('quizView');
      nextQuizQuestion();

      quizTimer = setInterval(() => {
        qState.timeLeft -= 1;
        updateQuizHud();
        if (qState.timeLeft <= 0) {
          stopTimers();
          finishQuiz();
        }
      }, 1000);
    }

    function updateQuizHud() {
      document.getElementById('quizScore').textContent = qState.score;
      document.getElementById('quizStreak').textContent = qState.streak;
      const badge = document.getElementById('quizTimerBadge');
      badge.textContent = `${Math.max(0, qState.timeLeft)}s`;
      badge.className = qState.timeLeft <= 10
        ? 'px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 animate-pulse'
        : 'px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700';
      const pct = Math.max(0, Math.min(100, (qState.timeLeft / qState.totalTime) * 100));
      const bar = document.getElementById('quizTimerBar');
      bar.style.width = pct + '%';
      bar.className = qState.timeLeft <= 10
        ? 'h-full bg-rose-500 transition-all duration-300'
        : 'h-full bg-indigo-600 transition-all duration-300';
    }

    function nextQuizQuestion() {
      qState.locked = false;
      let item;
      if (qState.subject === 'math') {
        item = generateMathQuestion();
      } else {
        if (qState.pool.length === 0) {
          qState.pool = shuffle(qState.subject === 'physics' ? PHYSICS_BANK : ENGLISH_BANK);
        }
        const raw = qState.pool.pop();
        const opts = raw.a.map((text, i) => ({ text, isCorrect: i === raw.correct }));
        const shuf = shuffle(opts);
        item = {
          q: raw.q,
          a: shuf.map(o => o.text),
          correct: shuf.findIndex(o => o.isCorrect),
          note: raw.note
        };
      }
      qState.current = item;
      document.getElementById('quizProgressLabel').textContent = `Question ${qState.asked + 1}`;
      document.getElementById('quizPrompt').textContent = item.q;
      const fb = document.getElementById('quizFeedback');
      fb.classList.add('hidden');

      const box = document.getElementById('quizOptions');
      box.innerHTML = '';
      item.a.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt w-full text-left px-4 py-3.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 font-medium text-sm sm:text-base text-slate-800 transition flex items-center gap-3';
        btn.innerHTML = `<span class="w-6 h-6 rounded-md bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">${idx + 1}</span><span>${optText}</span>`;
        btn.addEventListener('click', () => handleQuizAnswer(idx));
        box.appendChild(btn);
      });
    }

    function handleQuizAnswer(idx) {
      if (qState.locked || !qState.current) return;
      qState.locked = true;
      qState.asked += 1;
      const isRight = idx === qState.current.correct;
      const btns = document.querySelectorAll('.quiz-opt');

      btns.forEach((b, i) => {
        b.disabled = true;
        if (i === qState.current.correct) {
          b.className = 'quiz-opt w-full text-left px-4 py-3.5 rounded-xl border-2 border-emerald-500 bg-emerald-50 font-semibold text-sm sm:text-base text-emerald-900 flex items-center gap-3';
        } else if (i === idx && !isRight) {
          b.className = 'quiz-opt w-full text-left px-4 py-3.5 rounded-xl border-2 border-rose-400 bg-rose-50 font-semibold text-sm sm:text-base text-rose-900 flex items-center gap-3 animate-shake';
        } else {
          b.className = 'quiz-opt w-full text-left px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm sm:text-base text-slate-400 flex items-center gap-3';
        }
      });

      const fb = document.getElementById('quizFeedback');
      fb.classList.remove('hidden');

      if (isRight) {
        sfxCorrect();
        qState.correctCount += 1;
        qState.streak += 1;
        const pts = state.scoring === 'ecat' ? 4 : 1;
        qState.score += pts;
        fb.className = 'rounded-xl p-3.5 text-sm font-medium bg-emerald-50 border border-emerald-200 text-emerald-800';
        fb.textContent = `✓ Correct (+${pts})! ${qState.current.note}`;
      } else {
        sfxWrong();
        qState.streak = 0;
        const pen = state.scoring === 'ecat' ? -1 : 0;
        qState.score += pen;
        fb.className = 'rounded-xl p-3.5 text-sm font-medium bg-rose-50 border border-rose-200 text-rose-800';
        fb.textContent = `✗ ${pen < 0 ? '(-1) ' : ''}${qState.current.note}`;
      }
      updateQuizHud();

      setTimeout(() => {
        if (activeGame === qState.subject && qState.timeLeft > 0) {
          nextQuizQuestion();
        }
      }, 950);
    }

    function finishQuiz() {
      sfxWin();
      const acc = qState.asked > 0 ? Math.round((qState.correctCount / qState.asked) * 100) : 0;
      const earnedXp = Math.max(0, qState.correctCount * 10 + (acc >= 80 && qState.asked >= 3 ? 20 : 0));
      state.xp += earnedXp;
      let isNewBest = false;
      if (qState.score > state.best[qState.subject]) {
        state.best[qState.subject] = qState.score;
        isNewBest = true;
      }
      saveState();

      document.getElementById('resultEmoji').textContent = acc >= 80 ? '🏆' : acc >= 50 ? '🎯' : '💪';
      document.getElementById('resultTitle').textContent = acc >= 80 ? 'Awesome Run!' : acc >= 50 ? 'Solid Practice!' : 'Good Warm-Up!';
      document.getElementById('resultSubtitle').textContent = `You got ${qState.correctCount} out of ${qState.asked} right (${state.scoring === 'ecat' ? 'ECAT +4/-1 mode' : 'Practice mode'}).`;
      document.getElementById('resScore').textContent = qState.score;
      document.getElementById('resStat2Label').textContent = 'Accuracy';
      document.getElementById('resStat2').textContent = `${acc}%`;
      document.getElementById('resXp').textContent = `+${earnedXp}`;
      document.getElementById('resNewBest').classList.toggle('hidden', !isNewBest);
      updateHubStats();
      showView('resultView');
    }

    // ---------- Memory Match Engine (Chem / CS) ----------
    let mState = {
      deck: 'chem',
      cards: [],
      flipped: [],
      matchedCount: 0,
      moves: 0,
      seconds: 0,
      busy: false
    };

    function startMatch(deckName = mState.deck) {
      stopTimers();
      activeGame = 'match';
      mState.deck = deckName;
      mState.flipped = [];
      mState.matchedCount = 0;
      mState.moves = 0;
      mState.seconds = 0;
      mState.busy = false;

      const isChem = deckName === 'chem';
      document.getElementById('deckChemBtn').className = isChem
        ? 'px-3 py-1 rounded-lg text-xs font-semibold bg-purple-600 text-white transition'
        : 'px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition';
      document.getElementById('deckCsBtn').className = !isChem
        ? 'px-3 py-1 rounded-lg text-xs font-semibold bg-purple-600 text-white transition'
        : 'px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition';

      const pairs = MATCH_DECKS[deckName];
      const built = [];
      pairs.forEach((p, idx) => {
        built.push({ pairId: idx, text: p.a, kind: 'Term' });
        built.push({ pairId: idx, text: p.b, kind: 'Match' });
      });
      mState.cards = shuffle(built);
      updateMatchHud();
      renderMatchGrid();
      showView('matchView');

      matchTimer = setInterval(() => {
        mState.seconds += 1;
        document.getElementById('matchTime').textContent = mState.seconds;
      }, 1000);
    }

    function updateMatchHud() {
      document.getElementById('matchMoves').textContent = mState.moves;
      document.getElementById('matchPairs').textContent = mState.matchedCount;
      document.getElementById('matchTime').textContent = mState.seconds;
    }

    function renderMatchGrid() {
      const grid = document.getElementById('matchGrid');
      grid.innerHTML = '';
      mState.cards.forEach((c, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'flip-card h-24 sm:h-28 focus:outline-none';
        card.dataset.idx = idx;
        card.innerHTML = `
          <div class="flip-inner">
            <div class="flip-front bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-sm border border-purple-500">
              <span class="text-xl font-extrabold opacity-80">?</span>
            </div>
            <div class="flip-back bg-purple-50 border-2 border-purple-300 text-slate-900 shadow-sm flex-col gap-0.5">
              <span class="text-[10px] uppercase tracking-wider font-bold text-purple-600">${c.kind}</span>
              <span class="text-xs sm:text-sm font-bold leading-tight">${c.text}</span>
            </div>
          </div>
        `;
        card.addEventListener('click', () => flipCard(idx, card));
        grid.appendChild(card);
      });
    }

    function flipCard(idx, el) {
      if (mState.busy) return;
      if (el.classList.contains('flipped') || el.classList.contains('matched')) return;
      ensureAudio();
      playTone(420, 0.05, 'sine', 0.05);
      el.classList.add('flipped');
      mState.flipped.push({ idx, el, pairId: mState.cards[idx].pairId });

      if (mState.flipped.length === 2) {
        mState.moves += 1;
        updateMatchHud();
        const [first, second] = mState.flipped;
        if (first.pairId === second.pairId) {
          sfxCorrect();
          first.el.classList.add('matched');
          second.el.classList.add('matched');
          first.el.querySelector('.flip-back').className = 'flip-back bg-emerald-50 border-2 border-emerald-400 text-emerald-900 shadow-sm flex-col gap-0.5';
          second.el.querySelector('.flip-back').className = 'flip-back bg-emerald-50 border-2 border-emerald-400 text-emerald-900 shadow-sm flex-col gap-0.5';
          mState.flipped = [];
          mState.matchedCount += 1;
          updateMatchHud();
          if (mState.matchedCount === 6) {
            stopTimers();
            setTimeout(finishMatch, 420);
          }
        } else {
          mState.busy = true;
          sfxWrong();
          setTimeout(() => {
            first.el.classList.remove('flipped');
            second.el.classList.remove('flipped');
            mState.flipped = [];
            mState.busy = false;
          }, 700);
        }
      }
    }

    function finishMatch() {
      sfxWin();
      const score = Math.max(10, 120 - (mState.moves * 4) - mState.seconds);
      const earnedXp = Math.max(20, Math.round(score / 2));
      state.xp += earnedXp;
      let isNewBest = false;
      if (score > state.best.match) {
        state.best.match = score;
        isNewBest = true;
      }
      saveState();

      document.getElementById('resultEmoji').textContent = '🎉';
      document.getElementById('resultTitle').textContent = 'All Pairs Matched!';
      document.getElementById('resultSubtitle').textContent = `Cleared the ${mState.deck === 'chem' ? 'Chemistry' : 'Computer Science'} deck in ${mState.seconds}s.`;
      document.getElementById('resScore').textContent = score;
      document.getElementById('resStat2Label').textContent = 'Moves';
      document.getElementById('resStat2').textContent = mState.moves;
      document.getElementById('resXp').textContent = `+${earnedXp}`;
      document.getElementById('resNewBest').classList.toggle('hidden', !isNewBest);
      updateHubStats();
      showView('resultView');
    }

    // ---------- Copy Helper & Toast ----------
    let toastTimer = null;
    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.remove('hidden-toast');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.add('hidden-toast'), 1800);
    }
    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard!')).catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text);
      }
    }
    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('Copied to clipboard!'); } catch (e) { showToast('Copy failed — select manually'); }
      document.body.removeChild(ta);
    }

    // ---------- Wire Events ----------
    document.getElementById('homeBtn').addEventListener('click', goHome);
    document.getElementById('quizBackBtn').addEventListener('click', goHome);
    document.getElementById('matchBackBtn').addEventListener('click', goHome);
    document.getElementById('resultHomeBtn').addEventListener('click', goHome);

    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      soundOn = !soundOn;
      if(window.ECATSound) window.ECATSound.setEnabled(soundOn);
      document.getElementById('soundIcon').textContent = soundOn ? '🔊' : '🔇';
      document.getElementById('soundLabel').textContent = soundOn ? 'Sound' : 'Muted';
      if (soundOn && !window.ECATSound) playTone(520, 0.08, 'sine', 0.06);
    });

    document.getElementById('modePracticeBtn').addEventListener('click', () => {
      state.scoring = 'practice';
      saveState();
      updateHubStats();
    });
    document.getElementById('modeEcatBtn').addEventListener('click', () => {
      state.scoring = 'ecat';
      saveState();
      updateHubStats();
    });

    document.querySelectorAll('.pace-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.pace = btn.dataset.pace;
        saveState();
        updateHubStats();
      });
    });

    document.querySelectorAll('[data-start-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        ensureAudio();
        const g = btn.dataset.startGame;
        if (g === 'match') startMatch(mState.deck);
        else startQuiz(g);
      });
    });

    document.getElementById('quizSkipBtn').addEventListener('click', () => {
      if (!qState.locked && qState.timeLeft > 0) nextQuizQuestion();
    });

    document.getElementById('deckChemBtn').addEventListener('click', () => startMatch('chem'));
    document.getElementById('deckCsBtn').addEventListener('click', () => startMatch('cs'));
    document.getElementById('matchRestartBtn').addEventListener('click', () => startMatch(mState.deck));

    document.getElementById('playAgainBtn').addEventListener('click', () => {
      if (activeGame === 'match') startMatch(mState.deck);
      else if (activeGame) startQuiz(activeGame);
      else goHome();
    });

    // Embed modal
    const modal = document.getElementById('embedModal');
    const closeModal = () => modal.classList.add('hidden');
    document.getElementById('embedBtn').addEventListener('click', () => modal.classList.remove('hidden'));
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('modalDoneBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.getElementById('copyHtmlBtn').addEventListener('click', () => copyText(document.getElementById('htmlSnippet').textContent));
    document.getElementById('copyMdBtn').addEventListener('click', () => copyText(document.getElementById('mdSnippet').textContent));

    // Keyboard shortcuts for quiz (1-4)
    document.addEventListener('keydown', (e) => {
      if (['physics', 'math', 'english'].includes(activeGame) && !document.getElementById('quizView').classList.contains('hidden')) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          handleQuizAnswer(parseInt(e.key, 10) - 1);
        }
      }
    });

    // Init
    loadState();
    updateHubStats();
