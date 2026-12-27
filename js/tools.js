// Tools made for the MLT exam: benchwork simulators, calculators and quick decisions.
import { h, md, svg, fill, plural, onLeave } from './ui.js';
import { panel, tool, score, decide, picker, lineHunt, anatomy, hotspots, box, arrow, T, mini, field, big, verdict, note, list, scale, code, R, clamp, range, best, plot } from './widgets.js';
import { rng, newSeed, shuffle } from './rng.js';
import { buzz } from './native.js';
import { S } from './store.js';
import { TUBES, RANGES, CELLS, INCL, ORGS, CRYST, CASTS, PANELCELLS, AB_FREQ } from './facts.js';

const nf = (v, d = 1) => { const x = +(+v).toFixed(d); return Math.abs(x) >= 10000 ? x.toLocaleString('en-US') : String(x); };
const pct = v => nf(v, 1) + '%';

// ---------- drawings of cells ----------
// A red cell: r radius, p pale centre (0 to 1), extras is raw SVG inside the cell
const RC = (cx, cy, r, p = .45, cls = 'rbc', extra = '') =>
  `<g class="${cls}"><circle class="cyt" cx="${cx}" cy="${cy}" r="${r}"/>${p > 0 ? `<circle class="pale" cx="${cx}" cy="${cy}" r="${(r * p).toFixed(1)}"/>` : ''}${extra}</g>`;
const spiky = (cx, cy, r, n, len, even = true, seed = 1) => { const q = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI + (even ? 0 : q() * .4), L = r + (even ? len : len * (.4 + q())); d += `M${(cx + r * Math.cos(a) * .96).toFixed(1)} ${(cy + r * Math.sin(a) * .96).toFixed(1)}L${(cx + L * Math.cos(a)).toFixed(1)} ${(cy + L * Math.sin(a)).toFixed(1)}`; } return `<path class="spike" d="${d}"/>`; };
// A cell with n rounded points; len(i) says how far point i reaches, k how sharp the points are
const burr = (x, y, r, n, len, k = 2.4) => { const N = 120, pt = Array.from({ length: N }, (_, j) => { const t = j / N * n, i = Math.floor(t) % n, w = Math.cos((t % 1 - .5) * Math.PI) ** (k * 2), q = r * (1 + (len(i) - 1) * w), a = j / N * 2 * Math.PI; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }); return `<path class="cyt" d="M${pt.join('L')}Z"/>`; };
const CELLART = {
  Normal: (x, y, r) => RC(x, y, r, .42),
  Spherocyte: (x, y, r) => `<g class="rbc"><circle class="cyt dense" cx="${x}" cy="${y}" r="${r * .76}"/></g>`,
  'Target cell': (x, y, r) => RC(x, y, r * 1.05, .62) + `<circle class="cyt" cx="${x}" cy="${y}" r="${(r * .3).toFixed(1)}"/>`,
  'Sickle cell': (x, y, r) => `<g class="rbc" transform="rotate(-38 ${x} ${y})"><path class="cyt" d="M${x - r * 1.35} ${y + r * .42}C${x - r * .7} ${y - r * .72} ${x + r * .7} ${y - r * .72} ${x + r * 1.35} ${y + r * .42}C${x + r * .62} ${y + r * .1} ${x - r * .62} ${y + r * .1} ${x - r * 1.35} ${y + r * .42}Z"/></g>`,
  Schistocyte: (x, y, r) => `<g class="rbc"><path class="cyt" d="M${x - r * 1.05} ${y - r * .75}Q${x - r * .55} ${y - r * .2} ${x - r * .05} ${y - r * .72}Q${x + r * .3} ${y + r * .15} ${x - r * .5} ${y + r * .3}Q${x - r * 1.25} ${y + r * .1} ${x - r * 1.05} ${y - r * .75}Z"/><path class="cyt" d="M${x + r * .35} ${y - r * .55}L${x + r * 1.15} ${y - r * .2}Q${x + r * .95} ${y + r * .35} ${x + r * .45} ${y + r * .15}Z"/><path class="cyt" d="M${x - r * .3} ${y + r * .72}Q${x + r * .4} ${y + r * .35} ${x + r * .9} ${y + r * .82}Q${x + r * .2} ${y + r * 1.2} ${x - r * .3} ${y + r * .72}Z"/></g>`,
  'Teardrop cell': (x, y, r) => `<g class="rbc" transform="rotate(-28 ${x} ${y})"><path class="cyt" d="M${x + r * 1.5} ${y}C${x + r * .7} ${y - r * .12} ${x + r * .5} ${y - r * .82} ${x - r * .35} ${y - r * .82}A${r * .82} ${r * .82} 0 0 0 ${x - r * .35} ${y + r * .82}C${x + r * .5} ${y + r * .82} ${x + r * .7} ${y + r * .12} ${x + r * 1.5} ${y}Z"/><circle class="pale" cx="${x - r * .35}" cy="${y}" r="${(r * .32).toFixed(1)}"/></g>`,
  Elliptocyte: (x, y, r) => `<g class="rbc" transform="rotate(-20 ${x} ${y})"><ellipse class="cyt" cx="${x}" cy="${y}" rx="${r * 1.3}" ry="${r * .56}"/><ellipse class="pale" cx="${x}" cy="${y}" rx="${r * .62}" ry="${r * .17}"/></g>`,
  Echinocyte: (x, y, r) => `<g class="rbc">${burr(x, y, r * .86, 16, () => 1.16)}<circle class="pale" cx="${x}" cy="${y}" r="${(r * .26).toFixed(1)}"/></g>`,
  Acanthocyte: (x, y, r) => { const q = rng(11), L = Array.from({ length: 7 }, () => 1.12 + q() * .5); return `<g class="rbc">${burr(x, y, r * .74, 7, i => L[i], 5)}</g>`; },
  Stomatocyte: (x, y, r) => `<g class="rbc"><circle class="cyt" cx="${x}" cy="${y}" r="${r}"/><rect class="pale" x="${x - r * .55}" y="${y - r * .13}" width="${r * 1.1}" height="${r * .26}" rx="${r * .13}"/></g>`,
  'Bite cell': (x, y, r) => `<g class="rbc"><path class="cyt" d="M${(x + r * .28).toFixed(1)} ${(y - r * .96).toFixed(1)}A${r} ${r} 0 1 0 ${(x + r * .96).toFixed(1)} ${(y - r * .28).toFixed(1)}A${r * .5} ${r * .5} 0 0 1 ${(x + r * .28).toFixed(1)} ${(y - r * .96).toFixed(1)}Z"/></g>`,
  'Macro-ovalocyte': (x, y, r) => `<g class="rbc" transform="rotate(-24 ${x} ${y})"><ellipse class="cyt" cx="${x}" cy="${y}" rx="${r * 1.36}" ry="${r * 1.06}"/></g>`,
  Rouleaux: (x, y, r) => `<g class="rbc" transform="rotate(-16 ${x} ${y})">${Array.from({ length: 6 }, (_, i) => `<ellipse class="cyt edge" cx="${(x - r * 1.05 + i * r * .42).toFixed(1)}" cy="${y}" rx="${r * .34}" ry="${r * .8}"/>`).join('')}</g>`,
};
const INCART = {
  'Howell-Jolly body': (x, y, r) => RC(x, y, r, .4, 'rbc', `<circle class="incl dark" cx="${x + r * .42}" cy="${y - r * .3}" r="${r * .22}"/>`),
  'Basophilic stippling': (x, y, r) => RC(x, y, r, .3, 'rbc', Array.from({ length: 22 }, (_, i) => { const q = rng(i + 3), a = q() * 6.3, d = q() * r * .8; return `<circle class="incl dark" cx="${(x + d * Math.cos(a)).toFixed(1)}" cy="${(y + d * Math.sin(a)).toFixed(1)}" r="${(r * .07).toFixed(1)}"/>`; }).join('')),
  'Pappenheimer bodies': (x, y, r) => RC(x, y, r, .4, 'rbc', [0, 1, 2, 3].map(i => `<circle class="incl blue" cx="${(x - r * .35 + i * r * .2).toFixed(1)}" cy="${(y + r * .35 - i * r * .1).toFixed(1)}" r="${(r * .1).toFixed(1)}"/>`).join('')),
  'Cabot ring': (x, y, r) => RC(x, y, r, .4, 'rbc', `<ellipse class="ring" cx="${x}" cy="${y}" rx="${r * .55}" ry="${r * .4}" transform="rotate(-20 ${x} ${y})"/>`),
  'Heinz body': (x, y, r) => RC(x, y, r, .35, 'rbc', [[.55, -.3], [.4, .5]].map(([a, b]) => `<circle class="incl pur" cx="${(x + r * a).toFixed(1)}" cy="${(y + r * b).toFixed(1)}" r="${(r * .2).toFixed(1)}"/>`).join('')),
  'Malaria parasite': (x, y, r) => RC(x, y, r, .3, 'rbc', `<path class="ring pur" d="M${x - r * .1} ${y - r * .45}a${r * .35} ${r * .35} 0 1 0 ${r * .34} ${r * .1}"/><circle class="incl pur" cx="${x + r * .2}" cy="${y - r * .2}" r="${r * .13}"/>`),
};
const sheet = (items, art, box2 = 92) => items.map(([n]) => `<svg viewBox="0 0 ${box2} ${box2}" class="cellpic" role="img" aria-label="${n}">${art[n](box2 / 2, box2 / 2, box2 * .33)}</svg>`);
const gallery = (title, items, art, hint) => picker(title, items.map(([n, look, means]) => [[svg(sheet([[n]], art)[0]), h('span', null, n)], n, `**${look}.** ${means}.`.replace(/\.\.$/, '.'), { class: 'cellb' }]), hint);
function spotQuiz(key, title, items, art, stem) {
  let q = [], i = 0, run = 0; const body = h('div'), sc = h('p.minor');
  const next = () => {
    if (!q.length) q = shuffle(items.map((_, k) => k));
    const t = items[q.pop()], o = shuffle([t, ...shuffle(items.filter(x => x !== t)).slice(0, 3)]);
    sc.textContent = `Streak ${run}, best ${S.drills[key] || 0}.`;
    const pic = h('div.cellbig'); pic.innerHTML = `<svg viewBox="0 0 140 140" class="cellpic" role="img" aria-label="A cell to name">${art[t[0]](70, 70, 46)}</svg>`;
    const fb = h('div.fb', { 'aria-live': 'polite' }), nx = h('button.btn', { type: 'button', hidden: true, onclick: next }, 'Next one');
    const bs = o.map(x => h('button.pickb', { type: 'button', onclick: () => { const ok = x === t; run = ok ? run + 1 : 0; best(key, run); buzz(ok ? 'good' : 'bad'); bs.forEach((b, k) => { b.disabled = true; if (o[k] === t) b.classList.add('good'); else if (o[k] === x) b.classList.add('bad'); }); fb.className = 'fb ' + (ok ? 'good' : 'bad'); fill(fb, h('strong', null, ok ? 'Yes. ' : `No, that is a ${t[0].toLowerCase()}. `), md('span', `**${t[1]}.** ${t[2]}`)); nx.hidden = false; sc.textContent = `Streak ${run}, best ${S.drills[key] || 0}.`; } }, x[0]));
    fill(body, h('p.stem', null, stem), pic, h('div.picks', null, bs), fb, h('div.row', null, nx));
  };
  next(); return panel(title, sc, body);
}

// ---------- unit 1: running the lab ----------
const TUBE = (c, n, low) => `<svg viewBox="0 0 44 118" class="vtube" aria-hidden="true"><path class="glass" d="M8 18h28v78a14 14 0 0 1 -28 0z"/><path class="${low ? 'broth' : 'blood'}" d="M10 46h24v50a12 12 0 0 1 -24 0z"/><rect x="6" y="3" width="32" height="19" rx="3.5" fill="${c}"/><path class="capr" d="M13 7v11M22 7v11M31 7v11"/><rect class="vlab" x="11" y="60" width="22" height="26"/>${n}</svg>`;
const DRAW = [['Blood culture', '#f2d14b', 'Broth with SPS', 'Cultures come first, so that nothing from another tube gets into the bottle.'], ['Light blue', '#79bfe6', 'Sodium citrate', 'It must be free of clot activator, EDTA and heparin, because all of them change clotting tests.'], ['Red', '#c9302c', 'Clot activator', 'Serum tubes come after citrate.'], ['Gold', '#e6b422', 'Clot activator and gel', 'Red and gold are both serum tubes. Plain red goes first.'], ['Green', '#2e8b57', 'Heparin', 'Before EDTA, because potassium EDTA would ruin a chemistry result.'], ['Lavender', '#9b84cf', 'Potassium EDTA', 'Late, because it adds potassium and takes away calcium.'], ['Gray', '#8b949e', 'Sodium fluoride and potassium oxalate', 'Last. It adds sodium and potassium and stops enzymes.']];
function draworder() {
  let at = 0, miss = 0; const row = h('div.vrow'), msg = h('div.fb', { 'aria-live': 'polite' }), again = h('button.btn.quiet', { type: 'button', onclick: () => deal() }, 'Mix them again');
  const deal = () => { at = 0; miss = 0; msg.className = 'fb'; fill(msg, 'Tap the tube that you fill first.');
    fill(row, shuffle(DRAW.map((_, i) => i)).map(i => { const [n, c, add, why] = DRAW[i], tag = h('b.vnum'); const b = h('button.vbtn', { type: 'button', 'aria-label': `${n}, ${add}`, onclick: () => {
      if (b.classList.contains('done')) return; if (i === at) { at++; tag.textContent = String(at); b.classList.add('done'); buzz('good'); msg.className = 'fb good'; fill(msg, h('strong', null, `${at}. ${n}. `), why); if (at === DRAW.length) { best('draworder', miss, (x, y) => x < y); fill(msg, h('strong', null, miss ? `In order, with ${plural(miss, 'wrong tap')}. ` : 'All seven in order, with no wrong tap. '), 'Mix each tube gently as you take it off, and label it before you leave the patient.'); } }
      else { miss++; buzz('bad'); msg.className = 'fb bad'; fill(msg, h('strong', null, 'Not yet. '), `${DRAW[at][0]} comes before ${n.toLowerCase()}. ${DRAW[at][3]}`); } } }, svg(TUBE(c, '', !i)), h('span', null, n), tag); return b; })); };
  deal(); return panel('Draw them in order', h('p.minor', null, 'Seven tubes for one patient. Tap them in the order of draw.'), row, msg, h('div.row', null, again));
}
const tubepick = () => decide('Which tube?', ['Light blue', 'Lavender (EDTA)', 'Green (heparin)', 'Gray (fluoride)', 'Red or gold'], [
  ['A CBC with a differential.', 'Lavender (EDTA)', 'EDTA keeps the cells in shape.'],
  ['A PT and an INR before surgery.', 'Light blue', 'Citrate, filled to the line, 9 parts to 1.'],
  ['A glucose that will travel for three hours.', 'Gray (fluoride)', 'Fluoride stops the cells from eating the glucose.'],
  ['A blood alcohol level for a court case.', 'Gray (fluoride)', 'And clean the skin without alcohol.'],
  ['An ammonia level, on ice.', 'Green (heparin)', 'Heparin plasma, on ice, tested within minutes.'],
  ['A hepatitis B serology panel.', 'Red or gold', 'Serum for most serology.'],
  ['An HbA1c.', 'Lavender (EDTA)', 'Whole blood in EDTA.'],
  ['An ESR.', 'Lavender (EDTA)', 'EDTA, filled and well mixed.'],
  ['A STAT potassium from the emergency room.', 'Green (heparin)', 'Plasma needs no clotting time. Serum potassium also runs a little higher.'],
  ['A type and screen.', 'Lavender (EDTA)', 'EDTA, or the pink tube, which is EDTA with a blood bank label.'],
], 'The additive decides. Read what the test needs.');
function levey() {
  const v = { mean: 100, sd: 4, pat: 'ok' }, out = h('div.out', { 'aria-live': 'polite' });
  const PAT = { ok: ['In control', 'Everything is within 2 SD, scattered on both sides.'], shift: ['A shift', 'Six or more in a row on one side. Think of a new reagent lot or a new calibration.'], trend: ['A trend', 'A steady drift. Think of an aging lamp, or a reagent going bad.'], out1: ['One out, 1-3s', 'One value past 3 SD. Random error: a bubble, a clot, bad pipetting.'], wide: ['Loss of precision', 'The scatter grows. Look at the pipettes, the mixing and the temperature.'] };
  const up = () => {
    const r = rng(42), n = 22, p = []; for (let i = 0; i < n; i++) {
      let z = (r() + r() + r() + r() - 2) * 1.1;
      if (v.pat === 'shift' && i >= 14) z += 2.1; if (v.pat === 'trend') z += Math.max(0, i - 8) * .32;
      if (v.pat === 'out1' && i === 17) z = 3.4; if (v.pat === 'wide' && i >= 11) z *= 2.6;
      p.push([i + 1, clamp(v.mean + z * v.sd, v.mean - 4.4 * v.sd, v.mean + 4.4 * v.sd)]);
    }
    const yt = [-3, -2, -1, 0, 1, 2, 3].map(k => v.mean + k * v.sd), bad = p.filter(x => Math.abs(x[1] - v.mean) > 3 * v.sd);
    fill(out, plot({ h: 260, x: [0, 23], y: [v.mean - 3.6 * v.sd, v.mean + 3.6 * v.sd], xt: [1, 5, 10, 15, 20], yt, xl: 'Run', yl: 'Control value', lines: [{ p }, ...[-2, 2].map(k => ({ p: [[0, v.mean + k * v.sd], [23, v.mean + k * v.sd]], c: 'thr', d: 1 })), { p: [[0, v.mean], [23, v.mean]], c: 'c2' }], marks: (X, Y) => p.map(x => `<circle class="pt${Math.abs(x[1] - v.mean) > 3 * v.sd ? ' bad' : ''}" cx="${X(x[0]).toFixed(1)}" cy="${Y(x[1]).toFixed(1)}" r="4.5"/>`).join(''), label: 'Levey-Jennings chart' }),
      big(PAT[v.pat][0]), note(PAT[v.pat][1]), note(`CV = SD \u00f7 mean \u00d7 100 = ${pct(v.sd / v.mean * 100)}.${bad.length ? ' One point is past 3 SD.' : ''}`));
  };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Pattern' }, Object.entries(PAT).map(([k, [t]], i) => h('button', { type: 'button', 'aria-pressed': String(!i), onclick: e => { v.pat = k; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, t)));
  up(); return panel('Read a Levey-Jennings chart', h('p.minor', null, 'Mean 100, SD 4.'), seg, out);
}
const westgard = () => decide('Which Westgard rule, and what kind of error?', ['1-2s: warning', '1-3s: random', '2-2s: systematic', 'R-4s: random', '4-1s: systematic', '10-x: systematic'], [
  ['One control is at +2.4 SD, and nothing else is unusual.', '1-2s: warning', 'A warning only. About 1 in 20 does this by chance. Look at the other rules.'],
  ['One control is at -3.3 SD.', '1-3s: random', 'Reject. Think of a bubble, a clot or a bad pipetting step.'],
  ['Level 1 is at +2.3 SD and level 2 is at +2.5 SD, in the same run.', '2-2s: systematic', 'Reject. Both on the same side: calibration or reagent.'],
  ['In one run, level 1 is at +2.3 SD and level 2 is at -2.2 SD.', 'R-4s: random', 'The spread between them is more than 4 SD.'],
  ['The last four values are all between +1 and +2 SD.', '4-1s: systematic', 'A drift has begun. Reject and look for the cause.'],
  ['The last ten values are all a little above the mean.', '10-x: systematic', 'A shift. Often a new lot or a new calibration.'],
  ['Six values in a row sit above the mean, and the seventh is at +2.1 SD.', '1-2s: warning', 'The 10-x rule needs ten. The single value past 2 SD is the warning.'],
], 'Several values on one side means systematic. One value far out, or a wide spread, means random.');
const dilute = () => tool('Dilutions', [['seg', 'k', 'What do you want?', [['res', 'Correct a result'], ['make', 'Make a dilution'], ['ser', 'A serial dilution']]], ['num', 'a', 'Reading, or volume of sample (mL)', 210, 0, 1e6, .1], ['num', 'b', 'Dilution factor, or total volume (mL)', 4, 1, 1e4, .1], ['num', 'c', 'Steps, for a serial dilution', 3, 1, 12, 1]], v => {
  if (v.k === 'res') return [big(`${nf(v.a * v.b, 2)}`), note(`Reading \u00d7 dilution factor = ${nf(v.a, 2)} \u00d7 ${nf(v.b, 2)}. Report the true value.`)];
  if (v.k === 'make') { const d = v.b / Math.max(v.a, .0001); return [big(`1:${nf(d, 2)}`), note(`${nf(v.a, 2)} mL of sample brought to ${nf(v.b, 2)} mL in total. Add ${nf(v.b - v.a, 2)} mL of diluent. The dilution factor is ${nf(d, 2)}.`)]; }
  const f = v.b / Math.max(v.a, .0001), tot = Math.pow(f, v.c);
  return [big(`1:${nf(tot, 2)} at the end`), note(`Each step is 1:${nf(f, 2)}. After ${plural(v.c, 'step')} the dilutions are ${Array.from({ length: Math.min(v.c, 6) }, (_, i) => '1:' + nf(Math.pow(f, i + 1), 2)).join(', ')}${v.c > 6 ? ' \u2026' : ''}. Serial dilutions multiply.`)];
}, '1:5 means 1 part sample in 5 parts in total.');
const solution = () => tool('Make a solution', [['seg', 'k', 'Unit', [['pc', 'Percent (w/v)'], ['m', 'Molarity'], ['n', 'Normality']]], ['num', 'g', 'Grams of solute', 9, 0, 1e5, .01], ['num', 'v', 'Final volume (mL)', 1000, 1, 1e5, 1], ['num', 'mw', 'Molecular weight', 58.5, 1, 1e4, .01], ['num', 'val', 'Valence, for normality', 1, 1, 6, 1]], v => {
  const pcv = v.g / v.v * 100, mol = v.g / v.mw / (v.v / 1000);
  if (v.k === 'pc') return [big(pct(pcv)), note(`${nf(v.g, 2)} g in ${nf(v.v, 0)} mL. Percent weight in volume is grams in **100 mL**, so 0.9% saline is 0.9 g in 100 mL.`)];
  if (v.k === 'm') return [big(`${nf(mol, 3)} M`), note(`Grams \u00f7 molecular weight \u00f7 liters = ${nf(v.g, 2)} \u00f7 ${nf(v.mw, 2)} \u00f7 ${nf(v.v / 1000, 3)}.`)];
  return [big(`${nf(mol * v.val, 3)} N`), note(`Normality = molarity \u00d7 valence = ${nf(mol, 3)} \u00d7 ${v.val}. For 1 M sulfuric acid, the valence is 2, so it is 2 N.`)];
});
const beer = () => tool('Beer\u2019s law', [['num', 'au', 'Absorbance of the unknown', .42, 0, 3, .001], ['num', 'as', 'Absorbance of the standard', .60, .001, 3, .001], ['num', 'cs', 'Concentration of the standard', 100, .01, 1e5, .1]], v => {
  const c = v.au / v.as * v.cs, t = Math.pow(10, -v.au) * 100;
  return [big(`${nf(c, 2)}`), note(`(A unknown \u00f7 A standard) \u00d7 concentration of the standard = (${nf(v.au, 3)} \u00f7 ${nf(v.as, 3)}) \u00d7 ${nf(v.cs, 2)}.`), note(`That absorbance is **${nf(t, 1)}% transmittance**. A = 2 - log(%T), so 100% T is 0 and 10% T is 1.`)];
}, 'Absorbance rises in a straight line with concentration, inside the linear range.');
const predictive = () => tool('Sensitivity, specificity, predictive value', [['num', 'tp', 'Sick, test positive', 95, 0, 1e6, 1], ['num', 'fn', 'Sick, test negative', 5, 0, 1e6, 1], ['num', 'fp', 'Healthy, test positive', 90, 0, 1e6, 1], ['num', 'tn', 'Healthy, test negative', 810, 0, 1e6, 1]], v => {
  const sn = v.tp / Math.max(1, v.tp + v.fn) * 100, sp = v.tn / Math.max(1, v.tn + v.fp) * 100, pv = v.tp / Math.max(1, v.tp + v.fp) * 100, nv = v.tn / Math.max(1, v.tn + v.fn) * 100, prev = (v.tp + v.fn) / Math.max(1, v.tp + v.fn + v.fp + v.tn) * 100;
  return [mini(['', 'Sick', 'Healthy'], [['Test positive', String(v.tp), String(v.fp)], ['Test negative', String(v.fn), String(v.tn)]]),
    mini(['Number', 'Value', 'Question'], [['Sensitivity', pct(sn), 'How many of the sick does it find?'], ['Specificity', pct(sp), 'How many of the healthy does it clear?'], ['Positive predictive value', pct(pv), 'Positive: how likely is disease?'], ['Negative predictive value', pct(nv), 'Negative: how likely is health?'], ['Prevalence', pct(prev), 'How common is the disease here?']]),
    note(prev < 5 ? 'The disease is rare here, so even a good test gives many false positives. Watch the positive predictive value fall as you lower the prevalence.' : 'Sensitivity and specificity belong to the test. Predictive values change with how common the disease is.')];
});
const instrpick = () => decide('Which method?', ['Spectrophotometry', 'Fluorometry', 'Chemiluminescence', 'Nephelometry', 'Ion-selective electrode', 'Osmometry', 'Flow cytometry', 'Mass spectrometry'], [
  ['Measures the light that a sample absorbs at one wavelength.', 'Spectrophotometry', 'Lamp, monochromator, cuvette, detector.'],
  ['The detector sits at 90 degrees, and the sample gives off light at a longer wavelength.', 'Fluorometry', 'Very sensitive, and easily disturbed by anything else that glows.'],
  ['Light from the reaction itself, with no lamp at all.', 'Chemiluminescence', 'Most immunoassay analyzers.'],
  ['Measures light scattered at an angle by particles in the solution.', 'Nephelometry', 'IgG, complement, specific proteins.'],
  ['Measures a voltage across a membrane to find sodium.', 'Ion-selective electrode', 'Potassium uses valinomycin, sodium a glass membrane.'],
  ['Measures how far the freezing point drops.', 'Osmometry', 'It sees alcohols. A vapor pressure instrument does not.'],
  ['Counts cells by forward scatter, side scatter and colored antibodies.', 'Flow cytometry', 'Leukemia, lymphoma, CD4 counts, PNH.'],
  ['Sorts molecules by mass and charge, and confirms a drug screen.', 'Mass spectrometry', 'With gas or liquid chromatography in front of it.'],
], 'Ask what is measured: light absorbed, light given off, light scattered, voltage, or mass.');
const safepick = () => decide('What do you do?', ['Bleach 1:10', 'Biosafety cabinet', 'Call the reference lab', 'Wash and report at once', 'Rinse for 15 minutes', 'Class B extinguisher'], [
  ['Blood is spilled on the bench.', 'Bleach 1:10', 'Cover, pour, wait ten minutes, wipe, and throw it into biohazard waste.'],
  ['A needle goes through your glove.', 'Wash and report at once', 'Wash, tell your supervisor, go to employee health today.'],
  ['Acid splashes into your eye.', 'Rinse for 15 minutes', 'In the eyewash, for a full fifteen minutes.'],
  ['A plate grows something that could be *Brucella*.', 'Call the reference lab', 'Close the plate, stop work on the open bench, and tell your supervisor.'],
  ['You must open a tube that may hold tuberculosis.', 'Biosafety cabinet', 'BSL-3 practices, and a fitted respirator.'],
  ['Xylene catches fire in a small tray.', 'Class B extinguisher', 'B is for liquids. Rescue, alarm, contain, extinguish.'],
  ['You grind a tissue sample that may spray.', 'Biosafety cabinet', 'Anything that makes a spray belongs in the cabinet.'],
], 'Safety questions reward the plain and careful answer.');


