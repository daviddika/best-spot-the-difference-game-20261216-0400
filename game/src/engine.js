// Second Look — pure game engine: seeded deals, modes, scoring, hints,
// streaks, penalties and win/lose. No DOM here, so it is testable headless.
// The same seed always deals the same lies, in the same order, on any day
// the atlas is opened — that is what makes the daily deal fair to compare.
//
// Scoring shape: a find pays a base 150 plus a precision bonus for landing
// close to the centre of the lie, all scaled by the streak multiplier.
// Winning adds time, clean-hands and unspent-hint bonuses; missing costs
// points (and seconds, outside Casual) and breaks the streak.

export const MODES = {
  casual: {
    id: 'casual',
    name: 'Casual',
    icon: '☕',
    diffs: 6,
    seconds: 300,
    hints: 4,
    radius: 46,
    missSeconds: 0,
    missPoints: 25,
    hintCost: 60,
    blurb: '6 differences · 5:00 · 4 hints · gentle misses',
  },
  timed: {
    id: 'timed',
    name: 'Timed',
    icon: '⏱',
    diffs: 8,
    seconds: 180,
    hints: 3,
    radius: 36,
    missSeconds: 5,
    missPoints: 50,
    hintCost: 100,
    blurb: '8 differences · 3:00 · 3 hints · −5s per miss',
  },
  expert: {
    id: 'expert',
    name: 'Expert',
    icon: '◆',
    diffs: 10,
    seconds: 120,
    hints: 1,
    radius: 27,
    missSeconds: 10,
    missPoints: 90,
    hintCost: 180,
    blurb: 'All 10 differences · 2:00 · 1 hint · −10s per miss',
  },
};

// mulberry32: a tiny deterministic PRNG, good enough to shuffle ten lies.
export function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deal a mode-sized subset of a scene's ten authored differences.
// The scene's own seed salts the shuffle, so one seed deals different
// lies in the harbor than it does in the bakery.
export function dealDifferences(scene, mode, seed) {
  const rnd = mulberry(seed ^ (scene.seed * 2654435761));
  const pool = [...scene.diffs];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(mode.diffs, pool.length));
}

// One hunt through one scene in one mode. The shell paints it, clicks
// land in tap(), the clock drains through tick(), and every outcome is
// reported back as lastEvent so the shell can ring, ripple or celebrate.
export class Hunt {
  constructor(scene, modeId = 'timed', seed = 1) {
    this.scene = scene;
    this.mode = MODES[modeId] || MODES.timed;
    this.seed = seed;
    this.dealt = dealDifferences(scene, this.mode, seed);
    this.activeIds = new Set(this.dealt.map((d) => d.id));
    this.found = new Set();
    this.misses = 0;
    this.hintsLeft = this.mode.hints;
    this.hintsUsed = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.timeLeft = this.mode.seconds;
    this.elapsed = 0;
    this.state = 'playing';
    this.lastEvent = null;
    this.hintId = null;
    this.comboTimer = 0;
  }

  get total() {
    return this.dealt.length;
  }

  get remaining() {
    return this.total - this.found.size;
  }

  get progress() {
    return this.total ? this.found.size / this.total : 0;
  }

  // Each consecutive find inside the combo window raises the multiplier
  // by a quarter, up to a triple-paying streak of eight.
  multiplier() {
    return 1 + Math.min(this.streak, 8) * 0.25;
  }

  tick(dt) {
    if (this.state !== 'playing') return null;
    this.elapsed += dt;
    this.timeLeft -= dt;
    this.comboTimer = Math.max(0, this.comboTimer - dt);
    if (this.comboTimer === 0 && this.streak > 0) this.streak = 0;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.state = 'lost';
      this.lastEvent = { kind: 'timeout' };
      return this.lastEvent;
    }
    return null;
  }

  // Judge a click at canvas coordinates (x, y) on either panel: the
  // nearest unfound lie wins if it sits inside the mode's ring radius.
  tap(x, y) {
    if (this.state !== 'playing') return { kind: 'ignored' };
    let best = null;
    let bestDist = Infinity;
    for (const d of this.dealt) {
      if (this.found.has(d.id)) continue;
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    if (best && bestDist <= this.mode.radius) {
      this.found.add(best.id);
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.comboTimer = 14;
      const precisionBonus = Math.max(0, Math.round((this.mode.radius - bestDist) * 2));
      const points = Math.round((150 + precisionBonus) * this.multiplier());
      this.score += points;
      if (this.hintId === best.id) this.hintId = null;
      this.lastEvent = {
        kind: 'found',
        diff: best,
        points,
        streak: this.streak,
        multiplier: this.multiplier(),
      };
      if (this.remaining === 0) {
        const timeBonus = Math.round(this.timeLeft) * 10;
        const cleanBonus = this.misses === 0 ? 400 : 0;
        const hintBonus = this.hintsLeft * 75;
        this.score += timeBonus + cleanBonus + hintBonus;
        this.state = 'won';
        this.lastEvent = {
          ...this.lastEvent,
          kind: 'won',
          timeBonus,
          cleanBonus,
          hintBonus,
        };
      }
      return this.lastEvent;
    }
    // A miss: streak broken, points docked, clock docked outside Casual.
    this.misses++;
    this.streak = 0;
    this.comboTimer = 0;
    this.score = Math.max(0, this.score - this.mode.missPoints);
    this.timeLeft = Math.max(0, this.timeLeft - this.mode.missSeconds);
    this.lastEvent = {
      kind: 'miss',
      x,
      y,
      points: -this.mode.missPoints,
      seconds: -this.mode.missSeconds,
    };
    if (this.timeLeft <= 0) this.state = 'lost';
    return this.lastEvent;
  }

  // Spend a hint: one hiding lie glimmers on both panels, at a price.
  // The pick is seeded, so replaying a hunt hints the same lie first.
  hint() {
    if (this.state !== 'playing' || this.hintsLeft <= 0) return null;
    const left = this.dealt.filter((d) => !this.found.has(d.id));
    if (!left.length) return null;
    const rnd = mulberry(this.seed + this.hintsUsed * 7919 + this.found.size * 104729);
    const pick = left[Math.floor(rnd() * left.length)];
    this.hintsLeft--;
    this.hintsUsed++;
    this.hintId = pick.id;
    this.score = Math.max(0, this.score - this.mode.hintCost);
    this.lastEvent = { kind: 'hint', diff: pick, cost: this.mode.hintCost };
    return pick;
  }

  stars() {
    if (this.state !== 'won') return 0;
    let s = 1;
    if (this.misses <= 2 && this.hintsUsed <= 1) s = 2;
    if (this.misses === 0 && this.hintsUsed === 0 && this.timeLeft > this.mode.seconds * 0.25) s = 3;
    return s;
  }

  summary() {
    return {
      scene: this.scene.id,
      mode: this.mode.id,
      score: this.score,
      found: this.found.size,
      total: this.total,
      remaining: this.remaining,
      misses: this.misses,
      hintsUsed: this.hintsUsed,
      bestStreak: this.bestStreak,
      timeLeft: Math.ceil(this.timeLeft),
      elapsed: Math.round(this.elapsed),
      state: this.state,
      stars: this.stars(),
    };
  }
}

// The daily deal's seed: YYYYMMDD, the same for every player that day.
export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

// How the counter should read mid-hunt: "3 found · 5 still hiding".
export function counterText(hunt) {
  return hunt.found.size + ' found · ' + hunt.remaining + ' still hiding';
}
