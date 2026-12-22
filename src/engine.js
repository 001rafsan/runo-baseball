// RUNO Baseball: pitch against swing with dice on a diamond. Pure rules: no screen, no network.
// The pitcher picks fastball, curveball or change-up in secret; the batter answers with a power swing, a contact swing
// or takes the pitch. One die decides: hit, out, strike or ball. Three strikes out, four balls a walk, three outs and the
// sides change. Most runs after the last inning wins. 2 players, or 4 in two teams (0 and 2 against 1 and 3).
export function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const PITCHES = { fast: 'ফাস্টবল', curve: 'কার্ভবল', change: 'চেঞ্জ-আপ' };
export const SWINGS = { power: 'পাওয়ার সুইং', contact: 'কনট্যাক্ট সুইং', take: 'ছেড়ে দাও' };
// outcome by die (index 1..6): H1-H4 hits, O out, S strike, B ball, F foul (a strike, but never the third)
const T = {
  power: { fast: ['O', 'O', 'O', 'S', 'H2', 'H4'], curve: ['O', 'O', 'S', 'S', 'F', 'H1'], change: ['O', 'O', 'S', 'F', 'H1', 'H4'] },
  contact: { fast: ['O', 'O', 'F', 'S', 'H1', 'H1'], curve: ['O', 'O', 'F', 'H1', 'H1', 'H3'], change: ['O', 'O', 'F', 'O', 'H1', 'H2'] },
  take: { fast: ['S', 'S', 'S', 'S', 'B', 'B'], curve: ['S', 'S', 'B', 'B', 'B', 'B'], change: ['S', 'S', 'S', 'B', 'B', 'B'] },
};
export const RULES = { classic: { innings: 6 }, quick: { innings: 3 } };