// ---------- unit 2: red cells ----------
const retic = () => tool('Reticulocyte count', [['num', 'r', 'Reticulocytes (%)', 4.2, 0, 60, .1], ['num', 'h', 'Hematocrit (%)', 22, 5, 60, .1]], v => {
  const c = v.r * v.h / 45, pi = c / 2;
  return [big(`${nf(c, 2)}% corrected`), note(`Retic % \u00d7 (Hct \u00f7 45) = ${nf(v.r, 1)} \u00d7 (${nf(v.h, 0)} \u00f7 45). The production index is about ${nf(pi, 1)}.`),
    verdict(c >= 3 ? 'The marrow is answering: bleeding, hemolysis, or treatment that works.' : c >= 1.5 ? 'A mild answer.' : 'Too low for this anemia. The marrow cannot answer: iron, B12, folate, or marrow failure.')];
}, 'Uncorrected counts look better than they are, because the cells are counted against fewer red cells.');
const indices = () => tool('Red cell indices', [['num', 'h', 'Hemoglobin (g/dL)', 9.1, 1, 25, .1], ['num', 'hct', 'Hematocrit (%)', 29, 5, 65, .1], ['num', 'rbc', 'RBC (\u00d710\u2076/\u00b5L)', 4.4, .5, 9, .01]], v => {
  const mcv = v.hct * 10 / v.rbc, mch = v.h * 10 / v.rbc, mchc = v.h * 100 / v.hct, r3 = Math.abs(v.rbc * 3 - v.h) <= .6 && Math.abs(v.h * 3 - v.hct) <= 3;
  return [mini(['Index', 'Value', 'Normal', 'Says'], [['MCV', nf(mcv, 1) + ' fL', '80 to 100', mcv < 80 ? 'Microcytic' : mcv > 100 ? 'Macrocytic' : 'Normocytic'], ['MCH', nf(mch, 1) + ' pg', '26 to 32', mch < 26 ? 'Low' : mch > 32 ? 'High' : 'Normal'], ['MCHC', nf(mchc, 1) + ' g/dL', '32 to 36', mchc < 32 ? 'Hypochromic' : mchc > 36 ? 'Check the sample' : 'Normochromic']], r => ({ class: /Check|Micro|Macro|Hypo/.test(r[3]) ? 'ng' : 'ok' })),
    verdict(mchc > 36 ? 'An MCHC above 36 is nearly always a sample problem: cold agglutinins, lipemia, or spherocytes.' : mcv < 80 ? 'Small cells: iron deficiency, thalassemia, chronic disease, lead, sideroblastic.' : mcv > 100 ? 'Large cells: B12 or folate, liver, alcohol, many reticulocytes.' : 'Normocytic: bleeding, hemolysis, kidney disease, early chronic disease.'),
    note(r3 ? 'The rule of three holds: RBC \u00d7 3 is about the hemoglobin, and hemoglobin \u00d7 3 is about the hematocrit.' : '**The rule of three fails here.** Check the sample before you report it.')];
});
const spurious = () => decide('What is wrong, and what do you do?', ['Warm to 37 \u00b0C', 'Plasma blank for lipemia', 'Correct the WBC for nRBCs', 'Redraw in citrate', 'Look at the smear', 'Redraw: the sample is clotted'], [
  ['RBC 1.8, MCV 128, MCHC 54, and the hemoglobin fits the patient.', 'Warm to 37 \u00b0C', 'Cold agglutinins. Clumps count as one huge cell.'],
  ['Hemoglobin 19 with a hematocrit of 33, and milky plasma.', 'Plasma blank for lipemia', 'Fat scatters light, so the hemoglobin and the MCHC read high.'],
  ['WBC 32 with 40 nucleated red cells per 100 white cells.', 'Correct the WBC for nRBCs', 'WBC \u00d7 100 \u00f7 (100 + nRBC).'],
  ['Platelets 42, and the patient is well. Clumps sit at the feathered edge.', 'Redraw in citrate', 'EDTA clumping. Multiply the citrate count by 1.1.'],
  ['Platelets 38, and the red cell histogram has a shoulder at the small end.', 'Look at the smear', 'Giant platelets, or fragments counted as platelets.'],
  ['Every count is low, and there is a small dark string in the tube.', 'Redraw: the sample is clotted', 'A clot takes out platelets first, and the rest with them.'],
  ['The MCHC is 41 and the smear is full of spherocytes.', 'Look at the smear', 'Here the high MCHC is real, from dense cells.'],
], 'Impossible numbers mean a sample problem until you have proved otherwise.');
const hemocyt = () => tool('Count on a hemocytometer', [['seg', 'k', 'Counting', [['w', 'White cells'], ['p', 'Platelets'], ['c', 'CSF cells']]], ['num', 'n', 'Cells counted', 180, 0, 1e5, 1], ['num', 'sq', 'Squares counted (1 mm\u00b2 each)', 4, .1, 25, .1], ['num', 'd', 'Dilution factor', 20, 1, 1000, 1]], v => {
  const c = v.n * v.d / (v.sq * .1);
  return [big(`${nf(c, 0)} per \u00b5L`), note(`Cells \u00d7 dilution \u00f7 (squares \u00d7 depth) = ${v.n} \u00d7 ${v.d} \u00f7 (${nf(v.sq, 1)} \u00d7 0.1). The chamber is **0.1 mm deep**.`),
    note(v.k === 'c' ? 'Spinal fluid is usually counted undiluted, so the dilution factor is 1.' : v.k === 'p' ? 'Platelets are counted in the centre square, and checked against the smear.' : 'White cells are counted in the four corner squares after a dilution that breaks the red cells open.')];
});
const rbcgal = () => gallery('The red cell gallery', CELLS, CELLART, 'Tap a shape to read what it means.');
const rbcquiz = () => spotQuiz('rbcquiz', 'Name that red cell', CELLS, CELLART, 'Which cell is this?');
const ironpick = () => decide('Read the iron studies', ['Iron deficiency', 'Anemia of chronic disease', 'Sideroblastic anemia', 'Thalassemia minor', 'Hemochromatosis'], [
  ['Iron low, TIBC high, saturation 8%, ferritin 5.', 'Iron deficiency', 'Empty stores, and many empty seats on the carrier.'],
  ['Iron low, TIBC low, saturation 14%, ferritin 320.', 'Anemia of chronic disease', 'The iron is locked away in the stores.'],
  ['Iron high, saturation 68%, ferritin 900, ringed sideroblasts in the marrow.', 'Sideroblastic anemia', 'Iron is there, but it cannot get into heme.'],
  ['Iron normal, TIBC normal, ferritin normal, MCV 64, RBC 6.0, HbA2 5.1%.', 'Thalassemia minor', 'Small cells with a normal iron study and a high red cell count.'],
  ['Iron high, TIBC low, saturation 72%, ferritin 1,200, liver damage.', 'Hemochromatosis', 'Too much iron is absorbed over the years.'],
  ['Ferritin 9 in a woman with heavy periods and an MCV of 71.', 'Iron deficiency', 'A low ferritin is the proof.'],
], 'Ferritin is the store. TIBC is the number of seats.');
const mentzer = () => tool('Mentzer index', [['num', 'mcv', 'MCV (fL)', 64, 50, 120, .1], ['num', 'rbc', 'RBC (\u00d710\u2076/\u00b5L)', 5.9, 1, 9, .01]], v => {
  const m = v.mcv / v.rbc;
  return [big(nf(m, 1)), verdict(m < 13 ? 'Under 13: **thalassemia** is more likely. Many small cells.' : 'Over 13: **iron deficiency** is more likely. Few cells, and the body cannot make more.'),
    note('It is a hint and not a diagnosis. Confirm with ferritin and a hemoglobin electrophoresis.')];
});
const anemiapick = () => decide('Which anemia?', ['Iron deficiency', 'B12 deficiency', 'Hereditary spherocytosis', 'G6PD deficiency', 'Aplastic anemia', 'Autoimmune hemolysis', 'Anemia of kidney disease'], [
  ['MCV 71, RDW 18, ferritin 6, pencil cells.', 'Iron deficiency', 'Small, pale and uneven.'],
  ['MCV 121, oval macrocytes, neutrophils with 6 and 7 lobes, methylmalonic acid high.', 'B12 deficiency', 'Folate lack gives the same picture, but a normal methylmalonic acid.'],
  ['Spherocytes, MCHC 37, DAT negative, raised osmotic fragility, the father had the same.', 'Hereditary spherocytosis', 'The membrane, not an antibody.'],
  ['Bite cells and Heinz bodies two days after an antibiotic, in a man from the Mediterranean.', 'G6PD deficiency', 'X-linked. Do not test during the attack.'],
  ['Pancytopenia, retic 0.2%, a dry marrow with fat and few cells.', 'Aplastic anemia', 'Nothing is being made.'],
  ['Spherocytes, DAT positive for IgG, retic 9%, haptoglobin low.', 'Autoimmune hemolysis', 'The DAT separates it from the inherited kind.'],
  ['Normocytic anemia, creatinine 6.2, retic low, cells look normal.', 'Anemia of kidney disease', 'Too little erythropoietin.'],
], 'Start with the MCV, then the reticulocyte count, then the smear.');
function hbgel() {
  const CTRL = [['A', 4.3], ['F', 3.4], ['S', 2.4], ['C', 1.3]], PAT = { AA: [['A', 97]], AS: [['A', 60], ['S', 38]], SS: [['S', 88], ['F', 8]], SC: [['S', 48], ['C', 46]], AC: [['A', 60], ['C', 38]], 'Beta major': [['F', 92], ['A', 2]] };
  let k = 'AS'; const out = h('div.out', { 'aria-live': 'polite' });
  const lane = (bands, x, label) => `<rect class="gellane" x="${x}" y="18" width="52" height="188"/>${bands.map(([n, p]) => { const pos = CTRL.find(c => c[0] === n)[1]; const y = 206 - (pos - 1) * 50; return `<rect class="band" x="${x + 4}" y="${y.toFixed(0)}" width="44" height="${(4 + p / 9).toFixed(0)}" opacity="${(.35 + p / 160).toFixed(2)}"/>`; }).join('')}${T(x + 26, 222, label, 'sl')}`;
  const up = () => { const b = PAT[k];
    out.innerHTML = `<svg viewBox="0 0 250 254" class="gel" role="img" aria-label="Hemoglobin electrophoresis at alkaline pH"><text class="sl" x="10" y="12">Anode (+)</text><text class="sl" x="10" y="246">Start, cathode (-)</text>${lane(CTRL.map(c => [c[0], 60]), 20, 'Control')}${lane(b, 120, k)}${CTRL.map(c => T(200, 210 - (c[1] - 1) * 50, c[0], 'sl', 'start')).join('')}</svg>`;
    out.append(md('p', { AA: 'Normal adult: almost all **HbA**, with a little A2.', AS: '**Sickle cell trait:** HbA is there, and there is **more A than S**.', SS: '**Sickle cell disease:** **no HbA at all**, mostly S with some F.', SC: '**HbSC disease:** two abnormal bands and no A.', AC: '**HbC trait:** A with a C band that runs the slowest.', 'Beta major': '**Beta thalassemia major:** almost all **HbF**.' }[k]));
    out.append(md('p', 'At alkaline pH the order from the anode is **A, F, S, C**: "A Fat Santa Claus." S runs with D and G, and C runs with E, O and A2. An acid gel separates them.', { class: 'minor' })); };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Pattern' }, Object.keys(PAT).map((n, i) => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Hemoglobin electrophoresis', seg, out);
}
const hbpick = () => decide('Which hemoglobin problem?', ['Sickle cell trait', 'Sickle cell disease', 'Beta thalassemia minor', 'Beta thalassemia major', 'HbH disease', 'Methemoglobinemia', 'Carbon monoxide'], [
  ['HbA 58%, HbS 39%, no symptoms.', 'Sickle cell trait', 'A is present, and there is more of it than S.'],
  ['HbS 90%, HbF 8%, no HbA, sickle cells and Howell-Jolly bodies.', 'Sickle cell disease', 'No A at all. The spleen has stopped working.'],
  ['MCV 63, RBC 6.2, mild anemia, HbA2 5.0%.', 'Beta thalassemia minor', 'A raised HbA2 is the mark.'],
  ['A child of 9 months needing transfusions, almost all HbF, a big spleen.', 'Beta thalassemia major', 'Beta chains are missing, and HbF carries on.'],
  ['Golf-ball inclusions with brilliant cresyl blue, and three alpha genes missing.', 'HbH disease', 'Four beta chains together.'],
  ['Chocolate-brown blood, blue lips, and a normal pO2.', 'Methemoglobinemia', 'Iron as Fe3+ cannot carry oxygen. Co-oximetry shows it.'],
  ['Cherry-red skin after a house fire, with a normal pulse oximeter reading.', 'Carbon monoxide', 'The usual oximeter is fooled. Use co-oximetry.'],
], 'Ask what is present, what is missing, and how much.');

