// Interactive pieces used inside lessons and in the Skills lab.
import { h, md, svg, say, plural, fill, onLeave, codeBlock } from './ui.js';
import { answerBox, orderBox, exhibit } from './quizui.js';
import { generate, nf } from './gen.js';
import { rng, newSeed, shuffle } from './rng.js';
import { S, save, recordAnswer } from './store.js';
import { domOf } from './topics.js';
import { buzz } from './native.js';
import { MORE } from './tools.js';
import { hms } from './facts.js';

const panel = (title, ...kids) => h('section.widget', { 'aria-label': title }, h('h4', null, title), ...kids);
const best = (k, v, better = (a, b) => a > b) => { if (S.drills[k] === undefined || better(v, S.drills[k])) { S.drills[k] = v; save(); return true; } return false; };
const R = Math.round, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), L10 = Math.log10;
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

// --- a panel with controls on top and a drawing or result below ---
// rows: ['range', key, label, min, max, value, step, format], ['seg', key, label, [[value, text]]], ['pick', key, label, [[value, text]]], ['num', key, label, value, min, max, step], ['check', key, label, value, points], ['date', key, label, value]
function tool(title, spec, render, hint) {
  const v = {}, out = h('div.out', { 'aria-live': 'polite' }); const up = () => fill(out, render(v));
  const ctl = spec.map(([t, k, label, a, b, c, d, f]) => {
    if (t === 'range') { v[k] = c; const o = h('b'); const show = () => o.textContent = f ? f(v[k]) : v[k]; show(); return h('label.slide', null, h('span', null, label, ' ', o), h('input', { type: 'range', min: a, max: b, step: d || 1, value: c, oninput: e => { v[k] = +e.target.value; show(); up(); } })); }
    if (t === 'seg') { v[k] = a[0][0]; const g = h('div.seg', { role: 'group', 'aria-label': label }, a.map(([val, text], i) => h('button', { type: 'button', 'aria-pressed': String(!i), onclick: e => { v[k] = val; [...g.children].forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget))); up(); } }, text))); return h('div.field', null, h('p.flabel', null, label), g); }
    if (t === 'pick') { v[k] = a[0][0]; return h('label.numf', null, label, h('select', { onchange: e => { v[k] = a[e.target.selectedIndex][0]; up(); } }, a.map(([val, text]) => h('option', { value: val }, text)))); }
    if (t === 'num') { v[k] = a; return h('label.numf', null, label, h('input', { type: 'number', inputmode: 'decimal', value: a, min: b, max: c, step: d || 'any', oninput: e => { v[k] = +e.target.value; up(); } })); }
    if (t === 'date') { v[k] = a; return h('label.numf', null, label, h('input', { type: 'date', value: a, oninput: e => { v[k] = e.target.value; up(); } })); }
    if (t === 'check') { v[k] = !!a; return h('label.check', null, h('input', { type: 'checkbox', checked: !!a, onchange: e => { v[k] = e.target.checked; up(); } }), h('span', null, label), b !== undefined && h('b.pts', null, b)); }
  });
  const wrap = [], nums = []; ctl.forEach((c, i) => ['num', 'pick', 'date'].includes(spec[i][0]) ? nums.push(c) : wrap.push(c));
  up(); return panel(title, hint && h('p.minor', null, hint), nums.length ? h('div.fields', null, nums) : null, wrap, out);
}
const big = t => h('p.big.res', null, t), verdict = t => md('p', t, { class: 'verdict' }), note = t => md('p', t, { class: 'minor' }), list = a => h('ul', null, a.map(x => md('li', x)));
// A clinical score: checkboxes worth points, then a reading of the total
const sum = (v, rows) => rows.reduce((a, r, i) => a + (typeof v['i' + i] === 'boolean' ? v['i' + i] ? r[1] : 0 : +v['i' + i]), 0);
const score = (title, rows, read, hint) => tool(title, rows.map((r, i) => Array.isArray(r[1]) ? ['seg', 'i' + i, r[0], r[1].map(([t, p]) => [p, t])] : ['check', 'i' + i, r[0], false, (r[1] > 0 ? '+' : '') + r[1]]), v => { const s = sum(v, rows), [head, text] = read(s, v); return [big(`${s} ${s === 1 || s === -1 ? 'point' : 'points'}`), verdict(head), text && note(text)]; }, hint);
// Horizontal scale with zones and a marker
const scale = (zones, lo, hi, val, label) => { const at = x => clamp((x - lo) / (hi - lo) * 100, 0, 100); return h('div.zones', { role: 'img', 'aria-label': label }, zones.map(([to, c, t], i) => h('i', { class: c, style: { width: at(to) - (i ? at(zones[i - 1][0]) : 0) + '%' } }, h('span', null, t))), h('b.pin', { style: { left: at(val) + '%' } })); };

