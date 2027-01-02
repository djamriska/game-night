// Doodle Turns on the TV: one big sheet of paper per team, drawn live from the artist's phone.
import { Game, parseWords, INKS, PENS, SETTINGS } from './game.js';
import { host, el } from './kit/tv.js';
const mem = v => { try { if (v) localStorage.setItem('doodle-used', JSON.stringify(v)); else return JSON.parse(localStorage.getItem('doodle-used')) || []; } catch (e) { return []; } };
let G, match = -1, cols = [], shown = -1;
export function ink(g, S, strokes) {          // S = size of the square page in pixels
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.scale(S / 1000, S / 1000); g.lineCap = g.lineJoin = 'round';
  for (const s of strokes) { const p = s.p; g.strokeStyle = g.fillStyle = INKS[s.c]; g.lineWidth = PENS[s.w]; g.beginPath(); if (p.length < 4) { g.arc(p[0], p[1], PENS[s.w] / 2, 0, 7); g.fill(); continue; } g.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); g.lineTo(p[p.length - 2], p[p.length - 1]); g.stroke(); }
}
const set = (n, x) => { if (n.textContent !== x) n.textContent = x; };
function build(H) {
  match = G.match; shown = -1; H.className = 'doodle'; H.innerHTML = '<div id="call" class="glass"></div><div class="papers"></div><div class="gal"></div><div class="scores"></div>';
  cols = [...G.teams.values()].map(T => { const d = el('div', 'pp'); d.style.setProperty('--c', G.color(T.t)); d.innerHTML = '<div class="bar1"><b></b><span></span></div><div class="sheet"><canvas></canvas><div class="over1 disp"></div><div class="pop disp"></div></div><p class="who disp"></p><div class="says"></div>'; H.children[1].append(d); return { T, d, cv: d.querySelector('canvas'), v: -1, S: 0 }; });
}
function gallery(H) {
  shown = G.match; const box = H.querySelector('.gal'), list = [...G.gallery].sort((a, b) => b.ok - a.ok).slice(0, 14); box.innerHTML = ''; list.forEach((x, i) => { const f = el('figure'), c = el('canvas'); c.width = c.height = 300; ink(c.getContext('2d'), 300, x.ink); f.style.setProperty('--c', G.color(x.t)); f.style.setProperty('--d', i * 90 + 'ms'); f.style.rotate = (i % 3 - 1) * 1.6 + 'deg'; f.append(c, el('b', '', x.w), el('small', '', x.who + (x.ok ? '' : ' (nobody got it)'))); box.append(f); });
}
function frame({ w, h, now, hud: H }) {
  if (match !== G.match) build(H); const over = G.phase === 'over'; H.classList.toggle('done', over); if (over) { if (shown !== G.match) gallery(H); return; }
  const left = Math.max(0, Math.ceil(G.until - now)), call = H.children[0]; set(call, G.stage === 'ready' ? `Round ${G.round} of ${G.opts.rounds}: ${G.teamName(G.order[G.go])}, get ready` : G.stage === 'recap' ? "Time's up! Pens down" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`); call.classList.toggle('hot', G.stage === 'draw' && left <= 10);
  const n = cols.length, wide = G.order[G.go], P = H.children[1], gt = '1fr'; if (P.style.gridTemplateColumns !== gt) P.style.gridTemplateColumns = gt;
  cols.forEach(c => {
    const { T, d } = c, q = s => d.querySelector(s), up = G.up(T), art = G.name(T.artist); d.hidden = !up; const sc = (H.querySelector('.scores').children[cols.indexOf(c)] || (() => { const e = el('div'); e.append(el('b'), el('span'), el('small')); H.querySelector('.scores').append(e); return e; })()); sc.style.setProperty('--c', G.color(T.t)); sc.classList.toggle('on', up); set(sc.children[0], G.teamName(T.t)); set(sc.children[1], String(T.score)); set(sc.children[2], up ? 'Drawing now' : G.order[(G.go + 1) % G.order.length] === T.t ? 'Up next' : 'Waiting'); set(q('.bar1 b'), G.teamName(T.t)); set(q('.bar1 span'), String(T.score));
    const won = G.stage === 'draw' && !T.word && now - T.flash < 2.2, pic = won ? T.shown : T.ink, ver = T.v + (won ? 'w' : ''); const sh = q('.sheet'), S = Math.floor(Math.min(d.clientWidth, h * .68));
    if (S > 20 && (c.S !== S || c.v !== ver)) { const k = Math.min(2, devicePixelRatio || 1), Z = Math.round(S * k); if (c.S !== S) { c.cv.width = c.cv.height = Z; sh.style.width = sh.style.height = S + 'px'; } c.S = S; c.v = ver; ink(c.cv.getContext('2d'), Z, pic); }
    set(q('.over1'), G.stage === 'ready' && up ? `${art} is drawing` : G.stage === 'draw' && up && !T.word && !won ? `${art} is picking a word` : '');
    const pop = q('.pop'), on = G.stage === 'draw' && now - T.flash < 2.2; pop.hidden = !on; if (on) set(pop, T.said);
    set(q('.who'), !up ? (G.order[(G.go + 1) % G.order.length] === T.t ? 'Up next' : '') : G.stage === 'recap' ? (T.word ? 'It was: ' + T.word.w : 'All done') : G.stage === 'draw' && T.word ? `${art} draws for ${SETTINGS.points[T.word.l]} ${SETTINGS.points[T.word.l] === 1 ? 'point' : 'points'}` : '');
    const says = q('.says'), list = G.stage === 'recap' ? T.got.map(g => ({ x: g.w, ok: 1 })) : [...T.got.slice(-3).map(g => ({ x: g.w, ok: 1 })), ...T.says.filter(s => !s.ok).map(s => ({ x: `${s.who}: ${s.x}` }))], k = JSON.stringify([list, up]); if (says.dataset.k !== k) { says.dataset.k = k; says.innerHTML = ''; if (up) list.forEach(s => says.append(el('span', s.ok ? 'ok' : '', s.x))); }
  });
}
fetch('words.txt', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => {
  const bank = parseWords(t); if (Object.values(bank).some(l => l.length < 8)) throw 0; G = new Game(bank, mem(), mem);
  host({ id: 'doodle-turns', title: 'Doodle Turns', blurb: 'One of you draws on a phone. The rest of you shout at the TV.', game: G, frame, layout: n => [n, 1], options: [{ key: 'rounds', label: 'Rounds', choices: [[3, '3'], [4, '4'], [6, '6']] }, { key: 'seconds', label: 'Time', choices: [[60, '1:00'], [75, '1:15'], [90, '1:30']] }] });
}).catch(() => { document.body.textContent = "Couldn't load words.txt (it needs at least 8 words of each kind). Open this from a website, not as a file."; });