// ---------- unit 3: white cells, platelets, clotting ----------
// Granules spread evenly over a cell (a sunflower pattern), and a nucleus of lobes joined by threads
const grains = (x, y, r, n, size, cls, seed = 3) => { const q = rng(seed); return Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + q() * .5, d = r * Math.sqrt((i + .5) / n) * .92; return `<circle class="gran ${cls}" cx="${(x + d * Math.cos(a)).toFixed(1)}" cy="${(y + d * Math.sin(a)).toFixed(1)}" r="${(r * size).toFixed(1)}"/>`; }).join(''); };
const lobes = (x, y, r, L) => `<path class="nucl" d="M${L.map(([a, b]) => `${(x + r * a).toFixed(1)} ${(y + r * b).toFixed(1)}`).join('L')}"/>` + L.map(([a, b, s, t = 1]) => `<ellipse class="nuc" cx="${(x + r * a).toFixed(1)}" cy="${(y + r * b).toFixed(1)}" rx="${(r * s).toFixed(1)}" ry="${(r * s * t).toFixed(1)}"/>`).join('');
const wcell = (x, y, r, tint, inside) => `<g class="wbc"><circle class="cyt ${tint}" cx="${x}" cy="${y}" r="${r.toFixed(1)}"/>${inside}</g>`;
const WBCART = {
  Neutrophil: (x, y, r) => wcell(x, y, r, 'pink', grains(x, y, r, 60, .032, 'fine') + lobes(x, y, r, [[-.22, .5, .25], [-.52, .02, .27], [-.08, -.44, .3], [.46, -.12, .28]])),
  Band: (x, y, r) => wcell(x, y, r, 'pink', grains(x, y, r, 60, .032, 'fine') + `<path class="nucband" style="stroke-width:${(r * .36).toFixed(1)}" d="M${x - r * .42} ${y - r * .42}C${x - r * .62} ${y + r * .62} ${x + r * .62} ${y + r * .62} ${x + r * .42} ${y - r * .42}"/>`),
  Lymphocyte: (x, y, r) => wcell(x, y, r * .74, 'blue', `<circle class="nuc" cx="${x - r * .04}" cy="${y}" r="${(r * .62).toFixed(1)}"/>`),
  Monocyte: (x, y, r) => wcell(x, y, r * 1.18, 'gray', grains(x, y, r * 1.1, 50, .022, 'fine') + `<path class="nuc soft" d="M${x - r * .78} ${y + r * .05}C${x - r * .82} ${y - r * .85} ${x + r * .82} ${y - r * .85} ${x + r * .78} ${y + r * .1}C${x + r * .74} ${y + r * .72} ${x + r * .3} ${y + r * .6} ${x + r * .16} ${y + r * .18}C${x + r * .02} ${y - r * .06} ${x - r * .16} ${y + r * .1} ${x - r * .24} ${y + r * .34}C${x - r * .42} ${y + r * .7} ${x - r * .76} ${y + r * .6} ${x - r * .78} ${y + r * .05}Z"/>` + [[.72, .55], [-.1, .82], [.5, .8]].map(([a, b]) => `<circle class="vac" cx="${(x + r * a).toFixed(1)}" cy="${(y + r * b).toFixed(1)}" r="${(r * .09).toFixed(1)}"/>`).join('')),
  Eosinophil: (x, y, r) => wcell(x, y, r, 'pink', grains(x, y, r, 62, .1, 'eos') + lobes(x, y, r, [[-.42, -.1, .33, 1.15], [.42, -.1, .33, 1.15]])),
  Basophil: (x, y, r) => wcell(x, y, r, 'pink', lobes(x, y, r, [[-.35, -.2, .36], [.35, .15, .36]]) + grains(x, y, r, 34, .105, 'bas')),
  Blast: (x, y, r) => wcell(x, y, r * 1.05, 'blue2', `<circle class="nuc open" cx="${x + r * .06}" cy="${y}" r="${(r * .86).toFixed(1)}"/>` + [[-.25, -.25, .17], [.3, .12, .14], [-.05, .42, .12]].map(([a, b, c]) => `<circle class="nucleolus" cx="${(x + r * a).toFixed(1)}" cy="${(y + r * b).toFixed(1)}" r="${(r * c).toFixed(1)}"/>`).join('')),
  'Reactive lymphocyte': (x, y, r) => [[-1.12, -.62], [1.12, .55]].map(([a, b]) => RC(+(x + r * a).toFixed(1), +(y + r * b).toFixed(1), +(r * .46).toFixed(1), .4)).join('') + `<g class="wbc"><path class="cyt blue" d="M${x - r * .75} ${y - r * .95}C${x + r * .1} ${y - r * 1.35} ${x + r * 1.1} ${y - r * .75} ${x + r * .82} ${y - r * .05}C${x + r * .62} ${y + r * .3} ${x + r * .72} ${y + r * .75} ${x + r * .4} ${y + r * 1.02}C${x - r * .5} ${y + r * 1.25} ${x - r * 1.2} ${y + r * .6} ${x - r * .98} ${y + r * .02}C${x - r * .82} ${y - r * .3} ${x - r * .68} ${y - r * .6} ${x - r * .75} ${y - r * .95}Z"/><ellipse class="nuc soft" cx="${x - r * .08}" cy="${y - r * .08}" rx="${r * .6}" ry="${r * .52}" transform="rotate(-18 ${x} ${y})"/></g>`,
  'Plasma cell': (x, y, r) => `<g class="wbc" transform="rotate(-20 ${x} ${y})"><ellipse class="cyt deep" cx="${x}" cy="${y}" rx="${r * 1.12}" ry="${r * .84}"/><ellipse class="halo" cx="${x - r * .05}" cy="${y}" rx="${r * .3}" ry="${r * .4}"/><circle class="nuc" cx="${x - r * .56}" cy="${y}" r="${r * .42}"/></g>`,
  'Hypersegmented neutrophil': (x, y, r) => wcell(x, y, r * 1.12, 'pink', grains(x, y, r * 1.1, 60, .03, 'fine') + lobes(x, y, r, [[-.66, .28, .2], [-.62, -.25, .22], [-.2, -.58, .22], [.3, -.52, .21], [.64, -.12, .22], [.5, .4, .21], [.02, .56, .2]])),
  'Smudge cell': (x, y, r) => `<g class="wbc"><path class="smudge2" d="M${x - r * 1.2} ${y - r * .2}Q${x - r * .7} ${y - r * 1.2} ${x + r * .1} ${y - r * .95}T${x + r * 1.25} ${y - r * .1}Q${x + r * .9} ${y + r * .9} ${x + r * .1} ${y + r * 1.0}T${x - r * 1.2} ${y - r * .2}Z"/><path class="smudge" d="M${x - r * .8} ${y}Q${x - r * .4} ${y - r * .8} ${x + r * .2} ${y - r * .6}T${x + r * .8} ${y + r * .1}Q${x + r * .3} ${y + r * .8} ${x - r * .2} ${y + r * .6}T${x - r * .8} ${y}Z"/></g>`,
  'Toxic neutrophil': (x, y, r) => wcell(x, y, r * 1.05, 'pink', grains(x, y, r, 46, .062, 'dark') + lobes(x, y, r, [[-.42, .1, .28], [0, -.42, .28], [.42, .1, .28]]) + `<ellipse class="dohle" cx="${x}" cy="${y + r * .72}" rx="${r * .26}" ry="${r * .13}"/>` + [[-.55, .62], [.6, .58]].map(([a, b]) => `<circle class="vac" cx="${(x + r * a).toFixed(1)}" cy="${(y + r * b).toFixed(1)}" r="${(r * .1).toFixed(1)}"/>`).join('')),
};
const WBCS = [
  ['Neutrophil', '50 to 70% of white cells. Three to five lobes, fine pink granules', 'Fights bacteria. More of them in infection, stress and steroids'],
  ['Band', 'A horseshoe nucleus with no thin thread', 'More bands means a left shift: a serious infection'],
  ['Lymphocyte', 'Small, a round dark nucleus, a thin rim of blue', 'Viruses and antibodies. Most common cell in small children'],
  ['Monocyte', 'The largest. Gray-blue, a folded nucleus, fine granules', 'Becomes a macrophage. Tuberculosis, recovery, endocarditis'],
  ['Eosinophil', 'Two lobes and big orange-red granules', 'Allergy and parasites'],
  ['Basophil', 'Dark purple granules that hide the nucleus', 'Histamine. Many of them point to CML'],
  ['Blast', 'Large, fine open chromatin, nucleoli, almost no granules', 'Over 20% in the marrow means acute leukemia'],
  ['Reactive lymphocyte', 'Large, much pale blue cytoplasm that hugs the red cells', 'Mononucleosis, CMV, hepatitis'],
  ['Plasma cell', 'Dark blue, a nucleus to one side, a pale halo', 'Makes antibodies. Many of them in myeloma'],
  ['Hypersegmented neutrophil', 'Six or more lobes', 'B12 or folate deficiency'],
  ['Smudge cell', 'A broken, smeared cell', 'Fragile lymphocytes in CLL'],
  ['Toxic neutrophil', 'Coarse dark granules, a Döhle body and a vacuole', 'A serious bacterial infection'],
];
const wbcgal = () => gallery('The white cell gallery', WBCS, WBCART, 'Tap a cell to read what it means.');
const wbcquiz = () => spotQuiz('wbcquiz', 'Name that white cell', WBCS, WBCART, 'Which cell is this?');
const absolute = () => tool('Relative and absolute', [['num', 'w', 'WBC (\u00d710\u00b3/\u00b5L)', 2.4, .1, 200, .1], ['range', 's', 'Segs (%)', 0, 100, 22, 1, v => v + '%'], ['range', 'b', 'Bands (%)', 0, 40, 3, 1, v => v + '%'], ['range', 'l', 'Lymphocytes (%)', 0, 100, 68, 1, v => v + '%']], v => {
  const anc = v.w * (v.s + v.b) / 100, al = v.w * v.l / 100, rest = 100 - v.s - v.b - v.l;
  return [mini(['Cell', 'Percent', 'Absolute (\u00d710\u00b3/\u00b5L)', 'Reading'], [['Neutrophils and bands', (v.s + v.b) + '%', nf(anc, 2), anc < .5 ? 'Severe neutropenia' : anc < 1 ? 'Neutropenia' : anc > 7.8 ? 'High' : 'Normal'], ['Lymphocytes', v.l + '%', nf(al, 2), al < 1 ? 'Low' : al > 4.8 ? 'High' : 'Normal']], r => ({ class: r[3] === 'Normal' ? 'ok' : 'ng' })),
    verdict(anc < .5 ? '**ANC under 0.5:** a serious risk of infection. This is a call, not an email.' : anc < 1 ? 'ANC under 1.0: the risk of infection is rising.' : 'The absolute count tells the truth. The percentage alone can mislead.'),
    rest < 0 ? note('**The percentages add up to more than 100.**') : note(`The other ${rest}% are monocytes, eosinophils and basophils.`)];
}, 'A high lymphocyte percentage with a low WBC often means that neutrophils are missing.');
function diffdrill() {
  const POOL = [['Neutrophil', 62], ['Lymphocyte', 24], ['Monocyte', 7], ['Eosinophil', 3], ['Band', 3], ['Basophil', 1]];
  let seed = newSeed(), counted = {}, n = 0, target = 20, shown = [];
  const grid = h('div.smear'), tally = h('div.tallies'), out = h('div.out', { 'aria-live': 'polite' });
  const make = () => { const r = rng(seed); shown = Array.from({ length: target }, () => { let x = r() * 100, s = 0; for (const [k, p] of POOL) { s += p; if (x <= s) return k; } return 'Neutrophil'; });
    counted = {}; n = 0; grid.innerHTML = shown.map((k, i) => `<button class="cellcell" type="button" data-i="${i}" aria-label="Cell ${i + 1}"><svg viewBox="0 0 80 80" class="cellpic">${WBCART[k](40, 40, 26)}</svg></button>`).join(''); draw(); };
  const draw = () => { fill(tally, ...POOL.map(([k]) => h('div.tal', null, h('b', null, String(counted[k] || 0)), h('span', null, k))));
    if (n < target) fill(out, h('p', null, `${n} of ${target} counted. Tap a cell, then choose what it is.`));
    else { const right = Object.entries(counted).every(([k, v]) => v === shown.filter(x => x === k).length);
      fill(out, big(right ? 'Every cell named correctly' : 'Compare your count'), mini(['Cell', 'You', 'Really'], POOL.map(([k]) => [k, String(counted[k] || 0), String(shown.filter(x => x === k).length)]), r => ({ class: r[1] === r[2] ? 'ok' : 'ng' })), note('In the lab you count 100 cells, moving in a battlement pattern, where the red cells barely touch.'), h('div.row', null, h('button.btn', { type: 'button', onclick: () => { seed = newSeed(); make(); } }, 'A new field'))); } };
  grid.addEventListener('click', e => { const b = e.target.closest('.cellcell'); if (!b || b.disabled) return; const i = +b.dataset.i;
    const menu = h('div.picks.cellmenu', null, POOL.map(([k]) => h('button.pickb', { type: 'button', onclick: () => { const ok = k === shown[i]; counted[k] = (counted[k] || 0) + 1; n++; b.disabled = true; b.classList.add(ok ? 'good' : 'bad'); b.title = shown[i]; menu.remove(); draw(); buzz(ok ? 'light' : 'bad'); } }, k)));
    out.replaceChildren(h('p.minor', null, 'What is this cell?'), menu); });
  make(); return panel('Do a differential', h('p.minor', null, 'Tap each cell and name it. The field is new every time.'), grid, tally, out);
}
const shiftpick = () => decide('What does the picture mean?', ['A left shift from infection', 'Chronic myeloid leukemia', 'A leukemoid reaction', 'Pelger-Hu\u00ebt anomaly', 'B12 or folate deficiency'], [
  ['WBC 18 with 15% bands, toxic granules and D\u00f6hle bodies.', 'A left shift from infection', 'The marrow is sending its reserves.'],
  ['WBC 92, cells of every stage, 8% basophils, LAP low, BCR-ABL1 found.', 'Chronic myeloid leukemia', 'Basophils and a low LAP score.'],
  ['WBC 58 with bands and metamyelocytes, toxic granules, LAP 220.', 'A leukemoid reaction', 'A high LAP score and toxic changes mean infection.'],
  ['Many neutrophils with two round lobes, in a healthy blood donor whose father is the same.', 'Pelger-Hu\u00ebt anomaly', 'Harmless, and easy to mistake for bands.'],
  ['Neutrophils with six and seven lobes, oval macrocytes, MCV 118.', 'B12 or folate deficiency', 'The nucleus cannot keep up with the cytoplasm.'],
], 'Toxic changes mean infection. Basophils and a low LAP mean CML.');
const leukpick = () => decide('Which leukemia or lymphoma?', ['AML', 'APL', 'ALL', 'CML', 'CLL', 'Hairy cell leukemia', 'Myeloma', 'Hodgkin lymphoma'], [
  ['An adult with 60% blasts and Auer rods, MPO positive.', 'AML', 'Auer rods are only myeloid.'],
  ['Many Auer rods in one cell, t(15;17), and the patient is bleeding with a long PT.', 'APL', 'Danger of DIC. Treated with vitamin A acid.'],
  ['A child with 85% small blasts, MPO negative, TdT and CD10 positive.', 'ALL', 'The most common cancer of childhood.'],
  ['WBC 140 with the whole granulocyte family, basophilia, a huge spleen, Philadelphia chromosome.', 'CML', 't(9;22) makes BCR-ABL1.'],
  ['A 72-year-old with WBC 60, small mature lymphocytes and many smudge cells.', 'CLL', 'CD5 with CD19 and CD23.'],
  ['Cells with hairy edges, a dry tap, TRAP positive.', 'Hairy cell leukemia', 'The marrow cannot be aspirated.'],
  ['Rouleaux, a tall gamma spike, holes in the skull, light chains in the urine.', 'Myeloma', 'Plasma cells take over the marrow.'],
  ['A lymph node with large cells that have two nuclei like owl\u2019s eyes.', 'Hodgkin lymphoma', 'The Reed-Sternberg cell.'],
], 'One hallmark names each of them.');
const pltpick = () => decide('Why is the platelet count low?', ['EDTA clumping', 'ITP', 'TTP', 'DIC', 'HIT', 'Marrow failure'], [
  ['Platelets 48 in a well patient, clumps at the feathered edge.', 'EDTA clumping', 'Redraw in citrate and multiply by 1.1.'],
  ['Platelets 12, large platelets, everything else normal, after a virus in a child.', 'ITP', 'An antibody removes them, and the marrow makes more.'],
  ['Platelets 20, schistocytes, fever, confusion, PT and aPTT **normal**.', 'TTP', 'ADAMTS13 is missing. The clotting tests stay normal.'],
  ['Platelets 40, schistocytes, PT and aPTT long, fibrinogen 80, D-dimer very high.', 'DIC', 'Everything is being used up.'],
  ['Platelets fall from 250 to 90 on day 7 of heparin, with a new clot in the leg.', 'HIT', 'An antibody against platelet factor 4. It clots.'],
  ['Platelets 15 with anemia and neutropenia, two weeks after chemotherapy.', 'Marrow failure', 'Nothing is being made.'],
], 'Look at the other counts, the smear and the clotting tests.');
function aggreg() {
  const CASES = { Normal: [1, 1, 1, 1], 'Bernard-Soulier': [1, 1, 1, 0], Glanzmann: [0, 0, 0, 1], 'von Willebrand disease': [1, 1, 1, .4], Aspirin: [.3, .5, 0, 1], 'Storage pool': [.4, .5, .6, 1] };
  const AG = ['ADP', 'Collagen', 'Arachidonic acid', 'Ristocetin']; let k = 'Bernard-Soulier';
  const out = h('div.out', { 'aria-live': 'polite' });
  const up = () => { const v = CASES[k];
    fill(out, h('div.aggrow', null, AG.map((a, i) => { const p = v[i]; const pts = range(0, 10, 40).map(t => [t, 100 - 92 * p / (1 + Math.exp(-(t - 3.2) * 1.3))]);
      return h('div.aggbox', null, h('p.minor', null, a), plot({ w: 230, h: 150, x: [0, 10], y: [0, 105], xt: [0, 5, 10], yt: [0, 50, 100], xl: 'Minutes', lines: [{ p: pts }], label: `${a}: ${p > .8 ? 'full' : p > .2 ? 'reduced' : 'no'} aggregation` }), h('p.minor', null, p > .8 ? 'Full' : p > .2 ? 'Reduced' : 'None')); })),
      md('p', { Normal: 'All four agonists work.', 'Bernard-Soulier': '**Only ristocetin fails.** GP Ib is missing, so the platelets cannot stick to von Willebrand factor. The platelets are also **giant** and few.', Glanzmann: '**Only ristocetin works.** GP IIb/IIIa is missing, so the platelets cannot stick to each other. The count and the look are normal.', 'von Willebrand disease': 'Ristocetin is weak, and **normal plasma corrects it**. That is what separates it from Bernard-Soulier.', Aspirin: 'Arachidonic acid fails, and the others are weak. Aspirin blocks thromboxane for the life of the platelet.', 'Storage pool': 'Every curve loses its **second wave**, because the granules are empty.' }[k]));
  };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Patient' }, Object.keys(CASES).map(n => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Platelet aggregation', h('p.minor', null, 'Four agonists. Which curves are flat?'), seg, out);
}
function cascade() {
  const art = box(8, 14, 150, 44) + T(83, 34, 'Intrinsic', 'sb') + T(83, 50, 'XII, XI, IX, VIII', 'sl')
    + box(302, 14, 150, 44) + T(377, 34, 'Extrinsic', 'sb') + T(377, 50, 'VII + tissue factor', 'sl')
    + box(155, 100, 150, 44, 'bx alt') + T(230, 120, 'Common', 'sb') + T(230, 136, 'X, V, II, I', 'sl')
    + box(155, 186, 150, 44) + T(230, 206, 'Fibrin clot', 'sb') + T(230, 222, 'XIII makes it stable', 'sl')
    + arrow(83, 60, 180, 98) + arrow(377, 60, 280, 98) + arrow(230, 146, 230, 184)
    + T(70, 92, 'aPTT', 'sb', 'start') + T(395, 92, 'PT', 'sb', 'end');
  return hotspots('The clotting cascade', art, [460, 240], [
    [83, 36, 'The intrinsic pathway', 'Factors **XII, XI, IX and VIII**. Measured by the **aPTT**. A missing VIII is hemophilia A, and a missing IX is hemophilia B. Factor XII makes the aPTT long and causes **no bleeding**.'],
    [377, 36, 'The extrinsic pathway', 'Factor **VII** with tissue factor. Measured by the **PT**. Factor VII has the shortest life, so the PT becomes long first with warfarin or vitamin K lack.'],
    [230, 122, 'The common pathway', 'Factors **X, V, II (prothrombin) and I (fibrinogen)**. A problem here makes **both** tests long.'],
    [230, 208, 'The clot', 'Thrombin turns fibrinogen into fibrin. **Factor XIII** cross-links it. No routine test sees XIII: use the **5 M urea** test.'],
  ]);
}
const inr = () => tool('INR', [['num', 'p', 'Patient PT (s)', 24, 5, 120, .1], ['num', 'm', 'Mean normal PT (s)', 12, 5, 30, .1], ['num', 'i', 'ISI of the reagent', 1.0, .8, 2.5, .01]], v => {
  const r = v.p / v.m, inr2 = Math.pow(r, v.i);
  return [big(nf(inr2, 2)), note(`(patient PT \u00f7 mean normal PT) to the power of the ISI = (${nf(v.p, 1)} \u00f7 ${nf(v.m, 1)})^${nf(v.i, 2)}.`),
    scale([[2, 'z2', '2'], [3, 'z1', '3'], [5, 'z3', '5'], [8, 'z4', '']], 0.8, 8, inr2, `INR ${nf(inr2, 2)}`),
    verdict(inr2 < 2 ? 'Below the usual warfarin target of 2 to 3.' : inr2 <= 3 ? 'Inside the usual warfarin target of 2 to 3.' : inr2 < 5 ? 'Above target. The risk of bleeding is rising.' : 'A critical value in most labs. Call it.')];
}, 'The ISI makes results from different reagents comparable.');
function mixing() {
  const CASES = { 'Factor deficiency': [78, 34, 35], 'Lupus anticoagulant': [76, 62, 64], 'Factor VIII inhibitor': [74, 38, 71], Heparin: [92, 58, 60] };
  let k = 'Factor deficiency'; const out = h('div.out', { 'aria-live': 'polite' });
  const up = () => { const [p, m, m2] = CASES[k], corrected = m <= 38;
    fill(out, mini(['Sample', 'aPTT (s)', 'Reading'], [['Patient', String(p), 'Long'], ['1 to 1 mix with normal plasma, right away', String(m), corrected ? 'Corrected' : 'Not corrected'], ['The same mix, after 2 hours at 37 \u00b0C', String(m2), m2 > 45 ? 'Long again' : 'Still corrected']], r => ({ class: /Not corrected|Long again/.test(r[2]) ? 'ng' : r[2] === 'Corrected' ? 'ok' : '' })),
      big(corrected ? (m2 > 45 ? 'A time-dependent inhibitor' : 'A factor is missing') : 'An inhibitor'),
      md('p', { 'Factor deficiency': 'Normal plasma brings in the missing factor, so the time comes back to normal. Measure the single factors next.', 'Lupus anticoagulant': 'It does **not** correct, because the inhibitor also blocks the normal plasma. Confirm with **dRVVT** and extra phospholipid. In the patient it causes **clots**, not bleeding.', 'Factor VIII inhibitor': 'It corrects at first and becomes long again after **2 hours at 37 \u00b0C**. This is the classic pattern of an **antibody against factor VIII**.', Heparin: 'It does not correct. The **thrombin time is long and the reptilase time is normal**, which names heparin.' }[k]));
  };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Case' }, Object.keys(CASES).map(n => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Mixing study', h('p.minor', null, 'Mix the patient\u2019s plasma 1 to 1 with normal plasma, and look again.'), seg, out);
}
const bleedpick = () => decide('Read the clotting panel', ['Hemophilia A', 'von Willebrand disease', 'Vitamin K lack or warfarin', 'Liver disease', 'DIC', 'Lupus anticoagulant', 'Factor XIII deficiency'], [
  ['PT normal, aPTT 68, factor VIII 2%, a boy with a swollen knee.', 'Hemophilia A', 'X-linked, bleeding into joints.'],
  ['PT normal, aPTT 41, platelets normal, nosebleeds and heavy periods, ristocetin weak.', 'von Willebrand disease', 'The most common inherited bleeding problem.'],
  ['PT 26, aPTT 38, factor V normal, factor VII low.', 'Vitamin K lack or warfarin', 'A normal factor V points away from the liver.'],
  ['PT 22, aPTT 44, factor V **low**, albumin 2.4, ALT high.', 'Liver disease', 'The liver makes factor V as well.'],
  ['PT 21, aPTT 52, fibrinogen 70, D-dimer very high, platelets 44, schistocytes.', 'DIC', 'Clotting and bleeding at the same time.'],
  ['aPTT 58 before surgery, no bleeding ever, the mix does not correct, dRVVT positive.', 'Lupus anticoagulant', 'Long in the tube, clots in the patient.'],
  ['PT and aPTT normal, bleeding from the cord that came back days later, the clot dissolves in 5 M urea.', 'Factor XIII deficiency', 'No routine test sees factor XIII.'],
], 'Read PT, aPTT, platelets and fibrinogen together.');

