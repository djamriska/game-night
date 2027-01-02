// Draws one game's preview page from its entry in games.js. The page's own name says which game.
const id = document.body.dataset.game, at = GAMES.findIndex(g => g.id === id), g = GAMES[at], go = n => GAMES[(at + n + GAMES.length) % GAMES.length], link = x => x.id + '.html' + location.search;
const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k); return e; }, a = (c, href, x) => { const e = el('a', c, x); e.href = href; return e; };
document.body.style.setProperty('--c', g.color);
const big = el('dialog'); big.onclick = () => big.close();
const shot = (k, alt, w, h) => { const b = el('button', 'shot'), i = el('img'); i.src = `img/shots/${id}-${k}.jpg`; i.alt = alt; i.width = w; i.height = h; b.append(i); b.setAttribute('aria-label', alt + '. Make it bigger'); b.onclick = () => { const z = el('img'); z.src = i.src; z.alt = alt; big.replaceChildren(z); big.showModal(); }; return b; };
const fig = (k, label, cap, w, h) => el('figure', '', shot(k, cap, w, h), el('figcaption', '', el('b', '', label), cap));
const facts = el('dl'); [['Type', g.kind], ['Time', g.time], ['Teams', g.teams], ['Players', g.people]].forEach(([k, v]) => facts.append(el('dt', '', k), el('dd', '', v)));
const play = a('btn go tvonly', (g.path || '../' + id + '/') + 'index.html' + location.search, 'Play this game');
const steps = el('ol'); g.steps.forEach(([h, p]) => steps.append(el('li', '', el('h3', '', h), el('p', '', p))));
const tips = el('ul'); g.tips.forEach(t => tips.append(el('li', '', t)));
const sec = (h, ...k) => el('section', '', el('h3', '', h), ...k), p = x => el('p', '', x);
const nx = a('btn', link(go(1)), 'Next'); nx.append(el('span', 'tvonly', ': ' + go(1).name));
document.body.append(
  el('nav', '', a('btn', 'index.html' + location.search, 'All games'), el('span'), a('btn', link(go(-1)), 'Previous'), nx),
  el('div', 'top', shot('tv1', g.caps[0], 1280, 720), el('div', '', el('h1', '', g.name), el('p', 'pitch', g.pitch), facts, el('div', 'act', play, el('p', 'host ph', 'Want this one? Tell the host. It starts on the TV.')))),
  el('div', 'pics', fig('tv2', 'On the TV', g.caps[1], 1280, 720), fig('ph1', 'On a phone', g.caps[2], 390, 760), fig('ph2', 'On a phone', g.caps[3], 390, 760)),
  el('div', 'rules', el('div', '', el('h2', '', 'How to play'), steps), el('aside', '', sec('How you win', p(g.win)), sec('Good to know', tips), sec('Pick it if', p(g.pick)), sec('Skip it if', p(g.skip)), ...(g.extra ? [sec('Which version?', p(g.extra))] : []))), big);
play.focus({ preventScroll: true });
// Left and right move between games, so a remote or keyboard works from the couch.
addEventListener('keydown', e => { if (big.open) return; if (e.key === 'ArrowRight') location.href = link(go(1)); else if (e.key === 'ArrowLeft') location.href = link(go(-1)); else if (e.key === 'Escape') location.href = 'index.html' + location.search; });