// --- charts ---
function plot({ w = 600, h: H = 300, x, y, xt = [], yt = [], xl = '', yl = '', lines = [], marks = '', label = 'Chart', fx = v => v, fy = v => v }) {
  if (innerWidth < 760) { if (w === 600) H = Math.min(H, 270); w = 400; } // larger text on phones
  const L = yl || yt.length ? 54 : 14, B = 46, X = v => L + (v - x[0]) / (x[1] - x[0]) * (w - L - 14), Y = v => H - B - (v - y[0]) / (y[1] - y[0]) * (H - B - 14);
  const path = p => 'M' + p.map(([a, b]) => X(a).toFixed(1) + ' ' + Y(b).toFixed(1)).join('L');
  return svg(`<svg viewBox="0 0 ${w} ${H}" class="plot" role="img" aria-label="${label}">${yt.map(t => `<path class="gl" d="M${L} ${Y(t)}H${w - 14}"/><text class="tk" x="${L - 8}" y="${Y(t) + 5}" text-anchor="end">${fy(t)}</text>`).join('')}${xt.map(t => `<text class="tk" x="${X(t)}" y="${H - B + 20}" text-anchor="middle">${fx(t)}</text>`).join('')}<path class="ax" d="M${L} 14V${H - B}H${w - 14}"/>${lines.map(l => `<path class="ln ${l.c || 'c1'}" ${l.d ? 'stroke-dasharray="7 6"' : ''} d="${path(l.p)}"/>`).join('')}${typeof marks === 'function' ? marks(X, Y) : marks}${xl ? `<text class="al" x="${(L + w - 14) / 2}" y="${H - 6}" text-anchor="middle">${xl}</text>` : ''}${yl ? `<text class="al" transform="translate(14 ${(H - B) / 2}) rotate(-90)" text-anchor="middle">${yl}</text>` : ''}</svg>`);
}
// --- labelled picture with hotspots and a "find it" game ---
function hotspots(title, art, box, spots, { sequence = false } = {}) {
  const [W0, H] = box; let cur = -1, game = null;
  const info = h('div.spot-info', { 'aria-live': 'polite' }, h('p', null, sequence ? 'Press Next to follow the path, or tap a number.' : 'Tap a number to see what it is.'));
  const dots = spots.map((s, i) => h('button.dot', { type: 'button', 'aria-label': `Point ${i + 1}`, style: { left: s[0] / W0 * 100 + '%', top: s[1] / H * 100 + '%' }, onclick: () => hit(i) }, i + 1));
  const pic = h('div.spot-pic', { style: { 'aspect-ratio': `${W0}/${H}`, '--w': Math.max(W0, 230) + 'px' } }, svg(`<svg viewBox="0 0 ${W0} ${H}" role="img" aria-label="${title}">${art}</svg>`), dots);
  const show = i => { cur = i; dots.forEach((d, k) => d.classList.toggle('on', k === i)); fill(info, h('h5', null, `${i + 1}. ${spots[i][2]}`), md('p', spots[i][3])); };
  const ask = () => { if (!game.left.length) { fill(info, h('h5', null, `${game.right} of ${spots.length} on the first try`), h('p', null, game.right === spots.length ? 'All of them. Nice work.' : 'Go through the labels once more and try again.')); game = null; gb.textContent = 'Quiz me'; return; } game.t = game.left.pop(); game.miss = false; dots.forEach(d => d.classList.remove('on', 'wrong')); fill(info, h('h5', null, `Find: ${spots[game.t][2]}`), h('p', null, `${plural(game.left.length + 1, 'left', 'left')}. Tap the right number.`)); };
  const hit = i => { if (!game) return show(i); if (i === game.t) { if (!game.miss) game.right++; dots[i].classList.add('on'); say('Correct'); setTimeout(() => game && ask(), 420); } else { game.miss = true; dots[i].classList.add('wrong'); say('Not that one'); } };
  const gb = h('button.btn.quiet', { type: 'button', onclick: () => { if (game) { game = null; gb.textContent = 'Quiz me'; dots.forEach(d => d.classList.remove('on', 'wrong')); fill(info, h('p', null, 'Tap a number to see what it is.')); } else { game = { left: shuffle(spots.map((_, i) => i)), right: 0 }; gb.textContent = 'Stop quiz'; ask(); } } }, 'Quiz me');
  return panel(title, h('div.spot', { class: W0 > 440 ? 'wide' : '' }, pic, h('div', null, info, h('div.row', null, sequence && h('button.btn', { type: 'button', onclick: () => { if (!game) show((cur + 1) % spots.length); } }, 'Next'), gb))));
}
// A row of choices, each with an explanation
function picker(title, items, hint) {
  const info = h('div.spot-info', { 'aria-live': 'polite' }, h('p', null, hint || 'Tap one to see more.'));
  const bs = items.map(([label, head, text, attrs], i) => h('button.pickb', { type: 'button', 'aria-pressed': 'false', ...attrs, onclick: () => { bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); fill(info, h('h5', null, head), md('p', text)); } }, label));
  return panel(title, h('div.picks', null, bs), info);
}