// ---------- unit 4 and 5: chemistry ----------
const glucpick = () => decide('What do these glucose results mean?', ['Normal', 'Prediabetes', 'Diabetes', 'A sample problem'], [
  ['Fasting glucose 88 mg/dL.', 'Normal', 'Normal fasting is 70 to 99.'],
  ['Fasting glucose 112, twice.', 'Prediabetes', '100 to 125 fasting.'],
  ['Fasting glucose 142, repeated at 139.', 'Diabetes', '126 or more on two occasions.'],
  ['HbA1c 6.1%.', 'Prediabetes', '5.7 to 6.4%.'],
  ['HbA1c 7.8%.', 'Diabetes', '6.5% or more.'],
  ['Glucose 44 in a red tube that stood on the bench for six hours.', 'A sample problem', 'Glucose falls 5 to 7% an hour in unspun blood.'],
  ['Two hours into a glucose tolerance test: 214 mg/dL.', 'Diabetes', '200 or more at two hours.'],
  ['Glucose 486 with ketones and a pH of 7.21.', 'Diabetes', 'Ketoacidosis. A critical value: call it.'],
], 'Know the three cutoffs: 126 fasting, 200 at two hours, and 6.5% A1c.');
const a1c = () => tool('HbA1c and average glucose', [['range', 'a', 'HbA1c (%)', 4, 14, 8, .1, v => v + '%']], v => {
  const eag = 28.7 * v.a - 46.7;
  return [big(`About ${nf(eag, 0)} mg/dL on average`), note('28.7 \u00d7 A1c - 46.7. An A1c of 6% is about 126, and each further 1% adds about 29.'),
    scale([[5.7, 'z1', '5.7'], [6.5, 'z2', '6.5'], [14, 'z4', '']], 4, 14, v.a, `A1c ${nf(v.a, 1)}%`),
    verdict(v.a < 5.7 ? 'Normal.' : v.a < 6.5 ? 'Prediabetes: 5.7 to 6.4%.' : 'Diabetes: 6.5% or more.'), note('A1c shows the last **2 to 3 months**. Anything that shortens the life of the red cell (hemolysis, bleeding, HbSS) makes it falsely **low**. Then use fructosamine, which shows 2 to 3 weeks.')];
});
const ldl = () => tool('Lipid panel', [['num', 'tc', 'Total cholesterol (mg/dL)', 232, 50, 800, 1], ['num', 'hdl', 'HDL (mg/dL)', 38, 10, 150, 1], ['num', 'tg', 'Triglycerides (mg/dL)', 180, 20, 2000, 1]], v => {
  const ok = v.tg <= 400, ldl2 = v.tc - v.hdl - v.tg / 5, nonhdl = v.tc - v.hdl;
  return [big(ok ? `LDL ${nf(ldl2, 0)} mg/dL` : 'Friedewald cannot be used'),
    note(ok ? `Total - HDL - (triglycerides \u00f7 5) = ${v.tc} - ${v.hdl} - ${nf(v.tg / 5, 0)}.` : '**Triglycerides over 400.** Measure the LDL directly.'),
    mini(['Value', 'Result', 'Goal'], [['Total cholesterol', v.tc + '', 'Under 200'], ['HDL', v.hdl + '', '60 or more protects, under 40 is low'], ['Triglycerides', v.tg + '', 'Under 150'], ['Non-HDL', nf(nonhdl, 0) + '', 'Under 130'], ...(ok ? [['LDL', nf(ldl2, 0) + '', 'Under 100 is best']] : [])], r => ({ class: '' })),
    note('Fast 9 to 12 hours for triglycerides. Non-HDL needs no fasting.')];
});
function spep() {
  const P = { Normal: [55, 4, 9, 12, 16], 'Acute inflammation': [44, 7, 16, 13, 18], Cirrhosis: [38, 3, 7, 18, 34], 'Nephrotic syndrome': [30, 4, 26, 17, 9], Myeloma: [34, 3, 7, 9, 44], 'Alpha-1 antitrypsin lack': [58, 0.6, 10, 13, 16] };
  const Z = ['Albumin', 'Alpha-1', 'Alpha-2', 'Beta', 'Gamma']; let k = 'Myeloma';
  const out = h('div.out', { 'aria-live': 'polite' });
  const curve = v => { const pts = []; for (let x = 0; x <= 100; x += .5) { let y = 0; [[8, 5], [30, 5], [46, 6], [62, 7], [82, k === 'Myeloma' ? 3.4 : 11]].forEach(([c, w], i) => { y += v[i] / w * Math.exp(-(((x - c) / w) ** 2)); }); pts.push([x, y]); } return pts; };
  const up = () => { const v = P[k];
    fill(out, plot({ h: 230, x: [0, 100], y: [0, 12], xt: [], yt: [], xl: 'Albumin \u2192 alpha-1 \u2192 alpha-2 \u2192 beta \u2192 gamma', lines: [{ p: curve(v) }], label: `Protein electrophoresis: ${k}` }),
      mini(['Zone', 'Percent', 'Holds'], Z.map((z, i) => [z, pct(v[i]), ['Albumin', 'Alpha-1 antitrypsin', 'Haptoglobin, ceruloplasmin', 'Transferrin, C3, LDL', 'Antibodies'][i]])),
      md('p', { Normal: 'A tall albumin peak and a low, broad gamma.', 'Acute inflammation': 'Alpha-1 and alpha-2 rise, and albumin falls. CRP, haptoglobin and fibrinogen are acute phase proteins.', Cirrhosis: 'A **beta-gamma bridge** from extra IgA, with a low albumin.', 'Nephrotic syndrome': 'Albumin is lost in the urine, and the large **alpha-2 macroglobulin** stays behind.', Myeloma: 'A sharp **spike** in the gamma zone. Confirm with immunofixation to name it, for example IgG kappa.', 'Alpha-1 antitrypsin lack': 'The alpha-1 band is almost missing. It causes lung disease in adults and liver disease in children.' }[k]));
  };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Pattern' }, Object.keys(P).map(n => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Serum protein electrophoresis', seg, out);
}
const enzpick = () => decide('Where does the problem sit?', ['Liver cells', 'Bile ducts', 'Bone', 'Pancreas', 'Heart', 'Skeletal muscle', 'Salivary gland'], [
  ['ALT 420, AST 380, ALP 110, GGT 40.', 'Liver cells', 'The transaminases lead: hepatitis.'],
  ['ALP 540, GGT 390, bilirubin direct 6.8, ALT 60.', 'Bile ducts', 'ALP with GGT and a direct bilirubin.'],
  ['ALP 430, GGT 28, calcium normal, bone pain in an older man.', 'Bone', 'ALP without GGT.'],
  ['Lipase 1,200, amylase 800, belly pain after heavy drinking.', 'Pancreas', 'Lipase is more specific and stays up longer.'],
  ['Troponin rising, CK-MB 18%, chest pain for four hours.', 'Heart', 'Troponin is the marker.'],
  ['CK 14,000, mostly MM, myoglobin high, dark urine after a marathon.', 'Skeletal muscle', 'Rhabdomyolysis. Watch the potassium and the kidneys.'],
  ['Amylase 600, lipase normal, a swollen cheek in a child.', 'Salivary gland', 'Mumps. Amylase also comes from saliva.'],
  ['AST 210, ALT 90, GGT 320, in a heavy drinker.', 'Liver cells', 'AST more than twice ALT, with a high GGT: alcohol.'],
], 'Pair the enzymes: ALP with GGT, AST with ALT, lipase with amylase.');
function cardtime() {
  const M = [['Myoglobin', 1, 8, 24, 'c3'], ['CK-MB', 4, 18, 60, 'c2'], ['Troponin', 4, 20, 220, 'c1']];
  let hr = 6; const out = h('div.out', { 'aria-live': 'polite' });
  const up = () => { const lines = M.map(([n, s, p, e, c]) => ({ c, p: range(0, 240, 120).map(t => [t, t < s ? 1 : t < p ? 1 + 9 * (t - s) / (p - s) : Math.max(1, 10 * Math.exp(-(t - p) / ((e - p) / 2.3)))]) }));
    fill(out, plot({ h: 250, x: [0, 240], y: [0, 11], xt: [0, 48, 96, 144, 192, 240], yt: [], xl: 'Hours after the chest pain began', yl: 'Times the upper limit', lines, marks: (X, Y) => `<path class="ln thr" d="M${X(hr)} ${Y(0)}L${X(hr)} ${Y(11)}"/>`, label: 'Cardiac markers over time', fx: t => t / 24 + 'd' }),
      h('div.legendline', null, M.map(([n, , , , c]) => h('span', { class: 'k ' + c }, n))),
      mini(['Marker', 'At ' + hr + ' hours', 'Note'], M.map(([n, s, p, e]) => [n, hr < s ? 'Still normal' : hr < p ? 'Rising' : hr < e ? 'Raised' : 'Back to normal', n === 'Troponin' ? 'Stays up 7 to 14 days. The best marker' : n === 'CK-MB' ? 'Back to normal in 2 to 3 days. Useful for a **second** heart attack' : 'First to rise, but not specific'])),
      note('One troponin is not enough. Take a second after a few hours and look for a rise or a fall.'));
  };
  const sl = h('label.slide', null, h('span', null, 'Hours since the pain began ', h('b', null, String(hr))), h('input', { type: 'range', min: 0, max: 240, value: hr, oninput: e => { hr = +e.target.value; sl.querySelector('b').textContent = hr; up(); } }));
  up(); return panel('Cardiac markers over time', sl, out);
}
const tumorpick = () => decide('Which tumor marker?', ['PSA', 'CEA', 'AFP', 'hCG', 'CA 125', 'CA 19-9', 'Calcitonin', '5-HIAA'], [
  ['Prostate.', 'PSA', 'For following treatment, and for screening in some men.'],
  ['Colon cancer, and a little higher in smokers.', 'CEA', ''],
  ['Liver and testis. Also raised in a fetus with an open spine.', 'AFP', 'Low in Down syndrome.'],
  ['Pregnancy, and tumors of the placenta or the testis.', 'hCG', 'The test finds the beta chain.'],
  ['Ovary.', 'CA 125', 'Also raised in endometriosis and pregnancy.'],
  ['Pancreas.', 'CA 19-9', ''],
  ['Medullary cancer of the thyroid.', 'Calcitonin', ''],
  ['Carcinoid tumor, measured in a 24-hour urine.', '5-HIAA', 'Avoid bananas and walnuts before the collection.'],
], 'Most markers follow a known cancer. They are not for finding one.');
const bunpick = () => decide('Where is the problem?', ['Before the kidney', 'In the kidney', 'After the kidney', 'Liver failure'], [
  ['BUN 52, creatinine 1.1, dry mouth, low blood pressure.', 'Before the kidney', 'A ratio over 20 with a normal creatinine: too little blood reaches the kidney.'],
  ['BUN 68, creatinine 6.4, both rising over weeks.', 'In the kidney', 'A ratio of 10 to 20 with both high.'],
  ['BUN 70, creatinine 3.1, an older man who cannot pass urine.', 'After the kidney', 'A blockage: prostate, stone or tumor.'],
  ['BUN 4, ammonia 180, confusion, albumin 2.1.', 'Liver failure', 'The liver makes urea. When it fails, BUN falls and ammonia rises.'],
  ['BUN 48, creatinine 1.0, after vomiting blood.', 'Before the kidney', 'Blood in the gut is protein, which raises the BUN.'],
], 'Work out the ratio first: BUN divided by creatinine.');
const crcl = () => tool('Creatinine clearance', [['num', 'u', 'Urine creatinine (mg/dL)', 98, 1, 500, .1], ['num', 'v', 'Volume in 24 hours (mL)', 1440, 100, 6000, 10], ['num', 'p', 'Serum creatinine (mg/dL)', 1.4, .2, 15, .01], ['num', 'a', 'Body surface (m\u00b2)', 1.73, .4, 2.6, .01]], v => {
  const mlmin = v.v / 1440, raw = v.u * mlmin / v.p, corr = raw * 1.73 / v.a;
  return [big(`${nf(corr, 0)} mL/min`), note(`(U \u00d7 V \u00f7 P) \u00d7 (1.73 \u00f7 body surface) = (${nf(v.u, 1)} \u00d7 ${nf(mlmin, 2)} \u00f7 ${nf(v.p, 2)}) \u00d7 (1.73 \u00f7 ${nf(v.a, 2)}). **V must be mL per minute**: ${nf(v.v, 0)} mL \u00f7 1,440.`),
    verdict(corr >= 90 ? 'Normal, about 90 to 130 mL/min.' : corr >= 60 ? 'Mildly reduced.' : corr >= 30 ? 'Moderately reduced.' : corr >= 15 ? 'Severely reduced.' : 'Kidney failure.'),
    note('The most common error is an incomplete collection. Throw away the first morning urine, collect everything after it, and add the first one of the next day.')];
});
const bilipick = () => decide('Which kind of jaundice?', ['Hemolysis, before the liver', 'Hepatitis, in the liver', 'A blocked duct, after the liver', 'Gilbert syndrome', 'Newborn jaundice'], [
  ['Total 5.2, direct 0.4, retic 11%, haptoglobin low, urine bilirubin negative.', 'Hemolysis, before the liver', 'Indirect bilirubin cannot reach the urine.'],
  ['Total 9.1, direct 5.4, ALT 680, urine bilirubin positive.', 'Hepatitis, in the liver', 'Both kinds rise, and the transaminases lead.'],
  ['Total 11, direct 9.4, ALP 520, pale stool, dark urine.', 'A blocked duct, after the liver', 'Nothing reaches the bowel, so there is no urobilinogen.'],
  ['Total 2.4, direct 0.3, everything else normal, worse when fasting or ill.', 'Gilbert syndrome', 'A mild enzyme lack. Harmless.'],
  ['A 3-day-old baby with a total of 14 and almost all indirect.', 'Newborn jaundice', 'The enzyme is not ready yet. Watch for kernicterus.'],
], 'Direct or indirect, and what the urine shows.');
const kpick = () => decide('Is this potassium real?', ['Real: treat it', 'False: hemolysis', 'False: the sample sat or was cold', 'False: EDTA carryover', 'False: platelets or white cells'], [
  ['Potassium 6.9, pink serum, LD 980, in a well outpatient.', 'False: hemolysis', 'Red cells are full of potassium.'],
  ['Potassium 7.2, creatinine 8.4, no urine for two days.', 'Real: treat it', 'Kidney failure. A critical value.'],
  ['Potassium 6.4 from a tube that went to the lab in the refrigerator overnight.', 'False: the sample sat or was cold', 'Cold stops the pump that keeps potassium inside the cell.'],
  ['Potassium 8.8 **and** calcium 5.0 in a patient who feels fine.', 'False: EDTA carryover', 'EDTA raises potassium and takes the calcium away.'],
  ['Serum potassium 6.1, plasma potassium 4.2, platelets 1,100.', 'False: platelets or white cells', 'Platelets release potassium when the sample clots. Use plasma.'],
  ['Potassium 2.6 after days of vomiting, with a metabolic alkalosis.', 'Real: treat it', 'A critical low value.'],
], 'Look at the serum, the other results and the patient before you call.');
const gapcalc = () => tool('Anion gap and osmolality', [['num', 'na', 'Sodium (mmol/L)', 138, 100, 180, 1], ['num', 'cl', 'Chloride (mmol/L)', 98, 60, 130, 1], ['num', 'co2', 'Bicarbonate (mmol/L)', 12, 2, 50, 1], ['num', 'glu', 'Glucose (mg/dL)', 420, 20, 1500, 1], ['num', 'bun', 'BUN (mg/dL)', 28, 2, 200, 1], ['num', 'mos', 'Measured osmolality (mOsm/kg)', 310, 200, 450, 1]], v => {
  const gap = v.na - (v.cl + v.co2), calc = 2 * v.na + v.glu / 18 + v.bun / 2.8, og = v.mos - calc;
  return [mini(['Number', 'Value', 'Normal'], [['Anion gap', nf(gap, 0), '7 to 16'], ['Calculated osmolality', nf(calc, 0), '275 to 295'], ['Osmolal gap', nf(og, 0), 'Under 10']], r => ({ class: '' })),
    verdict(gap > 16 ? '**A high anion gap.** MUDPILES: methanol, uremia, diabetic ketoacidosis, propylene glycol, iron or isoniazid, lactic acid, ethylene glycol, salicylates.' : gap < 7 ? 'A low gap. Think of a low albumin, myeloma, or a laboratory error.' : 'A normal gap. An acidosis with a normal gap comes from diarrhea or the kidney tubules, with a high chloride.'),
    og > 10 ? note('**The osmolal gap is high.** Something unmeasured is in the blood: methanol, ethylene glycol, isopropanol or ethanol.') : note('Calculated osmolality = 2 \u00d7 Na + glucose \u00f7 18 + BUN \u00f7 2.8.')];
});
function abg() {
  const C = { Normal: [7.40, 40, 24], 'Respiratory acidosis': [7.26, 62, 27], 'Respiratory alkalosis': [7.52, 26, 21], 'Metabolic acidosis': [7.22, 28, 11], 'Metabolic alkalosis': [7.52, 48, 38], 'Fully compensated': [7.37, 60, 34] };
  let k = 'Respiratory acidosis'; const out = h('div.out', { 'aria-live': 'polite' });
  const read = ([ph, co2, hco3]) => { const acid = ph < 7.35, alk = ph > 7.45, resp = co2 > 45 === acid && co2 !== 40;
    const prim = Math.abs(co2 - 40) / 5 > Math.abs(hco3 - 24) / 3 ? 'respiratory' : 'metabolic';
    const comp = prim === 'respiratory' ? (hco3 > 26 || hco3 < 22) : (co2 > 45 || co2 < 35);
    const name = !acid && !alk ? (comp ? 'Normal pH, with compensation: fully compensated' : 'Normal') : `${prim === 'respiratory' ? 'Respiratory' : 'Metabolic'} ${acid ? 'acidosis' : 'alkalosis'}${comp ? ', partly compensated' : ', not compensated'}`;
    return name; };
  const up = () => { const v = C[k];
    fill(out, mini(['Test', 'Value', 'Normal'], [['pH', nf(v[0], 2), '7.35 to 7.45'], ['pCO2', nf(v[1], 0) + ' mmHg', '35 to 45'], ['HCO3', nf(v[2], 0) + ' mmol/L', '22 to 26']], r => ({ class: '' })),
      big(read(v)),
      md('p', '**Step 1:** is the pH acid or alkaline? **Step 2:** does pCO2 or HCO3 explain it? **Step 3:** is the other one moving to help?'),
      md('p', { Normal: 'Everything is in range.', 'Respiratory acidosis': 'CO2 is kept in: COPD, too much opioid, a weak chest. Bicarbonate rises over days to help.', 'Respiratory alkalosis': 'CO2 is blown off: panic, pain, fever, high altitude.', 'Metabolic acidosis': 'Bicarbonate is used up or lost: ketoacidosis, lactic acid, diarrhea, kidney failure. Breathing speeds up to blow off CO2.', 'Metabolic alkalosis': 'Acid is lost: vomiting, diuretics. Breathing slows a little.', 'Fully compensated': 'The pH is back inside the range, and both numbers are far from normal. Ask which one would have moved the pH **this** way.' }[k], { class: 'minor' }));
  };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Result' }, Object.keys(C).map(n => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Read a blood gas', h('p.minor', null, 'ROME: respiratory opposite, metabolic equal.'), seg, out);
}
const gaserror = () => decide('What did the sample do to the result?', ['pO2 falsely high', 'pCO2 falsely low', 'pH falsely low', 'Everything diluted'], [
  ['An air bubble was left in the syringe for ten minutes.', 'pCO2 falsely low', 'Air has almost no CO2, so it washes out. The pH then reads high and the pO2 moves toward 150.'],
  ['The syringe sat warm on the bench for 45 minutes.', 'pH falsely low', 'The cells go on using oxygen and making acid. pO2 falls as well.'],
  ['The syringe was filled with liquid heparin up to the 1 mL mark for a 2 mL sample.', 'Everything diluted', 'Use a dry heparin syringe, or expel the liquid.'],
  ['A bubble was shaken through the sample before running it.', 'pO2 falsely high', 'Room air is about 150 mmHg of oxygen, which pulls a venous or normal sample up.'],
], 'Air, time and heparin are the three sample errors.');
const calcium = () => tool('Calcium', [['num', 'ca', 'Total calcium (mg/dL)', 7.6, 4, 16, .1], ['num', 'alb', 'Albumin (g/dL)', 2.2, .5, 6, .1]], v => {
  const c = v.ca + .8 * (4 - v.alb);
  return [big(`${nf(c, 1)} mg/dL corrected`), note(`Calcium + 0.8 \u00d7 (4 - albumin) = ${nf(v.ca, 1)} + 0.8 \u00d7 (4 - ${nf(v.alb, 1)}). Normal total is 8.6 to 10.2.`),
    verdict(c < 8.6 ? 'Still low after correcting. Look for low PTH, low vitamin D or kidney disease.' : c > 10.2 ? 'High: think of hyperparathyroidism or cancer.' : v.ca < 8.6 ? 'The **total** was low only because the albumin is low. The ionized calcium is probably normal.' : 'Normal.'),
    note('About half of the calcium is ionized and active. Measure the ionized calcium with no air in the sample, because losing CO2 raises the pH and lowers it.')];
});
const tibc = () => tool('Iron studies', [['num', 'fe', 'Serum iron (\u00b5g/dL)', 28, 5, 400, 1], ['num', 'uibc', 'UIBC (\u00b5g/dL)', 392, 10, 600, 1], ['num', 'fer', 'Ferritin (ng/mL)', 7, 1, 3000, 1]], v => {
  const tibc2 = v.fe + v.uibc, sat = v.fe / tibc2 * 100;
  const dx = v.fer < 15 ? 'Iron deficiency' : sat > 45 && v.fer > 300 ? 'Iron overload: think of hemochromatosis' : sat < 20 && v.fer > 100 ? 'Anemia of chronic disease' : sat < 20 ? 'Low iron supply' : 'Within the usual range';
  return [mini(['Number', 'Value', 'Normal'], [['TIBC', nf(tibc2, 0) + ' \u00b5g/dL', '250 to 425'], ['Saturation', pct(sat), '20 to 50%'], ['Ferritin', nf(v.fer, 0) + ' ng/mL', '20 to 250']], r => ({ class: '' })),
    big(dx), note('TIBC = iron + UIBC. Saturation = iron \u00f7 TIBC \u00d7 100. Ferritin is the store, and it also rises with inflammation.')];
});
const thyroid = () => decide('Read the thyroid tests', ['Primary hypothyroid', 'Primary hyperthyroid', 'Subclinical hypothyroid', 'Secondary hypothyroid', 'Normal in pregnancy'], [
  ['TSH 18, free T4 0.5.', 'Primary hypothyroid', 'The gland fails, and the pituitary shouts. Hashimoto disease.'],
  ['TSH 0.01, free T4 3.8.', 'Primary hyperthyroid', 'Too much hormone, and the pituitary goes quiet. Graves disease.'],
  ['TSH 7.2, free T4 1.1 (normal).', 'Subclinical hypothyroid', 'A raised TSH with a normal free T4.'],
  ['TSH 0.3, free T4 0.4, after surgery on the pituitary.', 'Secondary hypothyroid', 'Both are low, because the boss has gone.'],
  ['Total T4 high, free T4 normal, TSH normal, in the second trimester.', 'Normal in pregnancy', 'Estrogen raises the carrier protein, so the total rises and the free part stays normal.'],
], 'Start with the TSH, and read the free T4 beside it.');
const adrenal = () => decide('Which adrenal problem?', ['Cushing syndrome', 'Addison disease', 'Conn syndrome', 'Pheochromocytoma'], [
  ['Cortisol high at midnight, no fall after dexamethasone, high glucose, thin skin.', 'Cushing syndrome', 'Too much cortisol, and the daily rhythm is lost.'],
  ['Sodium 126, potassium 6.0, low blood pressure, no rise of cortisol after ACTH.', 'Addison disease', 'Too little cortisol and aldosterone.'],
  ['Sodium 148, potassium 2.8, high blood pressure, aldosterone high, renin low.', 'Conn syndrome', 'Too much aldosterone from the cortex.'],
  ['Attacks of headache and very high blood pressure, plasma metanephrines high.', 'Pheochromocytoma', 'The medulla makes too much adrenaline.'],
], 'Sodium and potassium point to aldosterone. Rhythm and suppression point to cortisol.');
const tdm = () => tool('Peak, trough and steady state', [['num', 'hl', 'Half-life (hours)', 8, .5, 120, .5], ['num', 'iv', 'Hours between doses', 8, 1, 48, 1], ['seg', 'k', 'When was it drawn?', [['tr', 'Just before the next dose'], ['pk', '1 hour after the dose'], ['mid', 'Halfway between doses']]]], v => {
  const ss = v.hl * 5, when = { tr: 'Trough: the lowest level. This is what most drugs are followed by.', pk: 'Peak: taken 30 minutes after an IV dose ends, or 1 to 2 hours after a tablet.', mid: 'A random level. Hard to read, because the right range belongs to a peak or a trough.' }[v.k];
  return [big(`Steady state after about ${nf(ss, 0)} hours`), note(`About **5 half-lives**: 5 \u00d7 ${nf(v.hl, 1)}. That is after about ${nf(ss / v.iv, 1)} doses.`), verdict(when),
    note('Digoxin is drawn 8 hours after the dose, and lithium 12 hours after. Only the **free** drug works, so a low albumin can hide a toxic free phenytoin level.')];
});
const toxpick = () => decide('Which poison?', ['Methanol', 'Ethylene glycol', 'Isopropanol', 'Salicylate', 'Acetaminophen', 'Carbon monoxide', 'Organophosphate'], [
  ['High anion gap, high osmolal gap, blindness.', 'Methanol', 'It becomes formic acid.'],
  ['High anion gap, high osmolal gap, oxalate crystals in the urine, kidney failure.', 'Ethylene glycol', 'Antifreeze. It becomes oxalic acid.'],
  ['High osmolal gap, ketones, but a **normal** anion gap and no acidosis.', 'Isopropanol', 'It becomes acetone.'],
  ['First a respiratory alkalosis, then a metabolic acidosis, with ringing in the ears.', 'Salicylate', 'Aspirin. A mixed picture.'],
  ['Normal at first, then liver failure after two days. The level is read on a nomogram.', 'Acetaminophen', 'Draw the level 4 hours or more after the dose. The antidote is N-acetylcysteine.'],
  ['Cherry-red skin, a normal pulse oximeter, after a house fire.', 'Carbon monoxide', 'Co-oximetry shows it.'],
  ['Low cholinesterase, small pupils, after work on a farm.', 'Organophosphate', 'An insecticide.'],
], 'Use the anion gap and the osmolal gap together.');

