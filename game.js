'use strict';
/* ═══════════════════════════════════════════════════════════════
   BEAT DROP — game.js  (SPACING FIXED)
   ✔ Note speed calculated per song BPM so notes never stack
   ✔ One note per beat on Normal, one per 2 beats on Easy
   ✔ Real music playback
   ✔ Square notes
   ✔ No devicePixelRatio bug
═══════════════════════════════════════════════════════════════ */

/* ─── BEAT BUILDER ───────────────────────────────────────────────
   beatsPerNote: how many beats between each note
     2 = one note every 2 beats (Easy)
     1 = one note every beat    (Normal)
     0.5 = one note every half beat (Hard)
─────────────────────────────────────────────────────────────── */
function buildBeats(bpm, duration, beatsPerNote, startOffset) {
  const interval = (60 / bpm) * beatsPerNote;
  const times = [];
  let t = startOffset;
  while (t < duration - 1.0) {
    times.push(parseFloat(t.toFixed(3)));
    t += interval;
  }
  return times;
}

/* ─── SONG DATA ──────────────────────────────────────────────── */
const SONG_DB = [
  {
    id: 0,
    name: "STEREO LOVE",
    artist: "Edward Maya & Vika Jigulina",
    bpm: 126,
    duration: 210,
    locked: false,
    audioFile: "Edward Maya, Vika Jigulina - Stereo love (Radio Edit) (Lyrics).mp3",
    color1: "#e879f9",
    color2: "#7c3aed",
    gradient: "linear-gradient(135deg, #4a004a 0%, #1e0040 60%, #04020e 100%)",
    border: "rgba(232,121,249,0.3)",
    easy:   buildBeats(126, 210, 2,   2.0),
    normal: buildBeats(126, 210, 1,   2.0),
    hard:   buildBeats(126, 210, 0.5, 2.0),
  },
  {
    id: 1,
    name: "CLOSE TO THE SUN",
    artist: "TheFatRat & Anjulie",
    bpm: 140,
    duration: 220,
    locked: false,
    audioFile: "TheFatRat & Anjulie - Close To The Sun.mp3",
    color1: "#f97316",
    color2: "#dc2626",
    gradient: "linear-gradient(135deg, #3a0a00 0%, #1a0000 60%, #04020e 100%)",
    border: "rgba(249,115,22,0.3)",
    easy:   buildBeats(140, 220, 2,   2.0),
    normal: buildBeats(140, 220, 1,   2.0),
    hard:   buildBeats(140, 220, 0.5, 2.0),
  },
  {
    id: 2,
    name: "ARMAGEDDON",
    artist: "aespa",
    bpm: 155,
    duration: 200,
    locked: true,
    audioFile: "aespa 'Armageddon' Lyrics (에스파 Armageddon 가사) (Color Coded Lyrics).mp3",
    color1: "#06b6d4",
    color2: "#0ea5e9",
    gradient: "linear-gradient(135deg, #002030 0%, #00101a 60%, #04020e 100%)",
    border: "rgba(6,182,212,0.3)",
    easy:   buildBeats(155, 200, 2,   2.0),
    normal: buildBeats(155, 200, 1,   2.0),
    hard:   buildBeats(155, 200, 0.5, 2.0),
  },
  {
    id: 3,
    name: "WHAT IS LOVE?",
    artist: "TWICE",
    bpm: 118,
    duration: 215,
    locked: true,
    audioFile: "TWICE (트와이스) - What is Love_ [HANROMENG Color Coded Lyrics].mp3",
    color1: "#f43f5e",
    color2: "#fb7185",
    gradient: "linear-gradient(135deg, #2a0015 0%, #1a0010 60%, #04020e 100%)",
    border: "rgba(244,63,94,0.3)",
    easy:   buildBeats(118, 215, 2,   2.0),
    normal: buildBeats(118, 215, 1,   2.0),
    hard:   buildBeats(118, 215, 0.5, 2.0),
  }
];

/* ─── STATE ──────────────────────────────────────────────────── */
const State = {
  selectedSong:  0,
  selectedDiff:  1,
  isTutorial:    false,
  unlockedSongs: [true, true, false, false],
};