const T = (x, y, t, c = 'sl', a = 'middle') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;


const code = (t, c = '') => codeBlock(t, null, c);
const mini = (head, rows, attrs) => h('div.tablewrap', { tabindex: 0, role: 'region', 'aria-label': 'Table' }, h('table.mini', null, head && h('thead', null, h('tr', null, head.map(x => h('th', { scope: 'col' }, x)))), h('tbody', null, rows.map(r => h('tr', attrs?.(r) || null, r.map(x => h('td', null, x)))))));
const field = (label, value, on, ph = '') => h('label.wide', null, label, h('input.mono', { type: 'text', value, placeholder: ph, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', oninput: e => on(e.target.value) }));

// --- a run of short situations, each with the same set of answers ---
// rounds: [text, answer, why, exhibit]
function decide(title, opts, rounds, hint) {
  let q = shuffle(rounds), i = 0, right = 0; const body = h('div');
  const draw = () => {
    if (i >= q.length) { fill(body, big(`${right} of ${q.length} right`), verdict(right === q.length ? 'All of them. Nice work.' : 'Run it again. The order changes each time.'), h('div.row', null, h('button.btn', { type: 'button', onclick: () => { q = shuffle(rounds); i = right = 0; draw(); } }, 'Run it again'))); return; }
    const [t, a, w, ex] = q[i], fb = h('div.fb', { 'aria-live': 'polite' }), nx = h('button.btn', { type: 'button', hidden: true, onclick: () => { i++; draw(); } }, i === q.length - 1 ? 'See result' : 'Next');
    const bs = opts.map(o => h('button.pickb', { type: 'button', onclick: e => { const ok = o === a; if (ok) right++; bs.forEach((b, k) => { b.disabled = true; if (opts[k] === a) b.classList.add('good'); }); if (!ok) e.currentTarget.classList.add('bad'); buzz(ok ? 'good' : 'bad'); fb.className = 'fb ' + (ok ? 'good' : 'bad'); fill(fb, h('strong', null, ok ? 'Correct. ' : `Not quite. It is ${a}. `), md('span', w)); nx.hidden = false; nx.focus({ preventScroll: true }); } }, o));
    fill(body, h('p.minor', null, `${i + 1} of ${q.length}`), md('p', t, { class: 'stem' }), ex && code(ex), h('div.picks', null, bs), fb, h('div.row', null, nx));
  };
  draw(); return panel(title, hint && h('p.minor', null, hint), body);
}
// --- tap the lines that do not belong ---
// rows: [text, bad, why]
function lineHunt(title, sets, hint) {
  let k = 0; const body = h('div');
  const draw = () => {
    const [name, rows, end] = sets[k % sets.length], n = rows.filter(r => r[1]).length; let hit = 0, wrong = 0; const msg = h('div.fb', { 'aria-live': 'polite' }, `Find ${plural(n, 'problem')}.`), nx = h('button.btn', { type: 'button', hidden: true, onclick: () => { k++; draw(); } }, 'Next one');
    const done = () => { fill(msg, h('strong', null, wrong ? `Found, with ${plural(wrong, 'wrong tap')}. ` : 'All found, no wrong taps. '), md('span', end || '')); msg.className = 'fb good'; nx.hidden = sets.length < 2; };
    const ls = rows.map(([t, bad, w]) => { const why = h('span.lwhy', { hidden: true }); const b = h('button.lline', { type: 'button', onclick: () => { if (b.dataset.s) return; b.dataset.s = 1; why.hidden = false; why.innerHTML = ''; why.append(md('span', w || 'This one is normal.')); b.classList.add(bad ? 'hit' : 'miss'); if (bad) { hit++; buzz('good'); if (hit === n) done(); else say(`Found ${hit} of ${n}`); } else { wrong++; buzz('bad'); say('That one is normal'); } } }, h('code', null, t), why); return b; });
    fill(body, name && h('p.stem', null, name), h('div.lines', null, ls), msg, h('div.row', null, nx, h('button.btn.quiet.small', { type: 'button', onclick: () => { ls.forEach((b, i) => { if (rows[i][1] && !b.dataset.s) b.click(); }); } }, 'Show me')));
  };
  draw(); return panel(title, hint && h('p.minor', null, hint), body);
}
// --- tap a piece of a line to see what it means ---
// samples: [name, [[token, meaning, warn?], ...], ending]
function anatomy(title, samples, hint) {
  let k = 0; const body = h('div'), tabs = samples.length > 1 && h('div.picks', null, samples.map(([n], i) => h('button.pickb', { type: 'button', 'aria-pressed': String(!i), onclick: e => { k = i; [...tabs.children].forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget))); draw(); } }, n)));
  const draw = () => { const [, toks, end] = samples[k], info = h('div.spot-info', { 'aria-live': 'polite' }, h('p', null, 'Tap a piece to see what it does.')); const seen = new Set(), tb = [];
    const line = h('div.toks', null, toks.map(([t0, m, w], i) => { const t = t0.trimStart(), sp = t0.slice(0, t0.length - t.length); return m ? [sp, tb[i] = h('button.tok', { type: 'button', class: w ? 'w' : '', onclick: () => { tb.forEach(b => b?.classList.remove('on')); tb[i].classList.add('on', 'seen'); seen.add(i); fill(info, h('h5', null, h('code', null, t.trim())), md('p', m), end && seen.size === tb.filter(Boolean).length && md('p', end, { class: 'verdict' })); } }, t)] : h('span', null, t0); }));
    fill(body, line, info); };
  draw(); return panel(title, hint && h('p.minor', null, hint), tabs, body);
}

