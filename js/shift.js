// Two timed benches: a night shift of results to act on, and mental arithmetic with fresh numbers.
import { h, md, fill, plural, onLeave } from './ui.js';
import { shuffle } from './rng.js';
import { S, recordAnswer } from './store.js';
import { hms } from './facts.js';
import { domOf } from './topics.js';
import { buzz } from './native.js';
import { big, verdict, note, best, reader, near, mini } from './widgets.js';

const OPT = { R: 'Report it', P: 'Phone it now', C: 'Check it first', N: 'New sample' };
// who, result, detail, best action, why, topic
const LIST = [
  ['Potassium', '6.9 mmol/L', 'Clear yellow serum. Dialysis patient, last week 6.1', 'P', 'Clear serum and a patient who is known for it: this is real, and it can stop the heart.', 'lytes'],
  ['Potassium', '7.1 mmol/L', 'Serum is cherry red. Well patient, last week 4.2', 'N', 'The red cells broke and let their potassium out.', 'lytes'],
  ['Potassium', '9.8 mmol/L', 'Calcium 3.1 mg/dL, ALP 11 U/L. Well patient', 'N', 'Potassium EDTA from a lavender tube got into this one.', 'draw'],
  ['Potassium', '4.4 mmol/L', 'Clear serum. Controls in range', 'R', 'Normal, and nothing speaks against it.', 'lytes'],
  ['Platelets', '22 ×10³/µL', 'Smear: clumps at the feathered edge', 'N', 'EDTA made them clump. Ask for a citrate tube.', 'plts'],
  ['Platelets', '9 ×10³/µL', 'Smear agrees, no clumps. Chemotherapy', 'P', 'Real, and the patient can bleed at any moment.', 'plts'],
  ['Hemoglobin', '12.8 g/dL', 'Hct 38.5%, MCHC 33.2. Well patient', 'R', 'The rule of three holds.', 'cbc'],
  ['MCHC', '44 g/dL', 'RBC 2.1, Hct 22%, Hgb 9.7. Cold winter day', 'C', 'Cold agglutinins. Warm the tube to 37 °C and run it again.', 'cbc'],
  ['MCHC', '39.5 g/dL', 'Plasma looks like milk', 'C', 'Fat makes the hemoglobin too high. Replace the plasma with saline and run it again.', 'cbc'],
  ['Hemoglobin', '5.2 g/dL', 'Hct 15.8%. Smear agrees. Emergency room', 'P', 'Consistent and critical.', 'cbc'],
  ['WBC', '88 ×10³/µL', 'The smear shows many blasts, seen for the first time', 'P', 'New blasts are always a call, after the smear is reviewed.', 'leuk'],
  ['WBC', '7.2 ×10³/µL', 'Automatic differential, no flags', 'R', 'Nothing to add.', 'wbc'],
  ['Glucose', '34 mg/dL', 'Gray tube, spun within 20 minutes', 'P', 'The tube is right, so the value is real. The brain needs sugar now.', 'carb'],
  ['Glucose', '41 mg/dL', 'Red tube, on the bench for 9 hours before it was spun', 'N', 'The cells ate it.', 'carb'],
  ['Glucose', '92 mg/dL', 'Fasting. Controls in range', 'R', 'Normal.', 'carb'],
  ['Sodium', '167 mmol/L', 'Chloride 139, glucose 21. Drawn from the arm with the drip', 'N', 'The sample is full of saline.', 'draw'],
  ['Sodium', '108 mmol/L', 'Direct electrode. Repeated on a second analyzer: 109', 'P', 'Confirmed and critical. Seizures can follow.', 'lytes'],
  ['Troponin', '412 ng/L', 'First result was 18, three hours ago', 'P', 'A steep rise: a heart attack until proven otherwise.', 'card'],
  ['Calcium', '7.9 mg/dL', 'Albumin 2.6 g/dL', 'R', 'Corrected it is 9.0. Report both.', 'miner'],
  ['PT', '31 s', 'The tube is filled to one half', 'N', 'Too much citrate for the blood.', 'coag'],
  ['aPTT', 'over 180 s', 'Drawn through a line that is kept open with heparin', 'N', 'You measured the line, not the patient.', 'coag'],
  ['INR', '2.6', 'Patient takes warfarin for an irregular heartbeat', 'R', 'Exactly where it should be.', 'coag'],
  ['INR', '9.4', 'Warfarin. Tube is full. Repeated: 9.5', 'P', 'A high risk of bleeding.', 'coag'],
  ['Fibrinogen', '48 mg/dL', 'After a birth with heavy bleeding. No clot in the tube', 'P', 'DIC, and minutes count.', 'bleed'],
  ['Fibrinogen', 'under 30 mg/dL', 'There is a clot in the tube', 'N', 'The clot used it up.', 'coag'],
  ['Gram stain, CSF', 'Gram-positive diplococci', 'Neutrophils 4+', 'P', 'Every positive spinal fluid is a call at once.', 'fluid'],
  ['Blood culture', 'Gram-negative rods', 'Two of two bottles after 9 hours', 'P', 'A positive blood culture is always a call.', 'mspec'],
  ['Urine culture', '4 kinds of organisms, 10,000 each', 'Voided urine, many squamous cells', 'N', 'Mixed skin flora. Ask for a clean catch.', 'mspec'],
  ['Throat culture', 'Normal flora', 'No beta hemolysis after 48 hours', 'R', 'A finished negative culture.', 'gpc'],
  ['Digoxin', '3.4 ng/mL', 'Drawn 1 hour after the tablet', 'N', 'The drug has not reached the tissues. Wait at least 6 to 8 hours after the dose.', 'drug'],
  ['Vancomycin trough', '12 µg/mL', 'Drawn 30 minutes before the next dose', 'R', 'Right time, and in the usual range.', 'drug'],
  ['ABO type', 'Today B positive', 'Record from May: A positive', 'N', 'One of the two tubes came from somebody else. Issue only type O until it is solved.', 'abo'],
  ['Control, level 1', '+3.4 SD', 'Forty patients are waiting', 'C', '1-3s: no patient result goes out until you find the reason.', 'qc'],
  ['Control, level 2', '+1.6 SD', 'Level 1 is at -0.3 SD', 'R', 'In range. Release the run.', 'qc'],
  ['Creatinine', '1.0 mg/dL', 'Yesterday 7.8. No dialysis in the record', 'C', 'A failed delta check. Look at the label and at the other tubes first.', 'stats'],
  ['Lactate', '6.8 mmol/L', 'Gray tube on ice, spun at once', 'P', 'Tissues lack oxygen. Think of sepsis or shock.', 'gas'],
  ['pO2, arterial', '148 mmHg', 'Room air. A large bubble in the syringe', 'N', 'The bubble gave its oxygen to the sample.', 'gas'],
  ['Bilirubin', '18.9 mg/dL', 'Three-day-old baby. Tube was wrapped in foil', 'P', 'High enough to harm the brain.', 'bili'],
];
export function shiftDrill() {
  const N1 = 10; let q, i, pts, log, t0, tick; const body = h('div'), clock = h('b'), sc = h('p.minor');
  onLeave(() => clearInterval(tick));
  const start = () => { do q = shuffle(LIST).slice(0, N1); while (q.filter(a => a[3] === 'P').length < 3 || q.filter(a => a[3] === 'R').length < 1); i = pts = 0; log = []; t0 = Date.now(); clearInterval(tick); tick = setInterval(() => { clock.textContent = hms((Date.now() - t0) / 1000).slice(3); }, 500); clock.textContent = '00:00'; draw(); };
  const end = () => {
    clearInterval(tick); const s = Math.round((Date.now() - t0) / 1000), bad = log.filter(([a, c]) => 'NC'.includes(a[3]) && 'RP'.includes(c)).length, late = log.filter(([a, c]) => a[3] === 'P' && c !== 'P').length;
    const total = Math.max(0, pts + Math.max(0, 20 - Math.floor(s / 15))), nb = best('shift', total); buzz(bad || late ? 'bad' : 'good');
    fill(body, big(`${total} points in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`), verdict(bad ? `**${plural(bad, 'false result')} left the laboratory.** Someone may be treated for a number that is not theirs.` : late ? `**${plural(late, 'critical value')} waited.** Nobody at the bedside knew.` : 'No false result went out, and every critical value was phoned. A good night.'), note(nb ? 'A new best.' : `Best: ${S.drills.shift}.`),
      h('div.lines', null, log.map(([a, c]) => h('div.lline' + (c === a[3] ? '.ok' : '.hit'), null, h('b', null, `${a[0]}: ${a[1]}`), h('span.lwhy', null, `${c === a[3] ? `Right: ${OPT[c].toLowerCase()}` : `You chose "${OPT[c]}". Better: "${OPT[a[3]]}"`}. ${a[4]}`)))), h('div.row', null, h('button.btn', { type: 'button', onclick: start }, 'Another shift'))); sc.textContent = '';
  };
  const draw = () => {
    if (i >= N1) return end(); const a = q[i]; sc.textContent = `Result ${i + 1} of ${N1}`;
    fill(body, h('div.alert', null, h('span.src', null, a[0]), h('p.stem', null, a[1]), h('p', null, a[2])), h('div.row', null, Object.entries(OPT).map(([k, t]) => h('button.btn' + (k === 'P' ? '' : '.quiet'), { type: 'button', onclick: () => { const ok = k === a[3], hold = 'NC'; pts += ok ? 8 : hold.includes(a[3]) && !hold.includes(k) ? -8 : a[3] === 'P' && k !== 'R' ? 0 : a[3] === 'P' ? 2 : hold.includes(a[3]) ? 4 : 1; recordAnswer({ topic: a[5], dom: domOf(a[5]), gen: 'shift' }, ok); log.push([a, k]); i++; draw(); } }, t))));
  };
  const intro = h('div', null, h('p', null, 'It is 2 am and you are alone. Ten results arrive. For each one choose: report it, phone it now, check it first, or ask for a new sample. A false result that goes out costs the most.'), h('div.row', null, h('button.btn.big', { type: 'button', onclick: () => { fill(intro); start(); } }, 'Start the shift')));
  return h('section.widget.streamx', null, h('p.shifthead', null, sc, clock), intro, body);
}
const f = (v, d = 1) => String(+v.toFixed(d));
const SUMS = [
  r => { const b = r.int(28, 58) / 10, c = r.int(20, 50), v = c * 10 / b; return ['MCV, in fL', [['Hct', c + '%'], ['RBC', f(b) + ' ×10⁶/µL']], v, .6, `Hct × 10 ÷ RBC = ${c} × 10 ÷ ${f(b)} = ${f(v)}.`, 'cbc']; },
  r => { const g = r.int(60, 170) / 10, c = Math.round(g * r.int(28, 32) / 10), v = g * 100 / c; return ['MCHC, in g/dL', [['Hgb', f(g) + ' g/dL'], ['Hct', c + '%']], v, .4, `Hgb × 100 ÷ Hct = ${f(g)} × 100 ÷ ${c} = ${f(v)}.`, 'cbc']; },
  r => { const na = r.int(128, 148), cl = r.int(92, 110), c = r.int(8, 28), v = na - cl - c; return ['Anion gap', [['Na', na], ['Cl', cl], ['CO2', c]], v, 0, `${na} - (${cl} + ${c}) = ${v}.`, 'lytes']; },
  r => { const hd = r.int(28, 70), tg = r.int(12, 76) * 5, l = r.int(60, 190), t = l + hd + tg / 5; return ['LDL, in mg/dL', [['Total cholesterol', t], ['HDL', hd], ['Triglycerides', tg]], l, 1, `${t} - ${hd} - ${tg} ÷ 5 = ${l}.`, 'lipid']; },
  r => { const na = r.int(125, 150), g = r.int(4, 40) * 18, b = r.int(3, 30) * 2.8, v = 2 * na + g / 18 + b / 2.8; return ['Calculated osmolality', [['Na', na], ['Glucose', g + ' mg/dL'], ['BUN', f(b) + ' mg/dL']], v, 1, `2 × ${na} + ${g} ÷ 18 + ${f(b)} ÷ 2.8 = ${f(v)}.`, 'lytes']; },
  r => { const a = r.int(15, 38) / 10, c = r.int(66, 100) / 10, v = c + .8 * (4 - a); return ['Corrected calcium, in mg/dL', [['Calcium', f(c)], ['Albumin', f(a)]], v, .06, `${f(c)} + 0.8 × (4 - ${f(a)}) = ${f(v, 2)}.`, 'miner']; },
  r => { const w = r.int(20, 180) / 10, s = r.int(5, 80), b = r.int(0, 15), v = w * (s + b) / 100; return ['Absolute neutrophil count, ×10³/µL', [['WBC', f(w)], ['Segmented', s + '%'], ['Bands', b + '%']], v, .06, `${f(w)} × ${s + b} ÷ 100 = ${f(v, 2)}.`, 'wbc']; },
  r => { const w = r.int(80, 400) / 10, n = r.int(6, 60), v = w * 100 / (100 + n); return ['Corrected WBC, ×10³/µL', [['WBC', f(w)], ['Nucleated red cells per 100 WBC', n]], v, .15, `${f(w)} × 100 ÷ (100 + ${n}) = ${f(v)}.`, 'cbc']; },
  r => { const p = r.int(10, 120) / 10, c = r.int(15, 40), v = p * c / 45; return ['Corrected reticulocytes, in %', [['Reticulocytes', f(p) + '%'], ['Hct', c + '%']], v, .1, `${f(p)} × ${c} ÷ 45 = ${f(v, 2)}.`, 'heme']; },
  r => { const m = r.int(20, 200), s = r.int(10, 90) / 10, v = s / m * 100; return ['CV, in %', [['Mean', m], ['SD', f(s)]], v, .1, `${f(s)} ÷ ${m} × 100 = ${f(v, 2)}.`, 'qc']; },
  r => { const u = r.int(5, 18) * 10, v = r.int(6, 30) * 100, p = r.int(6, 40) / 10, c = u * v / 1440 / p; return ['Creatinine clearance, in mL/min', [['Urine creatinine', u + ' mg/dL'], ['Volume', v + ' mL in 24 hours'], ['Serum creatinine', f(p) + ' mg/dL']], c, 1, `${u} × ${v} ÷ 1440 ÷ ${f(p)} = ${f(c)}.`, 'nitro']; },
  r => { const s = r.pick([50, 100, 200, 250]), as = r.int(20, 60) / 100, au = r.int(10, 95) / 100, v = au / as * s; return ['Concentration of the unknown, in mg/dL', [['Standard', s + ' mg/dL'], ['A of the standard', f(as, 2)], ['A of the unknown', f(au, 2)]], v, Math.max(1, v * .01), `${f(au, 2)} ÷ ${f(as, 2)} × ${s} = ${f(v)}.`, 'math']; },
  r => { const n = r.int(30, 300), d = r.pick([1, 10, 20, 100]), sq = r.pick([1, 4, 5, 9]), v = n * d / sq / .1; return ['Cells per µL', [['Cells counted', n], ['Large squares', sq], ['Dilution', d === 1 ? 'none' : `1:${d}`], ['Depth', '0.1 mm']], v, v * .006 + 1, `${n} × ${d} ÷ (${sq} × 0.1) = ${f(v, 0)}.`, 'cbc']; },
  r => { const c = r.int(2, 30), fe = c / 10, ml = fe * 50, x = ml / 30, n = Math.floor(x + .5) + 1; return ['Vials of RhIG (300 µg)', [['Fetal cells', f(fe) + '%'], ['Blood volume of the mother', '5,000 mL']], n, 0, `${f(fe)}% of 5,000 is ${f(ml, 0)} mL. ÷ 30 = ${f(x)}. Round, then add one: ${n}.`, 'hdfn']; },
  r => { const m = r.pick([12, 12.5, 13]), p = r.int(14, 45), i = r.pick([1, 1.1, 1.2]), v = (p / m) ** i; return ['INR', [['PT', p + ' s'], ['Mean normal PT', m + ' s'], ['ISI', i]], v, .06, `(${p} ÷ ${m}) to the power of ${i} = ${f(v, 2)}.`, 'coag']; },
];
export const sumsDrill = () => reader('sums', r => { const [name, rows, v, tol, why] = r.pick(SUMS)(r); return { stem: `${name}?`, pic: () => mini(null, rows), ok: x => near(x.replace(/[^\d.\-]/g, ''), v, tol), why }; }, { label: 'Your answer' });
export const sumsCount = SUMS.length, shiftCount = LIST.length;