/* ─── UTILS ──────────────────────────────────────────────────── */
function $(id) { return document.getElementById(id); }
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}
function pad6(n) { return String(Math.floor(Math.max(0, n))).padStart(6, '0'); }
function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1,3),16),
    parseInt(hex.slice(3,5),16),
    parseInt(hex.slice(5,7),16)
  ].join(',');
}
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y,     x + w, y + r,     r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x,     y + h, x,     y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x,     y,     x + r, y,         r);
  ctx.closePath();
}

/* ═══════════════════════════════════════════════════════════════
   SPLASH
═══════════════════════════════════════════════════════════════ */
(function initSplash() {
  const fill = $('loading-fill');
  const text = $('loading-text');
  const msgs = ['LOADING...', 'AUDIO INIT...', 'SYNCING BPM...', 'READY'];
  let pct = 0;
  const iv = setInterval(() => {
    pct = Math.min(pct + Math.random() * 18 + 4, 100);
    if (fill) fill.style.width = pct + '%';
    if (text) text.textContent = msgs[Math.min(3, Math.floor(pct / 26))];
    if (pct >= 100) { clearInterval(iv); setTimeout(() => showScreen('screen-menu'), 500); }
  }, 100);
})();

/* ═══════════════════════════════════════════════════════════════
   MENU BACKGROUND CANVAS
═══════════════════════════════════════════════════════════════ */
(function menuCanvas() {
  let raf = null;
  function init() {
    const canvas = $('menu-canvas');
    if (!canvas) return;
    if (raf) cancelAnimationFrame(raf);
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const notes = Array.from({ length: 8 }, () => ({
      x: W / 2, y: Math.random() * H,
      speed: 70 + Math.random() * 60,
      alpha: 0.06 + Math.random() * 0.1,
      color: Math.random() > 0.5 ? '#a855f7' : '#ec4899',
    }));
    let last = performance.now();
    function draw(ts) {
      const dt = Math.min((ts - last) / 1000, 0.05); last = ts;
      ctx.clearRect(0, 0, W, H);
      for (const n of notes) {
        n.y += n.speed * dt;
        if (n.y > H + 20) n.y = -20;
        ctx.globalAlpha = n.alpha;
        ctx.fillStyle = n.color; ctx.shadowColor = n.color; ctx.shadowBlur = 10;
        roundRect(ctx, n.x - 36, n.y - 10, 72, 20, 7); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
  }
  const obs = new MutationObserver(() => {
    if ($('screen-menu') && $('screen-menu').classList.contains('active')) setTimeout(init, 50);
  });
  if ($('screen-menu')) obs.observe($('screen-menu'), { attributes: true, attributeFilter: ['class'] });
})();

/* ═══════════════════════════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════════════════════════ */
const UI = {
  goMenu()       { showScreen('screen-menu'); },
  goSongSelect() { SS.build(); showScreen('screen-songselect'); },
  startTutorial() {
    State.isTutorial = true; State.selectedSong = 0; State.selectedDiff = 0;
    Game.init(); showScreen('screen-game'); Game.showTutorial();
  }
};

/* ═══════════════════════════════════════════════════════════════
   SONG SELECT
═══════════════════════════════════════════════════════════════ */
const SS = {
  idx: 0, diff: 1,
  build() {
    this.idx = State.selectedSong; this.diff = State.selectedDiff;
    this.renderCards(); this.renderDots(); this.updateDiffBtns();
    this.updateCount(); this.updateStartBtn();
  },
  renderCards() {
    const c = $('ss-cards'); if (!c) return; c.innerHTML = '';
    SONG_DB.forEach((song, i) => {
      const locked = !State.unlockedSongs[i];
      const el = document.createElement('div');
      el.className = 'song-card' + (i === this.idx ? ' active' : '');
      el.id = 'sc-' + i;
      el.innerHTML =
        '<div class="sc-bg" style="background:' + song.gradient + ';border:1px solid ' + song.border + ';"></div>' +
        (locked ? '<div class="sc-locked-overlay"><div class="sc-lock-icon">🔒</div><div class="sc-lock-lbl">LOCKED</div><div class="sc-lock-hint">Complete previous song to unlock</div></div>' : '') +
        '<div class="sc-content">' +
          '<div class="sc-num">TRACK ' + String(i+1).padStart(2,'0') + '</div>' +
          '<div class="sc-name">' + song.name + '</div>' +
          '<div class="sc-artist">' + song.artist + '</div>' +
          '<div class="sc-bpm">◈ ' + song.bpm + ' BPM</div>' +
          '<div class="sc-waveform" id="wv-' + i + '"></div>' +
        '</div>';
      c.appendChild(el);
      this.buildWaveform(song, i);
    });
  },
  buildWaveform(song, idx) {
    const el = $('wv-' + idx); if (!el) return; el.innerHTML = '';
    for (let i = 0; i < 28; i++) {
      const b = document.createElement('div');
      b.className = 'wv-bar';
      b.style.cssText = 'height:' + (8 + Math.random()*28) + 'px;background:linear-gradient(to top,' + song.color2 + '55,' + song.color1 + ');animation-delay:' + (Math.random()*0.7).toFixed(2) + 's;animation-duration:' + (0.5+Math.random()*0.5).toFixed(2) + 's;';
      el.appendChild(b);
    }
  },
  renderDots() {
    const w = $('ss-dots'); if (!w) return; w.innerHTML = '';
    SONG_DB.forEach((_, i) => {
      const d = document.createElement('div');
      d.className = 'ss-dot' + (i === this.idx ? ' active' : '');
      w.appendChild(d);
    });
  },
  updateCount() { const e = $('ss-count'); if (e) e.textContent = (this.idx+1) + ' / ' + SONG_DB.length; },
  updateDiffBtns() {
    [['diff-easy','active-easy'],['diff-normal','active-normal'],['diff-hard','active-hard']].forEach(([id,cls],i) => {
      const b = $(id); if (!b) return;
      b.className = 'diff-btn'; if (i === this.diff) b.classList.add(cls);
    });
  },
  updateStartBtn() { const b = $('ss-start'); if (b) b.disabled = !State.unlockedSongs[this.idx]; },
  prev() { const o = this.idx; this.idx = (this.idx-1+SONG_DB.length)%SONG_DB.length; this.transition(o,'right'); },
  next() { const o = this.idx; this.idx = (this.idx+1)%SONG_DB.length; this.transition(o,'left'); },
  transition(oldIdx, dir) {
    const o = $('sc-'+oldIdx), n = $('sc-'+this.idx);
    if (o) { o.classList.remove('active'); o.classList.add('prev'); }
    if (n) {
      n.style.transition = 'none';
      n.style.transform  = 'translateX(' + (dir==='left'?'50px':'-50px') + ')';
      n.style.opacity    = '0';
      n.classList.add('active');
      requestAnimationFrame(() => {
        n.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
        n.style.transform  = 'translateX(0)'; n.style.opacity = '1';
      });
    }
    setTimeout(() => { if (o) o.classList.remove('prev'); }, 350);
    this.renderDots(); this.updateCount(); this.updateStartBtn();
  },
  setDiff(d) { this.diff = d; this.updateDiffBtns(); },
  startSelected() {
    if (!State.unlockedSongs[this.idx]) return;
    State.selectedSong = this.idx; State.selectedDiff = this.diff; State.isTutorial = false;
    Game.init(); showScreen('screen-game'); Game.startCountdown();
  }
};

/* ═══════════════════════════════════════════════════════════════
   GAME ENGINE
═══════════════════════════════════════════════════════════════ */
const Game = {
  canvas: null, ctx: null, audio: null,

  /* Layout — pure CSS pixels */
  W: 0, H: 0, HIT_Y: 0, LANE_W: 0, LANE_X: 0, NOTE_W: 0, NOTE_H: 0,

  /* Note speed is calculated dynamically per BPM in calcSpeed() */
  NOTE_SPEED: 300,

  PERFECT_WIN: 0.05,  // ±50ms
  GOOD_WIN:    0.12,  // ±120ms

  /* Runtime */
  running: false, paused: false,
  startTime: 0, lastFrameT: 0,
  notes: [], particles: [],
  spawnIdx: 0, timestamps: [], anticipation: 0,

  /* Score */
  score: 0, combo: 0, maxCombo: 0, health: 0.7,
  perfects: 0, goods: 0, misses: 0, totalNotes: 0,

  /* Visual */
  hitLineGlow: 0, beatPulse: 0, lastBeatT: 0, raf: null,

  /* ── SPEED CALCULATOR ──────────────────────────────────────
     The core fix: note speed must be fast enough that ONE note
     fully clears the screen before the next one spawns.

     Between two consecutive notes (on Normal = 1 beat apart):
       time_between = 60/bpm  seconds
       note must travel: NOTE_H + minGap pixels in that time
       so: speed = (NOTE_H + minGap) / time_between

     We then add a multiplier per difficulty so Hard is faster.
  ────────────────────────────────────────────────────────── */
  calcSpeed(bpm, diff) {
    const NOTE_H        = this.NOTE_H || 100;
    const minGap        = 30;                  // px gap between notes
    const secPerBeat    = 60 / bpm;
    // On Normal, notes are 1 beat apart; on Easy, 2 beats; on Hard, 0.5 beats
    const beatsPerNote  = [2, 1, 0.5][diff];
    const interval      = secPerBeat * beatsPerNote;
    // Speed needed so (NOTE_H + gap) clears in one interval
    const minSpeed      = (NOTE_H + minGap) / interval;
    // Add a small margin so notes arrive visibly separate
    return Math.round(minSpeed * 1.15);
  },

  /* ── RESIZE ─────────────────────────────────────────────── */
  resize() {
    const c = this.canvas; if (!c) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    c.width = W; c.height = H;
    this.W      = W;
    this.H      = H;
    this.HIT_Y  = Math.round(H * 0.75);
    this.LANE_W = Math.round(Math.min(W * 0.30, 120));
    this.LANE_X = Math.round(W / 2 - this.LANE_W / 2);
    this.NOTE_W = this.LANE_W - 10;
    this.NOTE_H = this.NOTE_W;    // square notes
  },

  /* ── AUDIO ──────────────────────────────────────────────── */
  stopAudio() {
    if (this.audio) { this.audio.pause(); this.audio.currentTime = 0; this.audio = null; }
  },
  playAudio() {
    this.stopAudio();
    const song = SONG_DB[State.selectedSong];
    if (!song.audioFile) return;
    this.audio = new Audio(song.audioFile);
    this.audio.volume = 1.0;
    this.audio.addEventListener('ended', () => { if (this.running) this.endSong(); });
    const p = this.audio.play();
    if (p !== undefined) {
      p.catch(() => {
        const unlock = () => { if (this.audio) this.audio.play().catch(()=>{}); };
        document.addEventListener('pointerdown', unlock, { once: true });
      });
    }
  },

  /* ── INIT ───────────────────────────────────────────────── */
  init() {
    this.canvas = $('game-canvas');
    this.ctx    = this.canvas.getContext('2d');
    this.resize();
    this.stopAudio();

    this.running = false; this.paused = false;
    this.notes = []; this.particles = []; this.spawnIdx = 0;
    this.score = 0; this.combo = 0; this.maxCombo = 0; this.health = 0.7;
    this.perfects = 0; this.goods = 0; this.misses = 0;
    this.hitLineGlow = 0; this.beatPulse = 0;

    const song    = SONG_DB[State.selectedSong];
    const diffKey = ['easy','normal','hard'][State.selectedDiff];
    this.timestamps = [...song[diffKey]];
    this.totalNotes = this.timestamps.length;

    // Speed calculated from BPM so notes are always properly spaced
    this.NOTE_SPEED  = this.calcSpeed(song.bpm, State.selectedDiff);
    this.anticipation = (this.HIT_Y + this.NOTE_H) / this.NOTE_SPEED;

    this.updateHUD(); this.updateMeter();
    $('hud-score').textContent = '000000';
    $('hud-combo').textContent = '';
    $('pause-overlay').classList.remove('show');
    $('countdown-wrap').classList.remove('show');
    $('tutorial-wrap').classList.remove('show');
    $('judge-popup').style.opacity = '0';
    $('acc-label').style.opacity   = '0';
  },

  /* ── INPUT ──────────────────────────────────────────────── */
  _tapHandler: null,
  bindTap() {
    this._tapHandler = (e) => {
      if (!this.running || this.paused) return;
      if (e.target && e.target.id === 'pause-btn') return;
      e.preventDefault();
      this.processTap();
    };
    $('screen-game').addEventListener('pointerdown', this._tapHandler, { passive: false });
  },
  unbindTap() {
    if (this._tapHandler) {
      $('screen-game').removeEventListener('pointerdown', this._tapHandler);
      this._tapHandler = null;
    }
  },

  /* ── TUTORIAL ───────────────────────────────────────────── */
  showTutorial()    { $('tutorial-wrap').classList.add('show'); },
  dismissTutorial() { $('tutorial-wrap').classList.remove('show'); this.startCountdown(); },

  /* ── COUNTDOWN ──────────────────────────────────────────── */
  startCountdown(n = 3) {
    const wrap = $('countdown-wrap'), num = $('countdown-num');
    wrap.classList.add('show');
    let count = n;
    const tick = () => {
      num.textContent = count > 0 ? String(count) : 'GO!';
      num.style.animation = 'none'; void num.offsetWidth;
      num.style.animation = 'cdPop 0.7s cubic-bezier(0.175,0.885,0.32,1.275)';
      if (count === 0) { setTimeout(() => { wrap.classList.remove('show'); this.begin(); }, 700); return; }
      count--; setTimeout(tick, 900);
    };
    tick();
  },

  /* ── BEGIN ──────────────────────────────────────────────── */
  begin() {
    this.startTime  = performance.now() / 1000;
    this.lastBeatT  = this.startTime;
    this.lastFrameT = this.startTime;
    this.running    = true;
    this.bindTap();
    this.playAudio();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.loop();
  },

  /* ── LOOP ───────────────────────────────────────────────── */
  loop() {
    if (!this.running) return;
    if (!this.paused) {
      const now = performance.now() / 1000;
      const dt  = Math.min(now - this.lastFrameT, 0.05);
      this.lastFrameT = now;
      this.update(dt);
      this.render();
    }
    this.raf = requestAnimationFrame(() => this.loop());
  },

  /* ── SONG TIME (synced to audio) ─────────────────────────── */
  getSongTime() {
    if (this.audio && !this.audio.paused && this.audio.currentTime > 0)
      return this.audio.currentTime;
    return this.running ? performance.now() / 1000 - this.startTime : 0;
  },

  /* ── UPDATE ─────────────────────────────────────────────── */
  update(dt) {
    const st = this.getSongTime();

    // Spawn notes
    while (
      this.spawnIdx < this.timestamps.length &&
      st >= this.timestamps[this.spawnIdx] - this.anticipation
    ) {
      this.notes.push({ y: -this.NOTE_H, hitTime: this.timestamps[this.spawnIdx], judged: false });
      this.spawnIdx++;
    }

    // Move + auto-miss
    for (let i = this.notes.length - 1; i >= 0; i--) {
      const n = this.notes[i];
      if (n.judged) { this.notes.splice(i, 1); continue; }
      n.y += this.NOTE_SPEED * dt;
      if (n.y > this.HIT_Y + this.NOTE_H + 20) {
        n.judged = true; this.applyMiss(); this.notes.splice(i, 1);
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 350 * dt; p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this.hitLineGlow = Math.max(0, this.hitLineGlow - dt * 4);

    const beatInt = 60 / SONG_DB[State.selectedSong].bpm;
    if (st - this.lastBeatT >= beatInt) { this.lastBeatT += beatInt; this.beatPulse = 1; }
    this.beatPulse = Math.max(0, this.beatPulse - dt * 7);
  },

  /* ── RENDER ─────────────────────────────────────────────── */
  render() {
    const { ctx, W, H, HIT_Y, LANE_X, LANE_W, NOTE_W, NOTE_H } = this;
    if (!ctx || W === 0 || H === 0) return;
    const song = SONG_DB[State.selectedSong];

    // Background
    ctx.fillStyle = '#04020e'; ctx.fillRect(0, 0, W, H);

    // Beat pulse
    if (this.beatPulse > 0) {
      ctx.fillStyle = 'rgba(168,85,247,' + (this.beatPulse * 0.05) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    // Lane fill
    ctx.fillStyle = 'rgba(168,85,247,0.08)'; ctx.fillRect(LANE_X, 0, LANE_W, H);

    // Lane edges
    ctx.strokeStyle = 'rgba(168,85,247,0.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(LANE_X, 0); ctx.lineTo(LANE_X, H);
    ctx.moveTo(LANE_X + LANE_W, 0); ctx.lineTo(LANE_X + LANE_W, H);
    ctx.stroke();

    // Top glow
    const tg = ctx.createLinearGradient(0, 0, 0, 80);
    tg.addColorStop(0, 'rgba(' + hexToRgb(song.color1) + ',0.25)');
    tg.addColorStop(1, 'transparent');
    ctx.fillStyle = tg; ctx.fillRect(LANE_X, 0, LANE_W, 80);

    // ── Hit Line ──
    const g = this.hitLineGlow;
    ctx.shadowColor = '#06b6d4'; ctx.shadowBlur = 22 + g * 30;
    ctx.strokeStyle = 'rgba(6,182,212,' + (0.18 + g * 0.25) + ')'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(LANE_X, HIT_Y); ctx.lineTo(LANE_X + LANE_W, HIT_Y); ctx.stroke();
    ctx.shadowBlur = 12 + g * 20;
    ctx.strokeStyle = 'rgba(6,182,212,' + (0.9 + g * 0.1) + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(LANE_X, HIT_Y); ctx.lineTo(LANE_X + LANE_W, HIT_Y); ctx.stroke();

    // Diamonds
    ctx.fillStyle = '#06b6d4'; ctx.shadowBlur = 10;
    [[LANE_X, HIT_Y],[LANE_X + LANE_W, HIT_Y]].forEach(([x,y]) => {
      ctx.save(); ctx.translate(x,y); ctx.rotate(Math.PI/4); ctx.fillRect(-6,-6,12,12); ctx.restore();
    });
    ctx.shadowBlur = 0;

    // ── Notes ──
    for (const note of this.notes) {
      if (note.judged) continue;
      const nx   = LANE_X + 5;
      const ny   = Math.round(note.y - NOTE_H / 2);
      const prox = Math.max(0, 1 - Math.abs(note.y - HIT_Y) / HIT_Y);

      ctx.shadowColor = song.color1;
      ctx.shadowBlur  = 10 + prox * 28;

      const ng = ctx.createLinearGradient(nx, ny, nx, ny + NOTE_H);
      ng.addColorStop(0, song.color1);
      ng.addColorStop(1, song.color2);
      ctx.fillStyle = ng;
      roundRect(ctx, nx, ny, NOTE_W, NOTE_H, 10);
      ctx.fill();

      // Shine
      ctx.shadowBlur = 0;
      ctx.fillStyle  = 'rgba(255,255,255,0.25)';
      roundRect(ctx, nx + 6, ny + 5, NOTE_W - 12, NOTE_H * 0.22, 5);
      ctx.fill();

      // Bottom reflection
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      roundRect(ctx, nx + 6, ny + NOTE_H * 0.72, NOTE_W - 12, NOTE_H * 0.2, 5);
      ctx.fill();
    }

    // ── Particles ──
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  },

  /* ── TAP / JUDGE ─────────────────────────────────────────── */
  processTap() {
    const st = this.getSongTime();
    let best = null, bestD = Infinity;
    for (const n of this.notes) {
      if (n.judged) continue;
      const d = Math.abs(st - n.hitTime);
      if (d < bestD) { bestD = d; best = n; }
    }
    if (!best) return;
    if      (bestD <= this.PERFECT_WIN) this.applyHit(best, 'PERFECT', 100);
    else if (bestD <= this.GOOD_WIN)    this.applyHit(best, 'GOOD',    50);
  },

  applyHit(note, result, base) {
    note.judged = true;
    this.combo++; if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    const mult = Math.min(Math.floor(this.combo / 10) + 1, 4);
    this.score += base * mult;
    if (result === 'PERFECT') { this.perfects++; this.health = Math.min(1, this.health + 0.07); }
    else                      { this.goods++;    this.health = Math.min(1, this.health + 0.03); }
    this.hitLineGlow = 1;
    this.updateHUD(); this.updateMeter();
    this.showJudge(result); this.spawnParticles(result); this.doFlash(result);
  },

  applyMiss() {
    this.combo = 0; this.misses++;
    this.health = Math.max(0, this.health - 0.12);
    this.updateHUD(); this.updateMeter();
    this.showJudge('MISS'); this.doFlash('MISS');
    if (this.health <= 0) this.gameOver();
  },

  /* ── HUD ─────────────────────────────────────────────────── */
  updateHUD() {
    $('hud-score').textContent = pad6(this.score);
    $('hud-combo').textContent = this.combo > 1 ? ('×' + this.combo) : '';
  },
  updateMeter() {
    const bar = $('meter-fill'); if (!bar) return;
    bar.style.width     = (this.health * 100) + '%';
    bar.style.boxShadow = this.health < 0.25
      ? '0 0 14px rgba(239,68,68,0.7)' : '0 0 10px rgba(16,185,129,0.4)';
  },

  /* ── JUDGE POPUP ─────────────────────────────────────────── */
  _jTimer: null,
  showJudge(result) {
    const el = $('judge-popup'), al = $('acc-label');
    const colors = { PERFECT: '#f59e0b', GOOD: '#06b6d4', MISS: '#ef4444' };
    const glows  = { PERFECT: 'rgba(245,158,11,0.6)', GOOD: 'rgba(6,182,212,0.5)', MISS: 'rgba(239,68,68,0.5)' };
    el.textContent = result;
    el.style.color = colors[result]; el.style.filter = 'drop-shadow(0 0 14px ' + glows[result] + ')';
    el.style.opacity = '1'; el.style.transform = 'translateX(-50%) scale(1.3)'; el.style.transition = 'none';
    if (result !== 'MISS') {
      al.textContent  = '±' + (Math.floor(Math.random() * (result === 'PERFECT' ? 45 : 70)) + 5) + 'ms';
      al.style.opacity = '1';
    } else { al.style.opacity = '0'; }
    clearTimeout(this._jTimer);
    this._jTimer = setTimeout(() => {
      el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      el.style.opacity = '0'; el.style.transform = 'translateX(-50%) scale(0.9)';
      al.style.transition = 'opacity 0.3s ease'; al.style.opacity = '0';
    }, 400);
  },

  doFlash(result) {
    const el = $('flash-overlay'); if (!el) return;
    const c = { PERFECT: 'rgba(168,85,247,0.12)', GOOD: 'rgba(6,182,212,0.1)', MISS: 'rgba(239,68,68,0.12)' };
    el.style.transition = 'none'; el.style.background = c[result]; el.style.opacity = '1';
    setTimeout(() => { el.style.transition = 'opacity 0.25s ease'; el.style.opacity = '0'; }, 60);
  },

  spawnParticles(result) {
    const song = SONG_DB[State.selectedSong];
    const cx = this.W / 2, cy = this.HIT_Y;
    const n  = result === 'PERFECT' ? 18 : 9;
    const cs = result === 'PERFECT'
      ? [song.color1, song.color2, '#ffffff', '#f59e0b']
      : [song.color1, '#06b6d4', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 / n) * i + (Math.random() - 0.5) * 0.5;
      const s = 90 + Math.random() * 150;
      this.particles.push({
        x: cx, y: cy, vx: Math.cos(a)*s, vy: Math.sin(a)*s - 90,
        r: 3 + Math.random() * 4,
        color: cs[Math.floor(Math.random() * cs.length)],
        life: 0.5 + Math.random() * 0.4, maxLife: 0.9,
      });
    }
  },

  /* ── PAUSE ──────────────────────────────────────────────── */
  togglePause() {
    this.paused = !this.paused;
    $('pause-overlay').classList.toggle('show', this.paused);
    if (this.audio) { if (this.paused) this.audio.pause(); else this.audio.play().catch(()=>{}); }
  },

  /* ── END STATES ─────────────────────────────────────────── */
  gameOver() {
    this.running = false; cancelAnimationFrame(this.raf); this.unbindTap(); this.stopAudio();
    $('go-score').textContent = pad6(this.score);
    setTimeout(() => showScreen('screen-gameover'), 400);
  },

  endSong() {
    if (!this.running) return;
    this.running = false; cancelAnimationFrame(this.raf); this.unbindTap(); this.stopAudio();
    const next = State.selectedSong + 1;
    const didUnlock = next < SONG_DB.length && !State.unlockedSongs[next];
    if (next < SONG_DB.length) { State.unlockedSongs[next] = true; SONG_DB[next].locked = false; }
    this.showResults(didUnlock, next);
  },

  showResults(didUnlock, unlockedIdx) {
    const song  = SONG_DB[State.selectedSong];
    const total = this.perfects + this.goods + this.misses;
    const acc   = total > 0 ? (this.perfects*100 + this.goods*50) / (total*100) * 100 : 100;
    const rank  = acc >= 95 ? 'S' : acc >= 80 ? 'A' : acc >= 60 ? 'B' : 'C';
    const dN    = ['EASY','NORMAL','HARD'], dC = ['easy','normal','hard'];
    $('res-song-name').textContent  = song.name;
    $('res-diff-badge').textContent = dN[State.selectedDiff];
    $('res-diff-badge').className   = 'res-diff-badge ' + dC[State.selectedDiff];
    $('res-rank').textContent       = rank;
    $('res-rank').className         = 'res-rank rank-' + rank;
    $('res-score').textContent      = pad6(this.score);
    $('res-acc').textContent        = acc.toFixed(1) + '%';
    $('res-combo').textContent      = this.maxCombo;
    $('res-notes').textContent      = (this.perfects + this.goods) + '/' + this.totalNotes;
    $('cnt-perfect').textContent    = this.perfects;
    $('cnt-good').textContent       = this.goods;
    $('cnt-miss').textContent       = this.misses;
    const pct = n => total > 0 ? (n/total*100)+'%' : '0%';
    setTimeout(() => {
      $('bar-perfect').style.width = pct(this.perfects);
      $('bar-good').style.width    = pct(this.goods);
      $('bar-miss').style.width    = pct(this.misses);
    }, 300);
    const ul = $('res-unlock');
    if (didUnlock && unlockedIdx < SONG_DB.length) {
      ul.style.display = 'flex';
      $('unlock-text').textContent = '"' + SONG_DB[unlockedIdx].name + '" UNLOCKED!';
    } else { ul.style.display = 'none'; }
    showScreen('screen-results');
  },

  retry() {
    this.running = false; cancelAnimationFrame(this.raf); this.unbindTap(); this.stopAudio();
    $('pause-overlay').classList.remove('show');
    this.init(); showScreen('screen-game'); this.startCountdown();
  },

  quit() {
    this.running = false; cancelAnimationFrame(this.raf); this.unbindTap(); this.stopAudio();
    $('pause-overlay').classList.remove('show');
    showScreen('screen-menu');
  },
};

/* ─── RESIZE ─────────────────────────────────────────────────── */
window.addEventListener('resize', () => {
  if (Game.canvas && $('screen-game').classList.contains('active')) {
    Game.resize();
    Game.NOTE_SPEED  = Game.calcSpeed(SONG_DB[State.selectedSong].bpm, State.selectedDiff);
    Game.anticipation = (Game.HIT_Y + Game.NOTE_H) / Game.NOTE_SPEED;
  }
});

/* ─── MOBILE ─────────────────────────────────────────────────── */
document.addEventListener('touchmove',  e => e.preventDefault(), { passive: false });
document.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => e.preventDefault());