// ---------- unit 6 and 7: blood bank and immunology ----------
const GRADE = ['0', '1+', '2+', '3+', '4+'];
function abogrid() {
  const TYPES = { O: [0, 0, 4, 4], A: [4, 0, 0, 4], B: [0, 4, 4, 0], AB: [4, 4, 0, 0] };
  let t = 'A'; const out = h('div.out', { 'aria-live': 'polite' });
  const cellart = g => `<svg viewBox="0 0 60 44" class="tubepic" role="img" aria-label="${GRADE[g]}"><rect class="well" x="4" y="4" width="52" height="36" rx="18"/>${g === 0 ? Array.from({ length: 14 }, (_, i) => { const q = rng(i + 2); return `<circle class="rc" cx="${(10 + q() * 40).toFixed(0)}" cy="${(12 + q() * 20).toFixed(0)}" r="2.4"/>`; }).join('') : g === 4 ? '<circle class="clump" cx="30" cy="22" r="12"/>' : Array.from({ length: 6 - g }, (_, i) => `<circle class="clump" cx="${16 + i * 9}" cy="${16 + (i % 2) * 10}" r="${2 + g}"/>`).join('')}</svg>`;
  const up = () => { const v = TYPES[t];
    fill(out, h('div.abogrid', null, [['Anti-A', v[0]], ['Anti-B', v[1]], ['A1 cells', v[2]], ['B cells', v[3]]].map(([n, g], i) => h('div', { class: i < 2 ? 'fwd' : 'rev' }, h('p.minor', null, i === 0 ? 'Forward: patient cells' : i === 2 ? 'Reverse: patient plasma' : ''), h('b', null, n), svg(cellart(g)), h('span', null, GRADE[g])))),
      big(`Type ${t}`), md('p', `**Forward:** the cells carry ${t === 'O' ? 'neither A nor B' : t === 'AB' ? 'both A and B' : 'the ' + t + ' antigen'}. **Reverse:** the plasma holds ${t === 'O' ? 'anti-A and anti-B' : t === 'AB' ? 'neither antibody' : 'anti-' + (t === 'A' ? 'B' : 'A')}. The two sides are mirror images.`));
  };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Blood type' }, Object.keys(TYPES).map(n => h('button', { type: 'button', 'aria-pressed': String(n === t), onclick: e => { t = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Forward and reverse typing', seg, out);
}
const punnett = () => tool('ABO inheritance', [['pick', 'm', 'One parent', [['AA', 'A (AA)'], ['AO', 'A (AO)'], ['BB', 'B (BB)'], ['BO', 'B (BO)'], ['AB', 'AB'], ['OO', 'O (OO)']]], ['pick', 'f', 'The other parent', [['OO', 'O (OO)'], ['AO', 'A (AO)'], ['BO', 'B (BO)'], ['AB', 'AB'], ['AA', 'A (AA)'], ['BB', 'B (BB)']]]], v => {
  const a = v.m.split(''), b = v.f.split(''), kids = {};
  for (const x of a) for (const y of b) { const g = [x, y].sort().join(''), t = g === 'OO' ? 'O' : g === 'AB' ? 'AB' : g.includes('A') ? 'A' : 'B'; kids[t] = (kids[t] || 0) + 25; }
  return [mini(['Type of the child', 'Chance'], Object.entries(kids).sort().map(([k, p]) => [k, p + '%'])),
    note('A and B are **codominant**, and O is silent. Two type O parents can have only type O children.'),
    kids.O ? null : note('No type O child is possible from this pair.')].filter(Boolean);
}, 'Each parent gives one gene.');
const abodisc = () => decide('Why do the front and the back disagree?', ['A newborn or an old patient', 'A subgroup with anti-A1', 'A cold autoantibody', 'Acquired B', 'Rouleaux', 'Recently transfused'], [
  ['Forward A, reverse shows 1+ with A1 cells and 4+ with B cells.', 'A subgroup with anti-A1', 'Test with Dolichos biflorus and A2 cells.'],
  ['Forward O, the reverse shows nothing at all, in a 2-day-old baby.', 'A newborn or an old patient', 'Babies make almost no ABO antibodies. Do not reverse-type them.'],
  ['Forward O, the reverse shows 2+ with A1, B **and** the autocontrol, at room temperature.', 'A cold autoantibody', 'Warm the cells and plasma to 37 \u00b0C, or wash with warm saline.'],
  ['A known type A patient with bowel cancer now types as AB in the forward test only.', 'Acquired B', 'A bacterial enzyme changes the A antigen. Wash the cells, and use another anti-B.'],
  ['Everything reacts weakly in the reverse, and the clumps fall apart in saline. Total protein is 11.',  'Rouleaux', 'Saline replacement makes rouleaux disappear.'],
  ['Mixed field in the forward test, two days after four units of blood.', 'Recently transfused', 'Two populations of cells. Check the history.'],
], 'Decide whether the odd reaction is in the front or in the back.');
function rhnotation() {
  const H = { R1: 'DCe', R2: 'DcE', R0: 'Dce', Rz: 'DCE', r: 'dce', "r'": 'dCe', "r''": 'dcE', ry: 'dCE' };
  let a = 'R1', b = 'r'; const out = h('div.out', { 'aria-live': 'polite' });
  const up = () => { const ag = new Set((H[a] + H[b]).split('').filter(x => x !== 'd'));
    fill(out, big(`${a}${b} = ${H[a]}/${H[b]}`),
      mini(['Antigen', 'Present?'], ['D', 'C', 'E', 'c', 'e'].map(x => [x, ag.has(x) ? 'Yes' : 'No']), r => ({ class: r[1] === 'Yes' ? 'ok' : '' })),
      md('p', `The patient is **D ${ag.has('D') ? 'positive' : 'negative'}**. Antibodies that could still be made against Rh: ${['D', 'C', 'E', 'c', 'e'].filter(x => !ag.has(x)).map(x => 'anti-' + x).join(', ') || 'none in this system'}.`),
      note('R means D is there. 1 or \u2032 means C. 2 or \u2033 means E. No number means c and e only.'));
  };
  const seg = (lab, cur, set) => { const g = h('div.seg', { role: 'group', 'aria-label': lab }, Object.keys(H).map(n => h('button', { type: 'button', 'aria-pressed': String(n === cur), onclick: e => { set(n); [...g.children].forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget))); up(); } }, n))); return h('div.field', null, h('p.flabel', null, lab), g); };
  up(); return panel('Rh in two languages', seg('First haplotype', a, v => a = v), seg('Second haplotype', b, v => b = v), out);
}
const rhpick = () => decide('What does the Rh result mean?', ['D positive', 'D negative', 'Weak D: test further', 'The test is not valid', 'Partial D'], [
  ['Anti-D 4+ at immediate spin.', 'D positive', 'No further testing is needed.'],
  ['Anti-D 0, control 0, and the weak D test is also negative.', 'D negative', 'A D-negative woman of childbearing age gets D-negative blood.'],
  ['Anti-D 0 at immediate spin in a **donor** unit.', 'Weak D: test further', 'Donors must have the weak D test. A weak D donor unit is labeled D positive.'],
  ['Anti-D 2+ and the Rh control 2+.', 'The test is not valid', 'Often a positive DAT. Use another method.'],
  ['A D-positive woman who has made anti-D after her pregnancy.', 'Partial D', 'Part of the D antigen is missing, so she can make anti-D against the rest.'],
], 'Always read the control beside the result.');
const bgspick = () => decide('Which antibody fits?', ['Anti-K', 'Anti-Jk(a)', 'Anti-Fy(a)', 'Anti-M', 'Anti-Le(a)', 'Anti-I'], [
  ['Reacts only in the AHG phase, enzymes do not change it, and the patient was transfused last year.', 'Anti-K', 'Kell is not touched by enzymes.'],
  ['A delayed hemolytic reaction a week after transfusion. The antibody faded, and shows dosage.', 'Anti-Jk(a)', 'Kidd antibodies disappear and come back fast.'],
  ['Reacts in AHG, and the reaction disappears after the cells are treated with ficin.', 'Anti-Fy(a)', 'Enzymes destroy Duffy and MNS.'],
  ['Reacts at room temperature, is gone at 37 \u00b0C, and ficin destroys it. The patient is well.', 'Anti-M', 'A cold antibody that enzymes destroy.'],
  ['Reacts at room temperature, and saliva from a secretor neutralizes it.', 'Anti-Le(a)', 'Lewis is made in plasma and sticks to the cells.'],
  ['Clumps all cells in the cold after *Mycoplasma* pneumonia.', 'Anti-I', 'Adults have I, and babies have i.'],
], 'Use the phase, the enzymes, and what the patient has been through.');
// Eleven type O cells with real Rh haplotypes. Pairs such as Jka and Jkb show whether a cell has a double dose.
const AGS = ['D', 'C', 'E', 'c', 'e', 'K', 'k', 'Fya', 'Fyb', 'Jka', 'Jkb', 'Lea', 'Leb', 'P1', 'M', 'N', 'S', 's'];
const PC = [['R1R1', 'D C e k Fya Jka Leb P1 M S'], ['R1R1', 'D C e K k Fyb Jkb Lea P1 M N s'], ['R2R2', 'D E c k Fya Fyb Jka Jkb Leb N s'], ['R0r', 'D c e k Jka P1 M N S s'], ["r'r", 'C c e k Fya Jkb Lea P1 N S s'], ["r''r", 'E c e k Fyb Jka Jkb Leb M s'], ['rr', 'c e K k Fya Fyb Jka Leb P1 M N S'], ['rr', 'c e k Fya Jkb Leb P1 N s'], ['rr', 'c e k Fyb Jka Lea M S s'], ['rr', 'c e k Fyb Jkb Leb P1 N S'], ['R1r', 'D C c e k Fya Fyb Jka Jkb Leb P1 M N s']].map(([rh, a]) => ({ rh, a: new Set(a.split(' ')) }));
const TWIN = { C: 'c', c: 'C', E: 'e', e: 'E', K: 'k', k: 'K', Fya: 'Fyb', Fyb: 'Fya', Jka: 'Jkb', Jkb: 'Jka', M: 'N', N: 'M', S: 's', s: 'S' };
const ABS = { D: ['w', 2, 0, 'Rh: IgG, stronger with ficin.'], E: ['w', 2, 1, 'Rh: IgG, stronger with ficin. Look for anti-c as well.'], c: ['w', 2, 1, 'Rh: IgG, stronger with ficin.'], K: ['g', 2, 0, 'Kell: IgG, and ficin does not change it.'], Fya: ['d', 2, 1, 'Duffy: IgG, and ficin destroys the antigen.'], Fyb: ['d', 2, 1, 'Duffy: IgG, and ficin destroys the antigen.'], Jka: ['w', 1, 1, 'Kidd: IgG, weak, often seen only with a double dose, and stronger with ficin.'], Jkb: ['w', 1, 1, 'Kidd: IgG, weak, often seen only with a double dose, and stronger with ficin.'], S: ['d', 2, 1, 'MNS: S is IgG, and ficin weakens or destroys it.'], M: ['c', 0, 1, 'MNS: a cold IgM, and ficin destroys the antigen.'], Lea: ['cw', 1, 0, 'Lewis: a cold IgM, and stronger with ficin.'] };
export const panelCheck = () => Object.keys(ABS).map(t => { const non = PC.filter(c => !c.a.has(t)); return [t, AGS.filter(a => !non.some(c => c.a.has(a))), PC.filter(c => c.a.has(t)).length, non.length]; }); // what is left after ruling out
function panelW() {
  let target, last, crossed, over; const table = h('div.tablewrap', { tabindex: 0, role: 'region', 'aria-label': 'Antibody panel' }), msg = h('div.fb', { 'aria-live': 'polite' }), foot = h('div');
  const name = a => 'anti-' + a.replace(/^(Fy|Jk|Le)([ab])$/, '$1($2)'), cap = s => s[0].toUpperCase() + s.slice(1), dbl = (c, a) => c.a.has(a) && (!TWIN[a] || !c.a.has(TWIN[a]));
  const read = c => { const [k, ahg, dose] = ABS[target], has = c.a.has(target), two = dbl(c, target), cold = k[0] === 'c'; if (!has) return [0, 0, 0]; const g = ahg + (dose && two ? 1 : 0); return [cold ? (dose && !two ? 1 : 2) : 0, cold ? 0 : g, k === 'd' || (cold && k !== 'cw') ? 0 : k === 'g' ? g : Math.min(4, (cold ? 2 : g) + 1)]; };
  const make = () => { do target = shuffle(Object.keys(ABS))[0]; while (target === last); last = target; crossed = new Set(); over = false; msg.className = 'fb'; fill(msg, 'Find a cell that does not react. Cross out each antigen that it carries: tap the name on top.'); draw(); };
  const tap = a => { if (over) return; if (crossed.has(a)) { crossed.delete(a); return draw(); }
    const non = PC.map((c, i) => [c, i + 1, read(c)]).filter(([c, , r]) => r[0] + r[1] === 0 && c.a.has(a)); msg.className = 'fb ' + (non.length ? 'good' : 'bad');
    if (!non.length) { buzz('bad'); fill(msg, h('strong', null, 'You cannot rule it out. '), `Every cell with ${a} reacted.`); return; }
    const two = non.find(([c]) => dbl(c, a)); crossed.add(a); buzz('light'); fill(msg, h('strong', null, `${a} is out. `), two ? `Cell ${two[1]} carries ${a} and does not react.` : `Cell ${non[0][1]} carries ${a} and does not react. It has only a single dose, so a careful technician would want one more cell.`); draw(); };
  const answer = a => { over = true; const ok = a === target; buzz(ok ? 'good' : 'bad'); msg.className = 'fb ' + (ok ? 'good' : 'bad'); const pos = PC.filter(c => c.a.has(target)).length;
    fill(msg, h('strong', null, ok ? `Right: ${name(target)}. ` : `No, it is ${name(target)}. `), `${ABS[target][3]} ${plural(pos, 'cell')} with the antigen react${pos === 1 ? 's' : ''}, and ${11 - pos} without it do not. ${ABS[target][2] ? 'Look at the strengths: cells with a double dose react more. ' : ''}Last step: the patient's own cells must be negative for ${target}.`); draw(); };
  const draw = () => {
    const left = AGS.filter(a => !crossed.has(a)), g = n => n ? n + '+' : '0';
    fill(table, h('table.mini.antigram', null, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Cell'), ['Spin', 'AHG', 'Ficin'].map(t => h('th.rx', { scope: 'col' }, t)), AGS.map(a => h('th', { scope: 'col', class: crossed.has(a) ? 'crossed' : '' }, h('button.agb', { type: 'button', 'aria-pressed': String(crossed.has(a)), 'aria-label': `Rule out ${a}`, onclick: () => tap(a) }, a))))),
      h('tbody', null, PC.map((c, i) => { const r = read(c), re = r[0] + r[1] > 0; return h('tr', { class: re ? 'hot' : '' }, h('th', { scope: 'row' }, `${i + 1} `, h('small', null, c.rh)), r.map(x => h('td.rx', { class: x ? 'pos' : '' }, g(x))), AGS.map(a => h('td', { class: (crossed.has(a) ? 'crossed ' : '') + (c.a.has(a) ? 'has' : '') }, c.a.has(a) ? '+' : '0'))); }), h('tr', null, h('th', { scope: 'row' }, 'Own cells'), [0, 0, 0].map(() => h('td.rx', null, '0')), AGS.map(() => h('td'))))));
    fill(foot, over ? h('div.row', null, h('button.btn', { type: 'button', onclick: make }, 'Another patient')) : left.length > 6 ? h('p.minor', null, `${left.length} antigens are still possible. You can name the antibody when six or fewer are left.`) : [h('p.flabel', null, 'Which antibody is it?'), h('div.picks', null, left.map(a => h('button.pickb', { type: 'button', onclick: () => answer(a) }, cap(name(a)))))]);
  };
  make(); return panel('Work an antibody panel', h('p.minor', null, 'A new patient every time. Reactions are graded from 0 to 4+. AHG is the antiglobulin phase at 37 °C, and the third column is the same after ficin.'), table, msg, foot);
}
const reagentpick = () => decide('Which reagent or technique?', ['Ficin or papain', 'DTT', 'LISS', 'PEG', '22% albumin', 'Saline replacement', 'Check cells'], [
  ['Make Kidd and Rh antibodies react more strongly, and destroy Duffy and MNS.', 'Ficin or papain', 'Enzymes.'],
  ['Get rid of the reaction caused by daratumumab, and destroy Kell at the same time.', 'DTT', 'Then give K-negative blood.'],
  ['Shorten the incubation to 10 to 15 minutes by lowering the salt.', 'LISS', 'Low ionic strength solution.'],
  ['Take water out of the mixture, and read it with anti-IgG only.', 'PEG', ''],
  ['Bring the cells closer together so that IgG can bridge them.', '22% albumin', ''],
  ['Make rouleaux disappear while real clumps stay.', 'Saline replacement', ''],
  ['Prove that a negative antiglobulin test really was valid.', 'Check cells', 'They must react. If they do not, repeat the test.'],
], 'Each one solves one problem.');
const compat = () => tool('Who can get what?', [['seg', 'p', 'The patient is', [['O', 'O'], ['A', 'A'], ['B', 'B'], ['AB', 'AB']]], ['seg', 'c', 'Component', [['rbc', 'Red cells'], ['ffp', 'Plasma'], ['plt', 'Platelets']]]], v => {
  const RB = { O: ['O'], A: ['A', 'O'], B: ['B', 'O'], AB: ['AB', 'A', 'B', 'O'] }, PL = { O: ['O', 'A', 'B', 'AB'], A: ['A', 'AB'], B: ['B', 'AB'], AB: ['AB'] };
  const ok = v.c === 'rbc' ? RB[v.p] : v.c === 'ffp' ? PL[v.p] : ['O', 'A', 'B', 'AB'];
  return [h('div.picks', null, ['O', 'A', 'B', 'AB'].map(t => h('span', { class: 'pickb ' + (ok.includes(t) ? 'good' : 'bad') }, t))),
    big(`${v.c === 'rbc' ? 'Red cells' : v.c === 'ffp' ? 'Plasma' : 'Platelets'}: ${ok.join(', ')}`),
    note(v.c === 'rbc' ? 'Red cells must lack the antigen that the patient has an antibody against. **O is the universal red cell donor.**' : v.c === 'ffp' ? 'Plasma must lack the antibody that would attack the patient\u2019s cells. **AB is the universal plasma donor.** Plasma needs no Rh match.' : 'Platelets are given with little plasma, so ABO is preferred but not required. Rh-negative girls and women should get Rh-negative platelets when possible.')];
});
const unitcalc = () => tool('How many units must you test?', [['num', 'need', 'Units needed', 2, 1, 20, 1], ['check', 'k', 'Anti-K: 91% are negative', true], ['check', 'jka', 'Anti-Jk(a): 23% are negative', false], ['check', 'e', 'Anti-E: 71% are negative', false], ['check', 'fya', 'Anti-Fy(a): 34% are negative', false]], v => {
  const F = [[v.k, .91, 'K'], [v.jka, .23, 'Jk(a)'], [v.e, .71, 'E'], [v.fya, .34, 'Fy(a)']].filter(x => x[0]);
  if (!F.length) return [note('Choose at least one antibody.')];
  const f = F.reduce((a, x) => a * x[1], 1), n = Math.ceil(v.need / f);
  return [big(`Test about ${n} units`), note(`${v.need} \u00f7 (${F.map(x => x[1]).join(' \u00d7 ')}) = ${nf(v.need / f, 1)}, so round up to ${n}.`),
    note(`Only about ${pct(f * 100)} of random donors lack ${F.map(x => x[2]).join(' and ')}.${F.length > 1 ? ' For several antibodies, **multiply** the fractions.' : ''}`)];
});
const datiat = () => decide('DAT or IAT?', ['DAT', 'IAT'], [
  ['A baby with jaundice, whose mother is O and D negative.', 'DAT', 'The antibody is already on the baby\u2019s cells.'],
  ['The antibody screen on a patient before surgery.', 'IAT', 'You add plasma to reagent cells in the tube.'],
  ['Checking a suspected transfusion reaction.', 'DAT', 'Is something coating the cells now?'],
  ['An antiglobulin crossmatch.', 'IAT', 'Patient plasma with donor cells.'],
  ['Working out whether a patient with anemia has an autoantibody.', 'DAT', ''],
  ['A weak D test on a D-negative looking donor unit.', 'IAT', 'Reagent anti-D is added and then antiglobulin.'],
], 'Direct: already on the cell in the body. Indirect: you put them together in the tube.');
const aihapick = () => decide('Which kind of immune hemolysis?', ['Warm autoimmune', 'Cold agglutinin disease', 'Paroxysmal cold hemoglobinuria', 'Drug-induced', 'A delayed transfusion reaction'], [
  ['DAT IgG positive, spherocytes, in a patient with lupus.', 'Warm autoimmune', 'IgG works at 37 \u00b0C and the spleen removes the cells.'],
  ['DAT C3 only, clumping on the slide at room temperature, after *Mycoplasma*.', 'Cold agglutinin disease', 'Anti-I, IgM.'],
  ['A child after a virus, with dark urine in the cold, and a two-phase antibody against P.', 'Paroxysmal cold hemoglobinuria', 'The Donath-Landsteiner test.'],
  ['DAT positive two weeks after starting cefotetan, with falling hemoglobin.', 'Drug-induced', 'Cefotetan, ceftriaxone and piperacillin are the common ones today.'],
  ['DAT positive mixed field 8 days after transfusion, eluate shows anti-Jk(a).', 'A delayed transfusion reaction', 'The antibody came back after a new contact.'],
], 'Read the DAT, the temperature and the history together.');
const rhig = () => tool('How much RhIG?', [['num', 'f', 'Fetal cells on the Kleihauer-Betke (%)', 1.8, 0, 10, .1]], v => {
  const ml = v.f * 50, vials = ml / 30, rounded = Math.round(vials), n = (vials - Math.floor(vials) === .5 ? Math.ceil(vials) : rounded) + 1;
  return [big(`${plural(n, 'vial')} of 300 \u00b5g`), note(`${pct(v.f)} \u00d7 5,000 mL = ${nf(ml, 0)} mL of fetal whole blood. ${nf(ml, 0)} \u00f7 30 = ${nf(vials, 2)}. Round to the nearest whole number (0.5 rounds **up**), then **add one**.`),
    note('One 300 µg vial covers 30 mL of fetal whole blood, or 15 mL of fetal red cells. A standard dose at 28 weeks and within 72 hours of birth covers an ordinary delivery.')];
});
const donorpick = () => decide('May this person donate whole blood today?', ['Yes', 'No, not today', 'No, not for 8 weeks', 'Deferred for good'], [
  ['Hemoglobin 12.1 g/dL in a woman.', 'No, not today', 'The minimum is 12.5 for women and 13.0 for men.'],
  ['Weight 104 lb.', 'No, not today', 'The minimum is 110 lb, or 50 kg.'],
  ['A whole blood donation 30 days ago.', 'No, not for 8 weeks', '56 days between whole blood donations.'],
  ['Temperature 99.1 \u00b0F and feels well.', 'Yes', 'The limit is 99.5 \u00b0F.'],
  ['Had hepatitis B at the age of 25.', 'Deferred for good', ''],
  ['Pulse 58, a runner, feels well.', 'Yes', 'An athlete with a low, regular pulse may donate.'],
  ['Blood pressure 180 over 100.', 'No, not today', 'Above the usual limit of 180 over 100.'],
], 'Know hemoglobin, weight, time between donations and temperature.');
function storage() {
  const C = [['Red cells', '1 to 6 \u00b0C', '42 days with additive', 'Raises the hemoglobin by about 1 g/dL'], ['Platelets', '20 to 24 \u00b0C, gently moving', '5 days, up to 7', 'Raises the count by 30,000 to 60,000'], ['Fresh frozen plasma', '-18 \u00b0C or colder', '1 year. 24 hours after thawing', 'All the clotting factors'], ['Cryoprecipitate', '-18 \u00b0C or colder', '1 year. 4 to 6 hours after thawing', 'Fibrinogen, VIII, vWF, XIII'], ['Frozen red cells', '-65 \u00b0C in glycerol', '10 years. 24 hours after washing', 'Rare types'], ['Granulocytes', '20 to 24 \u00b0C, still', '24 hours', 'Severe neutropenia with infection'], ['Washed red cells', '1 to 6 \u00b0C', '24 hours', 'Severe allergy, IgA deficiency']];
  return picker('Store it properly', C.map(([n, t, k, u]) => [n, n, `**Temperature:** ${t}.\n\n**Keeps:** ${k}.\n\n**Gives:** ${u}.`]), 'Tap a component. Red cells may be out of the refrigerator for 30 minutes and still go back.');
}
const comppick = () => decide('Which component?', ['Red cells', 'Platelets', 'Fresh frozen plasma', 'Cryoprecipitate', 'Irradiated', 'Washed', 'Leukoreduced'], [
  ['Hemoglobin 6.2 with shortness of breath.', 'Red cells', 'One unit raises it by about 1 g/dL.'],
  ['Platelets 8 with bleeding gums.', 'Platelets', ''],
  ['Bleeding on warfarin, with no factor concentrate at hand.', 'Fresh frozen plasma', 'It holds all the factors.'],
  ['Fibrinogen 62 in DIC.', 'Cryoprecipitate', 'The most fibrinogen in the smallest volume.'],
  ['A bone marrow transplant patient, to prevent graft-versus-host disease.', 'Irradiated', 'It kills the donor T cells. Not a protection against CMV.'],
  ['A patient with IgA deficiency and a history of anaphylaxis.', 'Washed', 'The plasma, and the IgA in it, is removed.'],
  ['A patient who gets a fever with every transfusion.', 'Leukoreduced', 'It also lowers the risk of CMV and HLA antibodies.'],
], 'Ask what the patient is missing, and what must be taken away.');
const rxnpick = () => decide('Which transfusion reaction?', ['Acute hemolytic', 'Febrile', 'Allergic', 'Anaphylactic', 'TRALI', 'TACO', 'Septic', 'Delayed hemolytic'], [
  ['Fever, back pain and red urine ten minutes in. The plasma is pink.', 'Acute hemolytic', 'Wrong ABO until proven otherwise. Check the paperwork.'],
  ['A rise of 1.5 \u00b0C with chills, and nothing else. The DAT is negative.', 'Febrile', 'Cytokines or antibodies to white cells. Leukoreduce next time.'],
  ['Hives and itching, and the patient is otherwise well.', 'Allergic', 'Antihistamine, and the transfusion may often go on.'],
  ['Shock within minutes, **no fever**, in a patient with IgA deficiency.', 'Anaphylactic', 'Washed products from then on.'],
  ['Short of breath within 4 hours, **low** blood pressure, fever, white lungs on the x-ray.', 'TRALI', 'Donor antibodies against the patient\u2019s white cells.'],
  ['Short of breath, **high** blood pressure, high BNP, in an old patient given 3 units quickly.', 'TACO', 'Too much, too fast.'],
  ['A high fever and shock during a platelet transfusion.', 'Septic', 'Bacteria grow in platelets at room temperature.'],
  ['Hemoglobin falling 9 days later, mild jaundice, DAT positive.', 'Delayed hemolytic', 'A memory antibody such as anti-Jk(a).'],
], 'Use the timing, the fever and the blood pressure.');
const rxnlab = () => lineHunt('What does the workup show?', [['A suspected reaction', [
  ['Clerical check: the name on the tube matches the patient and the unit', 0],
  ['Post-transfusion plasma is pink; the sample before was clear', 1, 'Free hemoglobin: red cells have been destroyed inside the vessels.'],
  ['DAT positive, mixed field', 1, 'Donor cells are coated with the patient\u2019s antibody.'],
  ['Repeat ABO on the patient: type O. The unit is labeled type A', 1, '**The wrong unit was given.** This is the deadly error.'],
  ['Haptoglobin 8 mg/dL, down from 90 before', 1, 'Haptoglobin is used up catching free hemoglobin.'],
  ['Antibody screen on the pre-transfusion sample: negative', 0],
  ['Urine: red, and still red after spinning', 1, 'Hemoglobin in the urine, not red cells.'],
  ['Temperature 38.9 \u00b0C, back pain, blood pressure falling', 0],
], 'Stop the transfusion, keep the line open with saline, check the paperwork, and send a new sample, the bag and urine.']], 'Tap every result that shows hemolysis or an error.');
const igpick = () => decide('Which antibody class?', ['IgG', 'IgM', 'IgA', 'IgE', 'IgD'], [
  ['Crosses the placenta and protects the newborn.', 'IgG', '75 to 80% of the antibody in serum.'],
  ['Five units joined together, the first to appear, and the best at clumping.', 'IgM', 'It also starts complement well.'],
  ['Found in tears, saliva, breast milk and the lining of the bowel.', 'IgA', 'Two units joined, with a secretory piece.'],
  ['Sits on mast cells and causes hay fever.', 'IgE', 'Also fights parasites.'],
  ['Sits on the surface of B cells, and is barely found in serum.', 'IgD', ''],
  ['Found in a newborn\u2019s blood and proves that the **baby** was infected.', 'IgM', 'It does not cross the placenta.'],
  ['Most ABO antibodies.', 'IgM', 'They work at room temperature.'],
  ['Most Rh, Kell, Kidd and Duffy antibodies.', 'IgG', 'They need 37 \u00b0C and the antiglobulin phase.'],
], 'GAMDE is the order from most to least in serum.');
function response() {
  let sec = false; const out = h('div.out', { 'aria-live': 'polite' });
  const up = () => { const d = range(0, 28, 56);
    const igm = d.map(t => [t, 10 * Math.exp(-(((t - 9) / 4.5) ** 2))]), igg = d.map(t => [t, (sec ? 95 : 32) * (1 / (1 + Math.exp(-(t - (sec ? 5 : 14)) / (sec ? 1.3 : 2.6))))]);
    fill(out, plot({ h: 250, x: [0, 28], y: [0, 100], xt: [0, 7, 14, 21, 28], yt: [0, 25, 50, 75, 100], xl: 'Days after contact', yl: 'Antibody', lines: [{ p: igm, c: 'c3' }, { p: igg, c: 'c1' }], label: `${sec ? 'Second' : 'First'} response` }),
      h('div.legendline', null, [h('span.k.c3', null, 'IgM'), h('span.k.c1', null, 'IgG')]),
      big(sec ? 'Second response' : 'First response'),
      note(sec ? 'Faster (days, not weeks), much stronger, longer lasting, and mostly **IgG**. Memory cells do this.' : 'A lag of about a week, then **IgM** first and IgG later, and both are weak and short.'));
  };
  const b = h('label.check', null, h('input', { type: 'checkbox', onchange: e => { sec = e.target.checked; up(); } }), h('span', null, 'Show the second contact with the same antigen'));
  up(); return panel('First and second antibody response', b, out);
}
function zone() {
  let ab = 50; const out = h('div.out', { 'aria-live': 'polite' });
  const up = () => { const p = range(0, 100, 50).map(x => [x, 100 * Math.exp(-(((x - 50) / 22) ** 2))]), y = 100 * Math.exp(-((((ab - 50) / 22) ** 2)));
    const z = ab < 32 ? 'Postzone: too much antigen' : ab > 68 ? 'Prozone: too much antibody' : 'Equivalence: the best reaction';
    fill(out, plot({ h: 230, x: [0, 100], y: [0, 110], xt: [], yt: [], xl: 'Antigen \u2190 \u2192 antibody', yl: 'Visible reaction', lines: [{ p }], marks: (X, Y) => `<circle class="pt${y < 40 ? ' bad' : ''}" cx="${X(ab).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6"/>`, label: z }),
      big(z), note(ab > 68 ? '**Falsely negative.** Dilute the serum and test again. This is the classic trap in a syphilis test during the second stage.' : ab < 32 ? 'Falsely negative. Wait and repeat in a week, when more antibody has been made.' : 'Enough of both, so lattices form and you can see the reaction.'));
  };
  const sl = h('label.slide', null, h('span', null, 'How much antibody ', h('b', null, String(ab))), h('input', { type: 'range', min: 0, max: 100, value: ab, oninput: e => { ab = +e.target.value; sl.querySelector('b').textContent = ab; up(); } }));
  up(); return panel('Prozone and postzone', sl, out);
}
const elisa = () => tool('Read an ELISA', [['seg', 'k', 'Kind of test', [['s', 'Sandwich or indirect'], ['c', 'Competitive']]], ['range', 'a', 'Absorbance of the well', 0, 300, 180, 5, v => nf(v / 100, 2)]], v => {
  const a = v.a / 100, pos = v.k === 's' ? a > 1 : a < 1;
  return [big(pos ? 'Positive' : 'Negative'), scale([[1, 'z1', 'Cutoff'], [3, 'z2', '']], 0, 3, a, `Absorbance ${nf(a, 2)}`),
    note(v.k === 's' ? '**More color means more** of what you are looking for. The cutoff is set from controls.' : '**More color means less.** The patient\u2019s antigen competes with labeled antigen for the same seats, so a strong signal means little in the sample. Most drug screens work this way.'),
    note('Poor washing leaves loose conjugate behind and makes the result falsely **positive**.')];
});
const titer = () => tool('Read a titer', [['range', 'n', 'Last tube that still reacts', 1, 11, 7, 1, v => '1:' + Math.pow(2, v)], ['range', 'm', 'Same patient, three weeks later', 1, 11, 9, 1, v => '1:' + Math.pow(2, v)]], v => {
  const a = Math.pow(2, v.n), b = Math.pow(2, v.m), fold = b / a, tubes = v.m - v.n;
  return [big(`${a} \u2192 ${b}`), verdict(fold >= 4 ? `A **${nf(fold, 0)}-fold rise**, which is ${plural(tubes, 'tube')}. That proves a **new infection**.` : fold <= .25 ? 'A fourfold fall, which fits treatment or an old infection.' : 'Less than a fourfold change. That is within the error of the method, and proves nothing.'),
    note('Report the titer as the reciprocal of the last dilution that reacts, so 1:64 is reported as 64. Always test the first and the second sample **in the same run**.')];
});
const hyperpick = () => decide('Which type of hypersensitivity?', ['Type I', 'Type II', 'Type III', 'Type IV'], [
  ['Hay fever and anaphylaxis, within minutes, with IgE.', 'Type I', 'Mast cells release histamine.'],
  ['A hemolytic transfusion reaction.', 'Type II', 'Antibody against an antigen on a cell.'],
  ['Hemolytic disease of the newborn.', 'Type II', 'IgG against the baby\u2019s red cells.'],
  ['Lupus and serum sickness, from immune complexes caught in tissue.', 'Type III', ''],
  ['The tuberculin skin test, read at 48 to 72 hours.', 'Type IV', 'T cells, and no antibody at all.'],
  ['Poison ivy and contact rash from nickel.', 'Type IV', 'Delayed, cell-mediated.'],
  ['Graves disease, where the antibody switches the TSH receptor on.', 'Type II', 'A stimulating antibody on a cell.'],
], 'ACID: allergic, cytotoxic, immune complex, delayed.');
function anapat() {
  const P = { Homogeneous: ['dsDNA and histone', 'Lupus, and **drug-induced lupus**'], 'Rim (peripheral)': ['dsDNA', '**Lupus**, and it fits with active kidney disease'], Speckled: ['Sm, RNP, SSA, SSB', 'Lupus, mixed connective tissue disease, **Sj\u00f6gren**'], Nucleolar: ['RNA polymerase, fibrillarin', '**Scleroderma**'], Centromere: ['Centromere proteins', '**CREST**'] };
  let k = 'Rim (peripheral)'; const out = h('div.out', { 'aria-live': 'polite' });
  const cellsvg = n => { const q = rng(7); const nuc = (cx, cy) => { const inner = { Homogeneous: `<circle class="anafill" cx="${cx}" cy="${cy}" r="20"/>`, 'Rim (peripheral)': `<circle class="anarim" cx="${cx}" cy="${cy}" r="18"/>`, Speckled: Array.from({ length: 24 }, () => { const a = q() * 6.3, d = q() * 17; return `<circle class="anaspec" cx="${(cx + d * Math.cos(a)).toFixed(1)}" cy="${(cy + d * Math.sin(a)).toFixed(1)}" r="2"/>`; }).join(''), Nucleolar: [0, 1, 2].map(i => `<circle class="anaspec" cx="${(cx - 6 + i * 7).toFixed(1)}" cy="${(cy - 4 + i * 6).toFixed(1)}" r="5"/>`).join(''), Centromere: Array.from({ length: 10 }, () => { const a = q() * 6.3, d = q() * 15; return `<circle class="anaspec" cx="${(cx + d * Math.cos(a)).toFixed(1)}" cy="${(cy + d * Math.sin(a)).toFixed(1)}" r="2.6"/>`; }).join('') }[n]; return `<circle class="anacell" cx="${cx}" cy="${cy}" r="22"/>${inner}`; };
    return `<svg viewBox="0 0 260 120" class="anapic" role="img" aria-label="${n} pattern"><rect class="anabg" x="0" y="0" width="260" height="120"/>${[[55, 60], [130, 42], [205, 72], [95, 95]].map(([x, y]) => nuc(x, y)).join('')}</svg>`; };
  const up = () => { out.innerHTML = cellsvg(k); out.append(big(k), md('p', `**Antibody:** ${P[k][0]}.`), md('p', `**Think of:** ${P[k][1]}.`), md('p', 'ANA is a **screen**: very sensitive and not specific. **Anti-dsDNA** and **anti-Sm** are the ones specific for lupus.', { class: 'minor' })); };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Pattern' }, Object.keys(P).map(n => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('ANA patterns', seg, out);
}
const autopick = () => decide('Which antibody would you order?', ['Anti-dsDNA', 'Anti-CCP', 'Anti-TPO', 'Anti-mitochondrial', 'Tissue transglutaminase IgA', 'c-ANCA', 'Acetylcholine receptor'], [
  ['A young woman with a butterfly rash, joint pain and a rim-pattern ANA.', 'Anti-dsDNA', 'Specific for lupus, and it tracks the kidney disease.'],
  ['Morning stiffness in the small joints of both hands.', 'Anti-CCP', 'More specific than rheumatoid factor.'],
  ['Tiredness, weight gain, TSH 22.', 'Anti-TPO', 'Hashimoto thyroiditis.'],
  ['Itching, a high ALP, and a middle-aged woman with a scarred bile duct.', 'Anti-mitochondrial', 'Primary biliary cholangitis.'],
  ['Diarrhea and weight loss that get better without wheat.', 'Tissue transglutaminase IgA', 'Celiac disease. Check total IgA as well.'],
  ['Nosebleeds, lung shadows and blood in the urine.', 'c-ANCA', 'Granulomatosis with polyangiitis.'],
  ['Drooping eyelids that get worse through the day.', 'Acetylcholine receptor', 'Myasthenia gravis.'],
], 'Match the picture of the patient to one antibody.');

