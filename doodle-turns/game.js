// Doodle Turns: the rules. Every number worth tuning is in SETTINGS.
import { Base, clock, shuffle, rnd } from './kit/base.js';
export const SETTINGS = { readySeconds: 7, recapSeconds: 8, points: { easy: 1, medium: 2, hard: 3 }, maxStrokes: 500, maxPoints: 9000 };
export const INKS = ['#15191c', '#e0352b', '#f5871f', '#f7c948', '#2f9e44', '#2b72d6', '#8a4fd0', '#8a5a33', '#ffffff'];      // the last one is the eraser
export const PENS = [9, 22, 60];          // line widths on a 1000 x 1000 page: thin, thick, eraser
const LEVELS = ['easy', 'medium', 'hard'];
// Forgiving match for typed guesses: "The Lighthouses!" counts for "lighthouse".
export const plain = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/^(a|an|the) /, '').replace(/ /g, '').replace(/(e?s|e)$/, '');
export function parseWords(text) { const bank = { easy: [], medium: [], hard: [] }; let at = null; text.split(/\r?\n/).forEach(l => { l = l.trim(); if (!l) return; const h = l.match(/^\[(easy|medium|hard)\]$/i); if (h) at = h[1].toLowerCase(); else if (at && !bank[at].includes(l)) bank[at].push(l); }); return bank; }