export class Game {
  constructor({ n = 2, rnd = Math.random, rules = 'classic' } = {}) {
    n = n === 4 ? 4 : 2; const R = RULES[rules] || RULES.classic;
    Object.assign(this, { n, rnd, rules, innings: R.innings, inning: 1, half: 0, round: 1, over: false, winner: -1, winners: [], gained: 0, prize: 0, phase: 'pitch',
      runs: [0, 0], line: [[], []], outs: 0, balls: 0, strikes: 0, bases: [-1, -1, -1], pending: null, next: [[0, 0], [0, 0]], die: 0, last: null, hits: [0, 0], hrs: [0, 0] });
    this.line[0].push(0); this.turn = this.pitcher();
  }
  bat() { return this.half; } // team 0 bats in the top half
  members(t) { return [...Array(this.n).keys()].filter(p => p % 2 === t); }
  pick(t, role) { const m = this.members(t); return m[this.next[t][role] % m.length]; }
  pitcher() { return this.pick(1 - this.bat(), 1); }
  batter() { return this.pick(this.bat(), 0); }
  moves() { if (this.over) return []; return this.phase === 'pitch' ? Object.keys(PITCHES).map(k => ({ t: 'pitch', k })) : Object.keys(SWINGS).map(k => ({ t: 'swing', k })); }
  act(p, a) {
    if (this.over || p !== this.turn || !a) return false;
    if (a.t === 'pitch' && this.phase === 'pitch' && PITCHES[a.k]) { this.pending = { k: a.k, p }; this.phase = 'swing'; this.turn = this.batter(); this.last = { p, t: 'pitch' }; return { t: 'pitch', k: a.k }; }
    if (a.t !== 'swing' || this.phase !== 'swing' || !SWINGS[a.k]) return false;
    const pitch = this.pending.k, d = 1 + Math.floor(this.rnd() * 6), r = T[a.k][pitch][d - 1], t = this.bat(); this.die = d;
    const res = { t: 'swing', k: a.k, pitch, by: this.pending.p, die: d, r, team: t, from: this.bases.slice() }; this.pending = null;
    let done = false; // the at-bat is over
    if (r === 'B') { if (++this.balls >= 4) { res.walk = true; res.scored = this.advance(1, p, true); done = true; } }
    else if (r === 'S' || r === 'F') { if (r === 'S' || this.strikes < 2) this.strikes++; if (this.strikes >= 3) { res.k3 = true; this.outs++; done = true; } }
    else if (r === 'O') { this.outs++; res.out = true; done = true; }
    else { const n = +r[1]; res.hit = n; this.hits[t]++; if (n === 4) this.hrs[t]++; res.scored = this.advance(n, p, false); done = true; }
    res.to = this.bases.slice(); res.count = [this.balls, this.strikes];
    if (done) { this.balls = 0; this.strikes = 0; this.next[t][0]++; }
    this.next[1 - t][1]++;
    this.last = { p, ...res };
    if (this.half === 1 && this.inning >= this.innings && this.runs[1] > this.runs[0]) { this.finish(); res.end = true; return res; } // walk-off
    if (this.outs >= 3) { res.side = true; this.changeSides(res); if (this.over) { res.end = true; return res; } }
    this.phase = 'pitch'; this.turn = this.pitcher(); return res;
  }
  advance(n, p, forced) {
    let scored = 0; const add = () => { this.runs[this.bat()]++; this.line[this.bat()][this.inning - 1]++; scored++; };
    if (forced) { // a walk pushes runners only when they are forced
      if (this.bases[0] >= 0) { if (this.bases[1] >= 0) { if (this.bases[2] >= 0) add(); this.bases[2] = this.bases[1]; } this.bases[1] = this.bases[0]; }
      this.bases[0] = p; return scored;
    }
    for (let b = 2; b >= 0; b--) if (this.bases[b] >= 0) { if (b + n >= 3) add(); else this.bases[b + n] = this.bases[b]; this.bases[b] = -1; }
    if (n >= 4) add(); else this.bases[n - 1] = p;
    return scored;
  }
  changeSides(res) {
    this.outs = 0; this.bases = [-1, -1, -1]; this.balls = 0; this.strikes = 0;
    if (this.half === 0) { if (this.inning >= this.innings && this.runs[1] > this.runs[0]) { this.finish(); return; } this.half = 1; this.line[1].push(0); }
    else { if (this.inning >= this.innings && this.runs[0] !== this.runs[1]) { this.finish(); return; } if (this.inning >= this.innings + 3) { this.finish(); return; } this.inning++; this.half = 0; this.line[0].push(0); res.inning = this.inning; }
    this.round = this.inning;
  }
  finish() { this.phase = 'over'; this.over = true; const [a, b] = this.runs; this.winners = a === b ? [...Array(this.n).keys()] : this.members(a > b ? 0 : 1); this.winner = this.winners[0]; this.turn = this.winner; this.gained = 30 + Math.max(a, b) * 6; this.prize = this.gained; }
  snapshot() { const { rnd, ...s } = this; return JSON.parse(JSON.stringify(s)); }
  static fromSnapshot(s, rnd = Math.random) { const g = Object.create(Game.prototype); Object.assign(g, JSON.parse(JSON.stringify(s)), { rnd }); return g; }
}
// the pitch stays secret from the batting side until the swing
export function viewFor(g, me) { const s = g.snapshot(); if (s.pending && me % 2 !== s.pending.p % 2) s.pending = { k: null, p: s.pending.p }; return s; }
export const publicMove = (g, a) => a && a.t === 'pitch' ? { t: 'pitch' } : a;
export const publicResult = (g, x, me, p) => x && x.t === 'pitch' && me % 2 !== p % 2 ? { ...x, k: null } : x;
export const adopt = s => Game.fromSnapshot(s);
export function legal(g, p) { return g.over || p !== g.turn ? [] : g.moves(); }
// bots: pitchers mix (more fastballs ahead in the count); batters take with three balls, protect with two strikes
export function think(g, rnd = Math.random) {
  if (g.over) return null; const r = rnd();
  if (g.phase === 'pitch') { const ahead = g.strikes > g.balls; return { t: 'pitch', k: r < (ahead ? .45 : .38) ? 'fast' : r < .72 ? 'curve' : 'change' }; }
  if (g.balls === 3 && g.strikes < 2) return { t: 'swing', k: r < .55 ? 'take' : 'contact' };
  if (g.strikes === 2) return { t: 'swing', k: r < .7 ? 'contact' : 'power' };
  return { t: 'swing', k: r < .4 ? 'power' : r < .78 ? 'contact' : 'take' };
}
export function applyMove(g, p, a) { if (!a || (a.t !== 'pitch' && a.t !== 'swing')) return false; return g.act(p, a); }
export function sanitize(m) { const t = String(m?.t || ''), k = String(m?.k || ''); if (t === 'pitch' && PITCHES[k]) return { t, k }; if (t === 'swing' && SWINGS[k]) return { t, k }; return null; }
export function waitFor(g, a, res) { if (a.t === 'deal') return 1500; if (a.t === 'pitch') return 500; return 1500 + (res?.hit ? 700 : 0) + (res?.side ? 1200 : 0); }
export const GAME = { id: 'baseball', min: 2, max: 4, modes: [2, 4], mode: 2 };
export const VARIANTS = ['classic', 'quick'];
export const create = ({ n, rnd, rules }) => new Game({ n, rnd, rules });