// --- drawings ---
const box = (x, y, w, hh, c = 'bx') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="8"/>`;
const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d, r) => `${(x2 - r * Math.cos(a + d)).toFixed(1)} ${(y2 - r * Math.sin(a + d)).toFixed(1)}`; return `<path class="ar" d="M${x1} ${y1}L${x2} ${y2}"/><path class="ah" d="M${x2} ${y2}L${p(.42, 13)}L${p(-.42, 13)}Z"/>`; };

function nameless(key, topic, stem, make, title) {
  let run = 0; const body = h('div'), sc = h('p.minor'), upd = () => sc.textContent = `Streak ${run}, best ${S.drills[key] || 0}.`;
  const next = () => { const r = rng(newSeed()), q = { type: 'mc', topic, dom: domOf(topic), gen: key, mono: true, ...make(r) }; ask(q, [q.ex ? code(q.ex) : null], q.why, body, ok => { run = ok ? run + 1 : 0; best(key, run); upd(); }, next, q.stem || stem); };
  next(); upd(); return title ? panel(title, sc, body) : h('section.widget.streamx', null, sc, body);
}
function ask(q, pic, why, body, done, next, stem) {
  const go = h('button.btn', { type: 'button', disabled: true }, 'Check'), a = answerBox(q, ok => go.disabled = !ok), fb = h('div.fb', { 'aria-live': 'polite' }); let d = false;
  go.onclick = () => { if (d) return next(); d = true; const ok = a.ok(); a.reveal(); recordAnswer(q, ok); buzz(ok ? 'good' : 'bad'); fb.className = 'fb ' + (ok ? 'good' : 'bad'); fill(fb, h('strong', null, ok ? 'Correct. ' : 'Not quite. '), why); go.textContent = 'Next'; done(ok); };
  fill(body, h('p.stem', null, stem), pic, a.el, fb, h('div.row', null, go));
}
function stream(names, title, { full = false } = {}) {
  let run = 0, n = 0, right = 0; const key = names.join('+'), body = h('div'), score = h('p.minor');
  const next = focus => {
    const q = generate(names[Math.floor(Math.random() * names.length)]); const go = h('button.btn', { type: 'button', disabled: true, onclick: () => grade() }, 'Check');
    const a = answerBox(q, ok => go.disabled = !ok), fb = h('div.fb', { 'aria-live': 'polite' }); let done = false;
    const grade = () => { if (done) return next(true); done = true; const ok = a.ok(); a.reveal(); n++; if (ok) { run++; right++; } else run = 0; best(key, run); recordAnswer(q, ok); buzz(ok ? 'good' : 'bad'); fb.className = 'fb ' + (ok ? 'good' : 'bad'); fill(fb, h('strong', null, ok ? 'Correct. ' : 'Not quite. '), q.why); go.textContent = 'Next one'; go.disabled = false; upd(); };
    fill(body, h('p.stem', null, q.stem), exhibit(q), a.el, fb, h('div.row', null, go)); if (focus) body.querySelector('button')?.focus({ preventScroll: true });
  };
  const upd = () => score.textContent = n ? `${right} of ${n} correct. Streak ${run}, best ${S.drills[key] || 0}.` : `Best streak: ${S.drills[key] || 0}`;
  next(false); upd(); return full ? h('section.widget.streamx', null, score, body) : panel(title, score, body);
}
function reader(key, make, { label, unit = '', mode = 'decimal' }) {
  let cur, run = 0, done = false; const pic = h('div'), inp = h('input', { type: 'text', inputmode: mode, 'aria-label': label, placeholder: label, autocomplete: 'off' }), msg = h('div.fb', { 'aria-live': 'polite' }), sc = h('p.minor'), go = h('button.btn', { type: 'button', onclick: () => check() }, 'Check');
  const upd = () => sc.textContent = `Streak ${run}, best ${S.drills[key] || 0}.`;
  const fresh = () => { cur = make(rng(newSeed())); done = false; inp.value = ''; inp.disabled = false; msg.className = 'fb'; fill(msg); go.textContent = 'Check'; fill(pic, h('p.stem', null, cur.stem), cur.pic()); };
  const check = () => { if (done) { fresh(); if (!('ontouchstart' in window)) inp.focus(); return; } const v = inp.value.trim().replace(',', '.'); if (!v) { msg.className = 'fb mid'; fill(msg, 'Enter your reading first.'); return; } done = true; const ok = cur.ok(v); run = ok ? run + 1 : 0; best(key, run); buzz(ok ? 'good' : 'bad'); msg.className = 'fb ' + (ok ? 'good' : 'bad'); fill(msg, h('strong', null, ok ? 'Correct. ' : 'Not quite. '), cur.why); inp.disabled = true; go.textContent = 'Next one'; upd(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } }); fresh(); upd();
  return h('section.widget.streamx', null, sc, pic, h('div.fields', null, h('label', null, label + (unit ? ` (${unit})` : ''), inp)), msg, h('div.row', null, go));
}
const near = (v, t, tol) => Math.abs(parseFloat(v) - t) <= tol + 1e-9;
function matchDrill(sets) {
  let first = null, left = 0, t0 = 0, miss = 0, setName = Object.keys(sets)[0]; const grid = h('div.match'), msg = h('p.verdict', { 'aria-live': 'polite' });
  const deal = () => { const six = shuffle(sets[setName]).slice(0, 6), tiles = shuffle(six.flatMap(([a, b], i) => [[a, i, 0], [b, i, 1]])); left = 6; miss = 0; first = null; t0 = 0; msg.textContent = 'Match each item with its partner.';
    fill(grid, ...tiles.map(([t, i]) => { const b = h('button.tile', { type: 'button', 'aria-pressed': 'false', onclick: () => { t0 ||= Date.now(); if (first === b) { b.setAttribute('aria-pressed', 'false'); first = null; return; } if (!first) { first = b; b.setAttribute('aria-pressed', 'true'); return; } const f = first; first = null; f.setAttribute('aria-pressed', 'false'); if (f._i === i) { f.classList.add('gone'); b.classList.add('gone'); f.disabled = b.disabled = true; say('Match'); if (!--left) { const s = Math.round((Date.now() - t0) / 1000) + miss * 3; const nb = best('match:' + setName, s, (x, y) => x < y); msg.textContent = `Finished in ${s} seconds${miss ? `, including ${miss * 3} for ${plural(miss, 'miss', 'misses')}` : ''}. ${nb ? 'New best.' : `Best: ${S.drills['match:' + setName]}.`}`; } } else { miss++; [f, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 400); }); say('No match'); } } }, t); b._i = i; return b; })); };
  const sel = h('select', { 'aria-label': 'Set', onchange: e => { setName = e.target.value; deal(); } }, Object.keys(sets).map(k => h('option', { value: k }, k))); deal();
  return panel('Matching game', h('div.row', null, sel, h('button.btn.quiet', { type: 'button', onclick: deal }, 'Deal again')), grid, msg);
}
export function calculator() {
  let s = '', done = false; const o = h('output.calcout', { 'aria-live': 'polite' }, '0');
  const ev = x => { const t = x.replace(/\u00d7/g, '*').replace(/\u00f7/g, '/'); if (!/^[\d.+\-*/() eE]*$/.test(t) || !t) return NaN; const tk = t.match(/\d*\.?\d+(?:[eE][+-]?\d+)?|[+\-*/()]/g) || []; let i = 0; const e = () => { let a = m(); while ('+-'.includes(tk[i]) && tk[i]) { const q = tk[i++], b = m(); a = q === '+' ? a + b : a - b; } return a; }, m = () => { let a = u(); while ('*/'.includes(tk[i]) && tk[i]) { const q = tk[i++], b = u(); a = q === '*' ? a * b : a / b; } return a; }, u = () => { if (tk[i] === '-') { i++; return -u(); } if (tk[i] === '(') { i++; const a = e(); i++; return a; } return parseFloat(tk[i++]); }; return e(); };
  const show = v => isFinite(v) ? String(+v.toPrecision(10)) : 'Error';
  const press = k => { if (k === 'C') s = ''; else if (k === 'Del') s = s.slice(0, -1); else if (k === '=') { s = show(ev(s)); done = true; o.textContent = s; if (s === 'Error') s = ''; return; } else if (['log', 'ln', '\u221a', '10\u02e3'].includes(k)) { const v = ev(s); s = show({ log: L10, ln: Math.log, '\u221a': Math.sqrt, '10\u02e3': x => 10 ** x }[k](v)); done = true; o.textContent = s; if (s === 'Error') s = ''; return; } else { if (done && /[\d.(]/.test(k)) s = ''; s += k; } done = false; o.textContent = s || '0'; };
  return h('div.calc', { role: 'group', 'aria-label': 'Calculator' }, o, h('div.calckeys', null, ['C', 'Del', '(', ')', '7', '8', '9', '\u00f7', '4', '5', '6', '\u00d7', '1', '2', '3', '-', '0', '.', '=', '+', 'log', 'ln', '\u221a', '10\u02e3'].map(k => h('button', { type: 'button', class: k === '=' ? 'eq' : /[\d.]/.test(k) && k !== '10\u02e3' ? 'n' : '', onclick: () => press(k) }, k))));
}

export { plot, hotspots, panel, tool, score, decide, picker, lineHunt, anatomy, box, arrow, T, mini, field, big, verdict, note, list, scale, code, nameless, reader, near, R, clamp, range, best };
const W = { ...MORE };
export const widget = n => W[n] ? W[n]() : h('p', null, '');
export const widgetNames = Object.keys(W);
export { matchDrill, stream };