// ---------- unit 8 and 9: urine, fluids and microbiology ----------
function hbv() {
  const C = { 'Not infected': [0, 0, 0, 0, 0], Vaccinated: [0, 0, 0, 1, 0], 'Acute infection': [1, 1, 1, 0, 1], 'The window': [0, 1, 1, 0, 0], Recovered: [0, 1, 0, 1, 0], 'Chronic infection': [1, 1, 0, 0, 1] };
  const M = ['HBsAg', 'Anti-HBc total', 'Anti-HBc IgM', 'Anti-HBs', 'HBeAg'];
  let k = 'The window'; const out = h('div.out', { 'aria-live': 'polite' });
  const up = () => { const v = C[k];
    fill(out, mini(['Marker', 'Result', 'Means'], M.map((m, i) => [m, v[i] ? 'Positive' : 'Negative', ['The virus is there now', 'Infected at some time. Never from a vaccine', 'A recent infection', 'Immune', 'Very infectious'][i]]), r => ({ class: r[1] === 'Positive' ? 'ng' : '' })),
      big(k), md('p', { 'Not infected': 'Nothing. The patient could be vaccinated.', Vaccinated: 'Only **anti-HBs**. The vaccine holds surface antigen alone, so anti-HBc stays negative.', 'Acute infection': 'Surface antigen with **IgM** core antibody. HBeAg means very infectious.', 'The window': 'Surface antigen has gone and anti-HBs has not come yet. **Anti-HBc IgM is the only marker.**', Recovered: 'Anti-HBc **and** anti-HBs. That is what separates recovery from a vaccine.', 'Chronic infection': 'Surface antigen for **more than six months**, with no anti-HBs.' }[k]));
  };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Situation' }, Object.keys(C).map(n => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Hepatitis B markers', seg, out);
}
const serotime = () => decide('What does the serology mean?', ['A new infection', 'An old infection or a vaccine', 'The baby is infected', 'A false positive: confirm it', 'Treated, and getting better'], [
  ['VCA IgM positive, EBNA negative, with reactive lymphocytes.', 'A new infection', 'EBNA only comes after months.'],
  ['Rubella IgG positive, IgM negative, in a woman planning a pregnancy.', 'An old infection or a vaccine', 'She is immune.'],
  ['Rubella IgM positive in a newborn.', 'The baby is infected', 'IgM does not cross the placenta.'],
  ['RPR positive at 1:2, FTA-ABS negative, in a pregnant woman.', 'A false positive: confirm it', 'A biological false positive. Pregnancy, lupus and old age can do it.'],
  ['RPR falls from 1:64 to 1:4 after penicillin.', 'Treated, and getting better', 'The nontreponemal titer follows treatment. The treponemal test stays positive for life.'],
  ['Anti-HAV IgM positive after a restaurant meal.', 'A new infection', 'Hepatitis A never becomes chronic.'],
], 'IgM is the alarm, and IgG is the archive.');
function dipstick() {
  const PADS = [['Leukocyte esterase', ['Negative', 'Trace', '1+', '2+', '3+']], ['Nitrite', ['Negative', 'Positive']], ['Protein', ['Negative', 'Trace', '30', '100', '300']], ['pH', ['5.0', '6.0', '6.5', '7.0', '8.0']], ['Blood', ['Negative', 'Trace', '1+', '2+', '3+']], ['Specific gravity', ['1.005', '1.010', '1.020', '1.030']], ['Ketones', ['Negative', 'Trace', 'Small', 'Moderate', 'Large']], ['Bilirubin', ['Negative', 'Small', 'Moderate', 'Large']], ['Glucose', ['Negative', '100', '250', '500', '1000']], ['Urobilinogen', ['0.2', '1', '2', '4', '8']]];
  const v = PADS.map(() => 0); const out = h('div.out', { 'aria-live': 'polite' });
  const read = () => {
    const g = i => PADS[i][1][v[i]], notes = [];
    if (v[0] > 0 && v[1] > 0) notes.push('**Leukocyte esterase and nitrite together:** a urinary tract infection. Nitrite needs bacteria that turn nitrate into nitrite, and time in the bladder.');
    else if (v[0] > 0) notes.push('White cells with no nitrite: still an infection, or inflammation. Not every organism makes nitrite.');
    if (v[4] > 0) notes.push('**Blood:** look under the microscope. Red cells mean bleeding. No cells means hemoglobin or **myoglobin**.');
    if (v[8] > 0 && v[6] > 1) notes.push('**Glucose with ketones:** think of diabetes that is out of control.');
    else if (v[6] > 1) notes.push('Ketones without glucose: fasting, vomiting or a low-carbohydrate diet.');
    if (v[7] > 0) notes.push('**Bilirubin in urine** is always conjugated, and always abnormal. Look at the liver.');
    if (v[2] > 1) notes.push('**Protein:** the pad sees mostly albumin, and **misses Bence Jones**. Confirm with sulfosalicylic acid.');
    if (v[3] >= 4) notes.push('A pH of 8 may simply mean an old sample in which bacteria have grown.');
    fill(out, mini(['Pad', 'Reading'], PADS.map((p, i) => [p[0], g(i)]), r => ({ class: /Negative|^0.2$|^5.0$|^6.0$|^6.5$|^1.005$|^1.010$|^1.020$/.test(r[1]) ? '' : 'ng' })),
      ...notes.map(t => md('p', t)),
      note('**Vitamin C** lowers the pads for blood, glucose, bilirubin, nitrite and leukocyte esterase. Read the strip on time: too late invents results.'));
  };
  const rows = PADS.map(([n, opts], i) => h('div.field', null, h('p.flabel', null, n), h('div.seg', { role: 'group', 'aria-label': n }, opts.map((o, k) => h('button', { type: 'button', 'aria-pressed': String(!k), onclick: e => { v[i] = k; [...e.currentTarget.parentElement.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); read(); } }, o)))));
  read(); return panel('Build a urine strip', h('p.minor', null, 'Set the pads and read the picture.'), h('div.dipgrid', null, rows), out);
}
const UAART = {
  'Red cell': (x, y, r) => `<circle class="uarc" cx="${x}" cy="${y}" r="${r * .42}"/>`,
  'White cell': (x, y, r) => `<circle class="uawc" cx="${x}" cy="${y}" r="${r * .55}"/>${[[-.2, -.2], [.2, -.1], [0, .25]].map(([a, b]) => `<circle class="uanuc" cx="${(x + r * a).toFixed(1)}" cy="${(y + r * b).toFixed(1)}" r="${(r * .17).toFixed(1)}"/>`).join('')}`,
  'Squamous cell': (x, y, r) => `<path class="uasq" d="M${x - r} ${y - r * .55}L${x + r * .9} ${y - r * .8}L${x + r} ${y + r * .6}L${x - r * .75} ${y + r * .85}Z"/><circle class="uanuc" cx="${x}" cy="${y}" r="${r * .17}"/>`,
  'Renal tubular cell': (x, y, r) => `<circle class="uawc" cx="${x}" cy="${y}" r="${r * .6}"/><circle class="uanuc big" cx="${x + r * .1}" cy="${y}" r="${r * .34}"/>`,
  'Hyaline cast': (x, y, r) => `<rect class="uacast faint" x="${x - r}" y="${y - r * .42}" width="${r * 2}" height="${r * .84}" rx="${r * .4}"/>`,
  'Red cell cast': (x, y, r) => `<rect class="uacast" x="${x - r}" y="${y - r * .45}" width="${r * 2}" height="${r * .9}" rx="${r * .42}"/>${[-.55, -.18, .2, .58].map(a => `<circle class="uarc" cx="${(x + r * a).toFixed(1)}" cy="${y}" r="${(r * .2).toFixed(1)}"/>`).join('')}`,
  'White cell cast': (x, y, r) => `<rect class="uacast" x="${x - r}" y="${y - r * .48}" width="${r * 2}" height="${r * .96}" rx="${r * .45}"/>${[-.5, 0, .5].map(a => `<circle class="uawc" cx="${(x + r * a).toFixed(1)}" cy="${y}" r="${(r * .25).toFixed(1)}"/>`).join('')}`,
  'Granular cast': (x, y, r) => `<rect class="uacast" x="${x - r}" y="${y - r * .45}" width="${r * 2}" height="${r * .9}" rx="${r * .2}"/>${Array.from({ length: 22 }, (_, i) => { const q = rng(i + 13); return `<circle class="uagran" cx="${(x - r + q() * r * 2).toFixed(1)}" cy="${(y - r * .35 + q() * r * .7).toFixed(1)}" r="${(r * .07).toFixed(1)}"/>`; }).join('')}`,
  'Waxy cast': (x, y, r) => `<path class="uacast waxy" d="M${x - r} ${y - r * .45}h${r * .9}l${r * .18} ${-r * .18}l${r * .1} ${r * .2}h${r * .82}v${r * .9}h${-r} l${-r * .2} ${r * .2}l${-r * .12} ${-r * .2}h${-r * .68}Z"/>`,
  'Calcium oxalate': (x, y, r) => `<rect class="uacry" x="${x - r * .4}" y="${y - r * .4}" width="${r * .8}" height="${r * .8}"/><path class="uacryl" d="M${x - r * .4} ${y - r * .4}L${x + r * .4} ${y + r * .4}M${x + r * .4} ${y - r * .4}L${x - r * .4} ${y + r * .4}"/>`,
  'Triple phosphate': (x, y, r) => `<path class="uacry" d="M${x - r * .6} ${y - r * .3}h${r * 1.2}l${-r * .25} ${r * .6}h${-r * .7}Z"/><path class="uacryl" d="M${x - r * .35} ${y - r * .3}l${r * .12} ${r * .6}M${x + r * .35} ${y - r * .3}l${-r * .12} ${r * .6}"/>`,
  'Uric acid': (x, y, r) => `<path class="uacry amber" d="M${x} ${y - r * .45}l${r * .45} ${r * .45}l${-r * .45} ${r * .45}l${-r * .45} ${-r * .45}Z"/>`,
  'Cystine': (x, y, r) => `<path class="uacry" d="M${x - r * .25} ${y - r * .43}h${r * .5}l${r * .25} ${r * .43}l${-r * .25} ${r * .43}h${-r * .5}l${-r * .25} ${-r * .43}Z"/>`,
  Yeast: (x, y, r) => `<ellipse class="uayeast" cx="${x}" cy="${y}" rx="${r * .3}" ry="${r * .22}"/><ellipse class="uayeast" cx="${x + r * .3}" cy="${y - r * .2}" rx="${r * .16}" ry="${r * .12}"/>`,
  Bacteria: (x, y, r) => Array.from({ length: 24 }, (_, i) => { const q = rng(i + 23), a = i * 2.4, d = r * 1.15 * Math.sqrt((i + .5) / 24), X = (x + d * Math.cos(a)).toFixed(1), Y = (y + d * Math.sin(a)).toFixed(1); return `<rect class="uabact" x="${X}" y="${Y}" width="${(r * .22).toFixed(1)}" height="${(r * .07).toFixed(1)}" rx="${(r * .035).toFixed(1)}" transform="rotate(${Math.round(q() * 180)} ${X} ${Y})"/>`; }).join(''),
};
const UASEDS = [
  ['Red cell', 'A small pale disk with no nucleus, 7 µm', 'Stones, infection, glomerulonephritis. Dysmorphic cells come from the glomerulus'],
  ['White cell', 'About 12 µm, grainy, with a lumpy nucleus', 'Infection or inflammation. Over 5 per high field is abnormal'],
  ['Squamous cell', 'Large, flat, angular, with a small nucleus', 'Skin. Many of them mean a poorly collected sample'],
  ['Renal tubular cell', 'Round, a large nucleus to one side', 'Damage to the tubules. The most important cell in the sediment'],
  ['Hyaline cast', 'Clear, with parallel sides and rounded ends', 'A few are normal, and more after exercise or dehydration'],
  ['Red cell cast', 'A cast with red cells inside', 'Glomerulonephritis. Always abnormal'],
  ['White cell cast', 'A cast with white cells inside', 'Pyelonephritis: the infection is in the kidney, not the bladder'],
  ['Granular cast', 'Coarse or fine grains through the cast', 'Common, and not specific'],
  ['Waxy cast', 'Sharp edges, cracks, a high refractive index', 'Long-standing kidney failure'],
  ['Calcium oxalate', 'Envelopes, or dumbbells', 'Normal in acid urine. Dumbbells also come from ethylene glycol'],
  ['Triple phosphate', 'Coffin lids', 'Normal in alkaline urine, often with *Proteus*'],
  ['Uric acid', 'Yellow diamonds and rosettes', 'Acid urine, gout, many cells breaking down'],
  ['Cystine', 'Flat, colorless hexagons', 'Always abnormal: cystinuria, and stones for life'],
  ['Yeast', 'Small ovals with buds, no color', 'Diabetes, or contamination from the skin'],
  ['Bacteria', 'Tiny rods or dots that move', 'Only counted in a fresh sample'],
];
const uased = () => gallery('The urine sediment gallery', UASEDS, UAART, 'Tap each one to read what it means.');
const castpick = () => spotQuiz('castpick', 'Name the cast or cell', UASEDS.filter(x => /cast|cell/.test(x[0])), UAART, 'What is in this field?');
const crystals = () => spotQuiz('crystals', 'Name the crystal', UASEDS.filter(x => /oxalate|phosphate|Uric|Cystine/.test(x[0])), UAART, 'Which crystal is this, and is the urine acid or alkaline?');
const csf = () => decide('What does the spinal fluid show?', ['Bacterial meningitis', 'Viral meningitis', 'Fungal or TB meningitis', 'A bleed', 'A bloody tap', 'Multiple sclerosis'], [
  ['3,200 cells, 90% neutrophils, glucose 14 with a blood glucose of 100, protein 240.', 'Bacterial meningitis', 'Bacteria eat the glucose. Neutrophils come first.'],
  ['180 cells, 92% lymphocytes, glucose 62, protein 70.', 'Viral meningitis', 'A normal glucose with lymphocytes.'],
  ['250 cells, lymphocytes, glucose 22, protein 180, in a patient with HIV.', 'Fungal or TB meningitis', 'Low glucose with lymphocytes.'],
  ['All three tubes equally red, and the fluid after spinning is yellow.', 'A bleed', 'Xanthochromia means the blood has been there for hours.'],
  ['Tube 1 is red, tube 3 is almost clear, and the fluid after spinning is colorless.', 'A bloody tap', 'Blood from the needle, clearing as you go.'],
  ['Normal cells and glucose, with bands in the spinal fluid that are not in the serum.', 'Multiple sclerosis', 'Oligoclonal bands made inside the nervous system.'],
], 'Read cells, glucose and protein together.');
const synovial = () => decide('What is in the joint?', ['Normal', 'Arthrosis', 'Gout', 'Pseudogout', 'Septic arthritis', 'A bleed'], [
  ['Clear and thick, 120 cells, no crystals.', 'Normal', 'Under 200 cells, and stringy from hyaluronate.'],
  ['Slightly cloudy, 900 cells, no crystals, in an older knee.', 'Arthrosis', 'Under 2,000: not inflamed.'],
  ['12,000 cells, needles that are **yellow when parallel** to the slow axis.', 'Gout', 'Monosodium urate: strongly negative birefringence.'],
  ['9,000 cells, rhomboid crystals that are **blue when parallel**.', 'Pseudogout', 'Calcium pyrophosphate. ABC: aligned, blue, calcium pyrophosphate.'],
  ['70,000 cells, 95% neutrophils, glucose low, gram-positive cocci on the stain.', 'Septic arthritis', 'A medical emergency.'],
  ['Red fluid that does not clot, after an injury.', 'A bleed', 'Blood in the joint.'],
], 'Count the cells first, then look for crystals under polarized light.');
const specpick = () => decide('Accept or reject?', ['Accept', 'Reject and ask again'], [
  ['A sputum with 30 squamous cells and 4 white cells per low field.', 'Reject and ask again', 'That is saliva. Ask for a deep cough.'],
  ['A urine for culture that has been at room temperature for five hours.', 'Reject and ask again', 'Bacteria multiply. Refrigerate within two hours, or use a preservative tube.'],
  ['One set of blood cultures, 8 mL, from an adult with a fever.', 'Reject and ask again', 'Too little blood, and only one set. Take two or three sets of 20 to 30 mL.'],
  ['A deep wound swab taken after the surface was cleaned.', 'Accept', 'Better still would be tissue or aspirated fluid.'],
  ['A dry swab for anaerobic culture.', 'Reject and ask again', 'Anaerobes need tissue or fluid in a transport system that keeps the air out.'],
  ['Stool for ova and parasites from a patient who has been in hospital for six days.', 'Reject and ask again', 'After three days in hospital, this is almost never useful.'],
  ['A clean catch midstream urine, refrigerated, collected 90 minutes ago.', 'Accept', ''],
  ['A CSF tube 3 for cell count that arrived within 15 minutes.', 'Accept', 'Spinal fluid is always urgent.'],
], 'A bad sample gives a confident wrong answer.');
const mediapick = () => decide('Which medium?', ['Blood agar', 'Chocolate agar', 'MacConkey', 'Thayer-Martin', 'Hektoen', 'Sabouraud', 'L\u00f6wenstein-Jensen', 'CCFA or toxin test'], [
  ['See whether a *Streptococcus* is alpha, beta or gamma.', 'Blood agar', ''],
  ['Grow *Haemophilus*, which needs X and V factors.', 'Chocolate agar', 'Heated blood frees both factors.'],
  ['Separate the gram negatives that use lactose from the ones that do not.', 'MacConkey', 'Pink means lactose.'],
  ['Grow *Neisseria gonorrhoeae* from a genital swab full of normal flora.', 'Thayer-Martin', 'Antibiotics hold the rest back.'],
  ['Find *Salmonella* and *Shigella* in a stool.', 'Hektoen', '*Salmonella* makes black colonies.'],
  ['Grow a fungus from a skin scraping.', 'Sabouraud', 'Low pH, 25 to 30 \u00b0C, kept for weeks.'],
  ['Grow *M. tuberculosis* from a sputum.', 'L\u00f6wenstein-Jensen', 'Egg based. Weeks, not days.'],
  ['Work up diarrhea after antibiotics.', 'CCFA or toxin test', '*C. difficile*. Most labs test the toxin or its gene.'],
], 'Selective holds some back, and differential shows a difference in color.');
function gpckey() {
  const art = box(150, 10, 160, 44) + T(230, 30, 'Gram-positive cocci', 'sb') + T(230, 46, 'Catalase?', 'sl')
    + box(20, 92, 150, 44, 'bx alt') + T(95, 112, 'Catalase +', 'sb') + T(95, 128, 'Staphylococcus', 'sl')
    + box(290, 92, 150, 44, 'bx alt') + T(365, 112, 'Catalase -', 'sb') + T(365, 128, 'Streptococcus', 'sl')
    + box(10, 176, 120, 44) + T(70, 196, 'Coagulase +', 'sb') + T(70, 212, 'S. aureus', 'sl')
    + box(140, 176, 130, 44) + T(205, 196, 'Coagulase -', 'sb') + T(205, 212, 'Novobiocin tells', 'sl')
    + box(280, 176, 80, 44) + T(320, 196, 'Beta', 'sb') + T(320, 212, 'A or B', 'sl')
    + box(370, 176, 80, 44) + T(410, 196, 'Alpha', 'sb') + T(410, 212, 'Optochin', 'sl')
    + arrow(200, 56, 110, 90) + arrow(260, 56, 350, 90) + arrow(70, 138, 70, 174) + arrow(120, 138, 190, 174) + arrow(330, 138, 320, 174) + arrow(390, 138, 405, 174);
  return hotspots('Sort out the gram-positive cocci', art, [460, 232], [
    [230, 32, 'Catalase', 'Drop hydrogen peroxide on a colony. **Bubbles** mean catalase positive: *Staphylococcus*. Take the colony from blood agar carefully, because red cells also have catalase.'],
    [95, 114, 'Staphylococcus', 'Clusters like grapes. Now do the **coagulase** test.'],
    [365, 114, 'Streptococcus', 'Chains or pairs. Now look at the **hemolysis** on blood agar.'],
    [70, 198, 'Coagulase positive', '***S. aureus***: golden, beta hemolytic. Abscesses, food poisoning, toxic shock. Test **cefoxitin** for MRSA.'],
    [205, 198, 'Coagulase negative', '**Novobiocin sensitive:** *S. epidermidis*, from catheters and implants. **Novobiocin resistant:** *S. saprophyticus*, urine infection in young women.'],
    [320, 198, 'Beta hemolysis', '**Bacitracin sensitive and PYR positive:** group A, *S. pyogenes*. **CAMP positive and hippurate positive:** group B, *S. agalactiae*.'],
    [410, 198, 'Alpha hemolysis', '**Optochin sensitive and bile soluble:** *S. pneumoniae*. **Optochin resistant:** the viridans group.'],
  ]);
}
const streppick = () => decide('Which organism?', ['*S. aureus*', '*S. epidermidis*', '*S. saprophyticus*', '*S. pyogenes*', '*S. agalactiae*', '*S. pneumoniae*', 'Viridans streptococci', '*Enterococcus*'], [
  ['Catalase +, coagulase +, golden colonies with beta hemolysis.', '*S. aureus*', ''],
  ['Catalase +, coagulase -, novobiocin sensitive, from a hip implant.', '*S. epidermidis*', ''],
  ['Catalase +, coagulase -, novobiocin resistant, from the urine of a young woman.', '*S. saprophyticus*', ''],
  ['Beta hemolysis, bacitracin sensitive, PYR positive, from a child\u2019s throat.', '*S. pyogenes*', ''],
  ['Beta hemolysis, CAMP positive, hippurate positive, from a vaginal screen at 36 weeks.', '*S. agalactiae*', 'Group B. It can cause newborn sepsis.'],
  ['Alpha hemolysis, optochin sensitive, bile soluble, lancet-shaped pairs.', '*S. pneumoniae*', ''],
  ['Alpha hemolysis, optochin resistant, not bile soluble, from a heart valve.', 'Viridans streptococci', ''],
  ['PYR positive, grows in 6.5% salt and on bile esculin.', '*Enterococcus*', 'PYR is positive for both group A and *Enterococcus*. Bacitracin and the salt test separate them.'],
], 'Catalase, coagulase, hemolysis, then one more test.');
const gprpick = () => decide('Which gram-positive rod?', ['*Bacillus anthracis*', '*Bacillus cereus*', '*Listeria monocytogenes*', '*Corynebacterium diphtheriae*', '*Nocardia*'], [
  ['Large boxcar rods in chains, **not motile**, **not hemolytic**, from a skin ulcer on a farm.', '*Bacillus anthracis*', 'A select agent. Stop work and call a reference lab.'],
  ['Large rods, motile, beta hemolytic, from rice eaten the day before.', '*Bacillus cereus*', ''],
  ['Small rods with **tumbling** motility at room temperature, from the spinal fluid of a newborn.', '*Listeria monocytogenes*', 'It grows in the cold, which is why it survives in the refrigerator.'],
  ['Club-shaped rods in **Chinese letters**, with black colonies on Tinsdale.', '*Corynebacterium diphtheriae*', ''],
  ['Branching filaments that are **modified acid-fast**, from a lung abscess in a transplant patient.', '*Nocardia*', '*Actinomyces* branches too, but it is not acid-fast and it is anaerobic.'],
], 'Motility, hemolysis and the shape of the chain.');
const anaerobe = () => decide('Which anaerobe?', ['*Clostridioides difficile*', '*Clostridium perfringens*', '*Clostridium tetani*', '*Bacteroides fragilis*', '*Actinomyces*'], [
  ['Watery diarrhea after a week of antibiotics, with toxin found in the stool.', '*Clostridioides difficile*', 'Test only loose stool, and never to prove a cure.'],
  ['A **double zone** of hemolysis, boxcar rods, gas in the tissue of a wound.', '*Clostridium perfringens*', ''],
  ['Spores at the end of the rod like a **tennis racket**, after a dirty puncture wound, with lockjaw.', '*Clostridium tetani*', ''],
  ['The most common anaerobe in a belly abscess, growing in **20% bile** and resistant to many drugs.', '*Bacteroides fragilis*', ''],
  ['**Sulfur granules** in a draining jaw abscess, branching, **not** acid-fast.', '*Actinomyces*', ''],
], 'Where it came from, and what it looks like.');
function gnrkey() {
  const art = box(140, 8, 180, 42) + T(230, 26, 'Gram-negative rod', 'sb') + T(230, 42, 'Oxidase?', 'sl')
    + box(20, 86, 160, 42, 'bx alt') + T(100, 104, 'Oxidase +', 'sb') + T(100, 120, 'Not Enterobacterales', 'sl')
    + box(280, 86, 170, 42, 'bx alt') + T(365, 104, 'Oxidase -', 'sb') + T(365, 120, 'Enterobacterales: lactose?', 'sl')
    + box(10, 166, 150, 42) + T(85, 184, 'Pseudomonas, Vibrio', 'sl') + T(85, 200, 'Campylobacter', 'sl')
    + box(250, 166, 90, 42) + T(295, 186, 'Lactose +', 'sb') + T(295, 202, 'E. coli', 'sl')
    + box(350, 166, 100, 42) + T(400, 186, 'Lactose -', 'sb') + T(400, 202, 'Salmonella', 'sl')
    + arrow(190, 52, 120, 84) + arrow(270, 52, 345, 84) + arrow(90, 130, 85, 164) + arrow(330, 130, 300, 164) + arrow(395, 130, 400, 164);
  return hotspots('Sort out the gram-negative rods', art, [460, 220], [
    [230, 28, 'Oxidase', 'The first question. **All Enterobacterales are oxidase negative**, so a positive oxidase takes the whole family off the list.'],
    [100, 106, 'Oxidase positive', '***Pseudomonas*** (green, grape smell, grows at 42 °C), ***Vibrio*** (TCBS), ***Campylobacter*** (gull wings, 42 °C), ***Helicobacter*** (urease, stomach), *Aeromonas*.'],
    [365, 106, 'Oxidase negative', 'The **Enterobacterales**. Now ask about lactose on MacConkey, motility, H2S and urease.'],
    [85, 186, 'The non-fermenters and friends', '*Pseudomonas aeruginosa* is the one to know: burns, cystic fibrosis, ventilators, and resistant to many drugs.'],
    [295, 188, 'Lactose positive', 'Pink on MacConkey: ***E. coli*** (indole +, green sheen on EMB), ***Klebsiella*** (sticky, not motile), *Enterobacter*, *Citrobacter*.'],
    [400, 188, 'Lactose negative', 'Colorless: ***Salmonella*** (motile, H2S +), ***Shigella*** (not motile, no H2S), ***Proteus*** (swarms, urease +).'],
  ]);
}
function tsi() {
  const C = { 'K/A, no gas, no H2S': ['Only glucose is used', '*Shigella*. Glucose alone, and nothing else.'], 'K/A with H2S': ['Only glucose, and hydrogen sulfide', '*Salmonella*, *Proteus*, *Citrobacter*. Look at the black butt.'], 'A/A with gas': ['Glucose and lactose', '*E. coli*, *Klebsiella*, *Enterobacter*. Both sugars are used.'], 'K/K': ['Neither sugar', '*Pseudomonas* and the other non-fermenters.'] };
  let k = 'K/A with H2S'; const out = h('div.out', { 'aria-live': 'polite' });
  const tube = n => { const slant = n.startsWith('A') ? 'acid' : 'alk', butt = /\/A/.test(n) ? 'acid' : 'alk', h2s = n.includes('H2S'), gas = n.includes('gas');
    return `<svg viewBox="0 0 90 190" class="tsipic" role="img" aria-label="TSI tube ${n}"><path class="tsiglass" d="M22 8h46v150a23 23 0 0 1 -46 0Z"/><path class="tsi ${butt}" d="M26 96h38v62a19 19 0 0 1 -38 0Z"/><path class="tsi ${slant}" d="M26 30l38 -14v80h-38Z"/>${h2s ? '<path class="tsi h2s" d="M26 118h38v40a19 19 0 0 1 -38 0Z"/>' : ''}${gas ? '<circle class="tsigas" cx="45" cy="112" r="7"/><circle class="tsigas" cx="38" cy="130" r="5"/>' : ''}</svg>`; };
  const up = () => { out.innerHTML = tube(k); out.append(big(C[k][0]), md('p', C[k][1]), md('p', 'Read it at 18 to 24 hours. Too early and the slant looks acid. Too late and it all turns alkaline.', { class: 'minor' })); };
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Reading' }, Object.keys(C).map(n => h('button', { type: 'button', 'aria-pressed': String(n === k), onclick: e => { k = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); up(); } }, n)));
  up(); return panel('Read a TSI tube', seg, out);
}
const gnrpick = () => decide('Which gram-negative rod?', ['*E. coli*', '*Klebsiella pneumoniae*', '*Proteus mirabilis*', '*Salmonella*', '*Shigella*', '*Pseudomonas aeruginosa*', '*Campylobacter jejuni*', '*E. coli* O157:H7'], [
  ['Lactose +, indole +, a green metallic sheen on EMB, from a urine culture.', '*E. coli*', ''],
  ['Lactose +, sticky colonies, **not motile**, from a sputum.', '*Klebsiella pneumoniae*', ''],
  ['Swarming over the whole plate, urease +, H2S +, and it smells of burnt chocolate.', '*Proteus mirabilis*', ''],
  ['Lactose -, motile, H2S +, black colonies on Hektoen, after eating eggs.', '*Salmonella*', ''],
  ['Lactose -, **not motile**, **no H2S**, bloody diarrhea after very few organisms.', '*Shigella*', ''],
  ['Oxidase +, green pigment, a grape smell, grows at 42 \u00b0C, from a burn.', '*Pseudomonas aeruginosa*', ''],
  ['Oxidase +, curved **gull-wing** rods, 42 \u00b0C in little oxygen, after undercooked chicken.', '*Campylobacter jejuni*', ''],
  ['**Sorbitol negative** on MacConkey sorbitol, Shiga toxin positive, in a child with failing kidneys.', '*E. coli* O157:H7', 'It can cause HUS. Antibiotics make it worse.'],
], 'Lactose, oxidase, motility, H2S, urease.');
const fastpick = () => decide('Which fastidious organism?', ['*Haemophilus influenzae*', '*Neisseria meningitidis*', '*Neisseria gonorrhoeae*', '*Bordetella pertussis*', '*Legionella*', '*Mycoplasma pneumoniae*'], [
  ['Grows only on chocolate agar, or beside a staph streak on blood agar.', '*Haemophilus influenzae*', 'It needs X and V factors. Satellitism.'],
  ['Oxidase +, uses glucose **and maltose**, from the spinal fluid of a student.', '*Neisseria meningitidis*', ''],
  ['Oxidase +, glucose only, gram-negative diplococci **inside** neutrophils from a genital sample.', '*Neisseria gonorrhoeae*', 'Report it at once. Most labs now use a molecular test.'],
  ['A nasopharyngeal swab from a coughing child, grown on Regan-Lowe.', '*Bordetella pertussis*', 'Whooping cough. PCR is the usual test.'],
  ['Needs BCYE agar with cysteine, and there is a **urine antigen** test. From a hotel air system.', '*Legionella*', ''],
  ['**No cell wall**, fried-egg colonies, cold agglutinins, and beta-lactams do not work.', '*Mycoplasma pneumoniae*', ''],
], 'The medium is often the clue.');
const select = () => decide('What do you do?', ['Carry on at the bench', 'Stop, close it, and call a reference lab'], [
  ['A small gram-negative coccobacillus from the blood of a farm worker who drinks raw milk.', 'Stop, close it, and call a reference lab', '*Brucella*. A select agent, and a common cause of laboratory infections.'],
  ['A large gram-positive rod, not motile and not hemolytic, from a skin ulcer.', 'Stop, close it, and call a reference lab', '*Bacillus anthracis*.'],
  ['*E. coli* from a urine culture.', 'Carry on at the bench', ''],
  ['A mold with wide ribbon-like hyphae from a sinus, worked up on the open bench.', 'Stop, close it, and call a reference lab', 'All molds belong in a biosafety cabinet.'],
  ['A slow-growing acid-fast organism from a sputum.', 'Stop, close it, and call a reference lab', 'BSL-3 practices for *M. tuberculosis*.'],
  ['Coagulase-negative staph from one of four blood culture bottles.', 'Carry on at the bench', 'Probably a contaminant. Look at the whole set and the patient.'],
], 'When in doubt, close the plate and ask.');
const kb = () => tool('Disk diffusion: what changed the zone?', [['seg', 'k', 'What went wrong', [['ok', 'Everything correct'], ['heavy', 'Too many organisms'], ['light', 'Too few organisms'], ['thin', 'Agar too thin'], ['thick', 'Agar too thick'], ['late', 'Disks on for an hour before incubation']]]], v => {
  const d = { ok: [22, 'Correct', 'A 0.5 McFarland suspension, Mueller-Hinton 4 mm deep, 35 \u00b0C in air for 16 to 18 hours.'], heavy: [15, 'Too small', 'A heavy inoculum looks **resistant**. This is the most common error.'], light: [29, 'Too large', 'A light inoculum looks **sensitive**.'], thin: [28, 'Too large', 'The drug spreads sideways more easily.'], thick: [16, 'Too small', 'The drug cannot spread as far.'], late: [27, 'Too large', 'The drug diffuses before the organism starts to grow.'] }[v.k];
  return [svg(`<svg viewBox="0 0 200 200" class="kbpic" role="img" aria-label="Zone of ${d[0]} mm"><circle class="kbplate" cx="100" cy="100" r="92"/><circle class="kbzone" cx="100" cy="100" r="${d[0] * 3.2}"/><circle class="kbdisk" cx="100" cy="100" r="13"/><text class="sl" x="100" y="105" text-anchor="middle">E</text></svg>`),
    big(`${d[0]} mm: ${d[1]}`), note(d[2]), note('Breakpoints come from **CLSI** and already take the dose and the site into account, so you cannot compare one drug\u2019s MIC with another\u2019s.')];
});
const dzone = () => lineHunt('Read the susceptibility report', [['A *Staphylococcus aureus* from a wound', [
  ['Cefoxitin: resistant', 1, '**MRSA.** Report every beta-lactam as resistant, however good its own zone looks.'],
  ['Oxacillin: resistant', 0],
  ['Vancomycin MIC 1 \u00b5g/mL: sensitive', 0],
  ['Erythromycin: resistant', 0],
  ['Clindamycin: sensitive, but the erythromycin zone is flattened on the side facing it', 1, 'A positive **D-zone test**: inducible clindamycin resistance. Report clindamycin as **resistant**.'],
  ['Trimethoprim-sulfamethoxazole: sensitive', 0],
  ['Penicillin: sensitive', 1, 'It cannot be sensitive if cefoxitin is resistant. Check the result and the reporting rules.'],
  ['Doxycycline: sensitive', 0],
], 'Cascade reporting shows the narrow drugs first and holds the broad ones back.']], 'Tap every line that needs a second look.');
const afb = () => decide('Which step or organism?', ['NALC-NaOH first', 'Auramine screen', 'L\u00f6wenstein-Jensen', '*M. tuberculosis*', '*M. avium* complex', 'BSL-3 and a respirator'], [
  ['A sputum that is full of other bacteria must be made ready for culture.', 'NALC-NaOH first', 'It thins the sputum and kills the rest.'],
  ['Screen many slides quickly for acid-fast bacilli.', 'Auramine screen', 'They glow. Confirm anything positive with Ziehl-Neelsen.'],
  ['Grow mycobacteria on an egg-based solid medium.', 'L\u00f6wenstein-Jensen', 'Three to eight weeks.'],
  ['Niacin positive, nitrate positive, rough buff colonies, slow.', '*M. tuberculosis*', ''],
  ['Acid-fast bacilli in the blood of a patient with AIDS and a CD4 of 30.', '*M. avium* complex', ''],
  ['Opening a tube that may hold *M. tuberculosis*.', 'BSL-3 and a respirator', 'In a biosafety cabinet, with a fitted N95 or better.'],
], 'Digest, stain, grow, identify, and stay safe.');
const fungi = () => decide('Which fungus?', ['*Candida albicans*', '*Cryptococcus neoformans*', '*Aspergillus*', '*Rhizopus* (Mucorales)', 'A dermatophyte', '*Histoplasma*'], [
  ['Germ tube positive in serum after three hours at 37 \u00b0C.', '*Candida albicans*', 'The cheapest and fastest yeast test.'],
  ['A wide halo in India ink, urease positive, from the spinal fluid of a patient with AIDS.', '*Cryptococcus neoformans*', 'There is also an antigen test.'],
  ['Septate hyphae that branch at **45 degrees**, from the lung of a patient on chemotherapy.', '*Aspergillus*', ''],
  ['**Wide ribbon-like hyphae with no septa**, branching at right angles, from the sinus of a patient with diabetes.', '*Rhizopus* (Mucorales)', 'It spreads fast and needs surgery.'],
  ['Hyphae in a KOH preparation of a scraping from a scaly foot.', 'A dermatophyte', '*Trichophyton*, *Microsporum* or *Epidermophyton*.'],
  ['A mold at 25 \u00b0C and a small yeast inside macrophages at 37 \u00b0C, from the Ohio valley.', '*Histoplasma*', 'Dimorphic. Bird and bat droppings.'],
], 'Yeast or mold, septa or none, and the angle of branching.');
const malaria = () => decide('Which blood parasite?', ['*P. falciparum*', '*P. vivax* or *ovale*', '*P. malariae*', '*Babesia*'], [
  ['Many rings in one red cell, a very high percentage, and banana-shaped gametocytes.', '*P. falciparum*', 'The dangerous one. Report the percentage.'],
  ['Enlarged red cells with Sch\u00fcffner dots, and the parasite hides in the liver afterwards.', '*P. vivax* or *ovale*', ''],
  ['A band form across the cell, with fever every 72 hours.', '*P. malariae*', ''],
  ['A **Maltese cross** of four parasites, no pigment, after a tick bite in New England.', '*Babesia*', ''],
], 'Thick smear to find them, thin smear to name them.');
const parasite = () => decide('Which parasite, and how is it found?', ['*Giardia lamblia*', '*Entamoeba histolytica*', '*Cryptosporidium*', '*Enterobius* (pinworm)', '*Trichomonas vaginalis*', '*Strongyloides*'], [
  ['Pear-shaped, two nuclei like eyes, a falling-leaf motion, after drinking from a stream.', '*Giardia lamblia*', ''],
  ['An ameba with **red cells inside it**, and a liver abscess.', '*Entamoeba histolytica*', 'That is what separates it from the harmless *Entamoeba coli*.'],
  ['Small round bodies that stain red with a **modified acid-fast** stain, in a patient with AIDS.', '*Cryptosporidium*', ''],
  ['Found with a **tape test** in the morning, in a child who itches at night.', '*Enterobius* (pinworm)', 'Eggs are D-shaped with a flat side.'],
  ['A jerky, moving organism in a wet mount of vaginal fluid.', '*Trichomonas vaginalis*', ''],
  ['**Larvae** rather than eggs in a fresh stool.', '*Strongyloides*', ''],
], 'Collect three stools on different days.');
export const MORE = { draworder, tubepick, levey, westgard, dilute, solution, beer, predictive, instrpick, safepick,
  retic, indices, spurious, hemocyt, rbcgal, rbcquiz, ironpick, mentzer, anemiapick, hbgel, hbpick,
  wbcgal, wbcquiz, absolute, diffdrill, shiftpick, leukpick, pltpick, aggreg, cascade, inr, mixing, bleedpick,
  glucpick, a1c, ldl, spep, enzpick, cardtime, tumorpick, bunpick, crcl,
  bilipick, kpick, gapcalc, abg, gaserror, calcium, tibc, thyroid, adrenal, tdm, toxpick,
  abogrid, punnett, abodisc, rhnotation, rhpick, bgspick, panel: panelW, reagentpick, compat, unitcalc, datiat, aihapick,
  rhig, donorpick, storage, comppick, rxnpick, rxnlab, igpick, response, zone, elisa, titer, hyperpick, anapat, autopick,
  hbv, serotime, dipstick, uased, castpick, crystals, csf, synovial, specpick, mediapick, gpckey, streppick,
  gprpick, anaerobe, gnrkey, tsi, gnrpick, fastpick, select, kb, dzone, afb, fungi, malaria, parasite };