export class Game extends Base {
  constructor(bank, used = [], onUsed = () => {}) { super([['Smudges', '#d8402f'], ['Scribbles', '#2b72d6'], ['Doodles', '#2a9160'], ['Squiggles', '#8a55d6']]); this.bank = bank; this.used = new Set(used); this.onUsed = onUsed; Object.assign(this.opts, { rounds: 4, seconds: 75 }); this.gallery = []; }
  howto = 'Teams take turns. On your turn, one of you draws on a phone and the picture shows up on the TV while your team shouts out guesses. Get it right and the artist picks another word. Harder words are worth more. No letters, no numbers, no talking from the artist. Then it is the other team\'s turn. Each team gets a new artist every round. You need at least 2 on a team to have someone guessing.';
  begin() { for (const T of this.teams.values()) Object.assign(T, { score: 0, words: 0, best: '', bestPts: 0, ink: [], v: 0, word: null, got: [], says: [], n: 0 }); this.gallery = []; this.round = 0; this.go = -1; this.order = [...this.teams.keys()]; this.next(); }
  // One team draws at a time, and the teams alternate.
  up(T) { return this.order[this.go] === T.t; }
  next() {
    if (this.go < 0 || ++this.go >= this.order.length) { this.go = 0; if (++this.round > this.opts.rounds) return this.end(); }
    this.stage = 'ready'; this.since = clock(); this.until = this.since + SETTINGS.readySeconds;
    for (const T of this.teams.values()) if (this.up(T)) { T.artist = this.rotate(T); Object.assign(T, { ink: [], word: null, got: [], says: [], flash: 0 }); T.v++; T.n++; }
    this.event('horn');
  }
  deal(T) { T.choices = LEVELS.map(l => { let pool = this.bank[l].filter(w => !this.used.has(w)); if (pool.length < this.teams.size) { this.bank[l].forEach(w => this.used.delete(w)); pool = this.bank[l]; } const w = pool[rnd(pool.length)]; this.used.add(w); return { l, w }; }); this.onUsed([...this.used]); T.word = null; T.ink = []; T.v++; T.n++; }
  keep(T, ok) { if (T.word && T.ink.length) { this.gallery.push({ t: T.t, who: this.name(T.artist), w: T.word.w, ok, ink: T.ink }); if (this.gallery.length > 40) this.gallery.splice(this.gallery.findIndex(g => !g.ok) + 1 ? this.gallery.findIndex(g => !g.ok) : 0, 1); } }
  got(T, who) { const pts = SETTINGS.points[T.word.l]; T.score += pts; T.words++; if (pts > T.bestPts) { T.bestPts = pts; T.best = T.word.w; } T.got.push(T.word); T.flash = clock(); T.shown = T.ink; T.said = `${T.word.w}! +${pts}`; T.says = who ? [{ who: this.name(who), x: T.word.w, ok: 1 }] : []; this.keep(T, true); this.event('coin'); this.deal(T); }
  step(now) {
    if (this.stage === 'ready') { if (now >= this.until) { this.stage = 'draw'; this.since = now; this.until = now + this.opts.seconds; for (const T of this.teams.values()) if (this.up(T)) this.deal(T); this.event('start'); } return; }
    if (this.stage === 'draw') {
      for (const T of this.teams.values()) { if (!this.up(T)) continue; const m = this.members(T.t, true); if (m.length && !m.includes(T.artist)) { T.artist = m[0]; this.deal(T); } }      // the artist's phone dropped off
      const left = Math.ceil(this.until - now); if (left !== this.beep && left <= 5 && left > 0) { this.beep = left; this.event('tick'); }
      if (now >= this.until) { for (const T of this.teams.values()) if (this.up(T)) this.keep(T, false); this.stage = 'recap'; this.since = now; this.until = now + SETTINGS.recapSeconds; this.event('rumble'); } return;
    }
    if (now >= this.until) this.next();
  }
  input(pid, p, id, v, n) {
    const T = this.teams.get(p.team); if (this.stage !== 'draw' || !this.up(T)) return;
    if (id === 'guess') { if (pid === T.artist || !T.word || typeof v !== 'string') return; const x = v.trim().slice(0, 30); if (!x) return; if (plain(x) === plain(T.word.w)) return this.got(T, pid); T.says.push({ who: this.name(pid), x }); T.says = T.says.slice(-3); return; }
    if (pid !== T.artist || n !== T.n) return;
    if (id === 'word' && !T.word && T.choices[v]) { T.word = T.choices[v]; T.ink = []; T.v++; T.n++; T.says = []; return; }
    if (!T.word) return;
    if (id === 'got') return this.got(T); if (id === 'skip') { this.event('bad'); return this.deal(T); }
    if (id === 'echo') { T.echo = clock(); return; }
    if (id === 'undo') { T.ink.pop(); T.v++; } if (id === 'clear') { T.ink = []; T.v++; }
    if (id === 'ink' && v && Number.isInteger(v.i) && Array.isArray(v.p) && v.p.length <= 400 && INKS[v.c] && PENS[v.w]) {
      const pts = v.p.map(q => Math.max(0, Math.min(1000, Math.round(+q) || 0))); if (pts.length % 2 || T.ink.reduce((a, s) => a + s.p.length, 0) + pts.length > SETTINGS.maxPoints * 2) return;
      let s = T.ink.find(s => s.i === v.i); if (!s) { if (T.ink.length >= SETTINGS.maxStrokes) return; T.ink.push(s = { i: v.i, c: v.c, w: v.w, p: [] }); } s.p.push(...pts); T.v++;
    }
  }
  phone(pid, p, T) {
    const A = T.artist === pid, L = this.name(T.artist), base = { score: T.score + ' pts', n: T.n }, time = { until: this.until, since: this.since }, last = T.got[T.got.length - 1];
    if (!this.up(T)) { const O = this.teams.get(this.order[this.go]); return { ...base, mid: 1, items: [{ t: 'big', text: 'Watch the TV' }, { t: 'p', text: `${this.name(O.artist)} is drawing for the ${this.teamName(O.t)}. Your team goes ${this.order[(this.go + 1) % this.order.length] === T.t ? 'next' : 'soon'}.` }] }; }
    if (this.stage === 'ready') return { ...base, mid: 1, buzz: ['r' + this.round + this.go, A ? [80, 40, 80] : 60], items: A ? [{ t: 'big', text: "You're drawing" }, { t: 'p', text: 'Hide your phone from your team. No letters, no numbers, no talking.' }] : [{ t: 'big', text: `Watch ${L} draw` }, { t: 'p', text: 'It shows up on the TV. Shout out what you think it is.' }] };
    if (this.stage === 'recap') return { ...base, mid: 1, items: [{ t: 'big', text: "Time's up!" }, { t: 'h', text: `You got ${T.got.length} ${T.got.length === 1 ? 'word' : 'words'} this round` }] };
    if (!A) return { ...base, ...time, buzz: T.got.length ? ['g' + this.round + this.go + T.got.length, 60] : undefined, items: [{ t: 'h', live: 1, text: T.word ? `What is ${L} drawing?` : `${L} is picking a word` }, { t: 'p', text: 'Look at the TV and shout it out. You can also type your guess here.' }, { t: 'guess' }, { t: 'p', live: 1, cls: 'good', text: last ? `Got it: ${last.w}` : ' ' }] };
    if (!T.word) return { ...base, ...time, buzz: ['w' + T.n, 40], items: [...(last ? [{ t: 'p', cls: 'good', text: `They got it: ${last.w}` }] : []), { t: 'h', text: 'Pick a word to draw' }, ...T.choices.map((c, i) => ({ t: 'btn', id: 'word', v: i, text: c.w, sub: `${c.l[0].toUpperCase() + c.l.slice(1)}, ${SETTINGS.points[c.l]} ${SETTINGS.points[c.l] === 1 ? 'point' : 'points'}` }))] };
    return { ...base, ...time, ink: clock() - (T.echo || 0) < 2 ? T.ink : undefined, items: [{ t: 'h', cls: 'word', text: T.word.w }, { t: 'draw', k: this.match + '.' + T.n, inks: INKS, pens: PENS }, { t: 'grid', cols: 2, items: [{ t: 'btn', id: 'skip', text: 'Skip it' }, { t: 'btn', id: 'got', cls: 'go', text: 'They got it!' }] }, { t: 'p', live: 1, cls: 'note', text: T.says.length ? 'Typed: ' + T.says.map(s => s.x).join(', ') : ' ' }] };
  }
  results() { return { head: ['Points', 'Words guessed', 'Best word'], rows: [...this.teams.values()].sort((a, b) => b.score - a.score || b.words - a.words).map(T => ({ t: T.t, cells: [T.score, T.words, T.best || 'none'] })) }; }
}
