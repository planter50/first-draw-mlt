// Question makers. Each one builds a fresh question from a seed, so the numbers
// and cases change every time, and any question can be rebuilt from its id.
import { rng, newSeed } from './rng.js';
import { EXTRA } from './gen2.js';
import { TUBES, RANGES, CELLS, INCL, ORGS, CRYST, CASTS } from './facts.js';
import { domOf } from './topics.js';
import { ask } from './ask.js';

const mc = (good, bad) => [{ text: good, ok: true }, ...bad.map(t => ({ text: t, ok: false }))];
export const nf = (v, d = 1) => { const x = +(+v).toFixed(d); return Math.abs(x) >= 1000 ? x.toLocaleString('en-US') : String(x); };
function num(r, good, wrong, f = x => nf(x)) {
  const g = f(good), out = [];
  for (const w of [...r.shuffle(wrong), ...r.shuffle([good * 2, good / 2, good * 1.5, good * 3, good * .75, good * 10])]) { const t = f(w); if (w > 0 && isFinite(w) && t !== g && !out.includes(t)) out.push(t); if (out.length === 3) break; }
  return mc(g, out);
}
const pickBad = (r, good, all, n = 3) => r.shuffle([...new Set(all)].filter(x => x !== good)).slice(0, n);
const table = (stem, rows) => r => { const [c, a, w] = r.pick(rows); return { stem: ask(stem, c), opts: mc(a, pickBad(r, a, rows.map(x => x[1]))), why: w }; };
// Questions with their own wrong answers: [question, right, wrong, wrong, wrong, why]
const asks = rows => r => { const [q, a, b, c, d, why] = r.pick(rows); return { stem: q, opts: mc(a, [b, c, d]), why }; };
const G = (topic, diff, name, make) => ({ topic, dom: domOf(topic), diff, name, make });
const pc = v => nf(v, 1) + '%';

export const GENS = {
  // --- lab operations ---
  tube: G('draw', 1, 'Which tube?', table('Which tube do you draw for #?', [
    ['a complete blood count', 'Lavender, with EDTA', 'EDTA keeps the shape of the cells.'], ['hemoglobin A1c', 'Lavender, with EDTA', 'The test needs whole blood.'],
    ['a PT and an INR', 'Light blue, with citrate', 'Citrate takes calcium away, and the test gives it back.'], ['an aPTT', 'Light blue, with citrate', 'Fill it to the line.'], ['a D-dimer', 'Light blue, with citrate', 'All clotting tests use citrate.'],
    ['ammonia', 'Green, with heparin', 'On ice, and spun at once. Heparin itself adds no ammonia.'], ['an urgent chemistry panel', 'Green, with heparin', 'Plasma need not clot first.'],
    ['a glucose tolerance test that will be run hours later', 'Gray, with fluoride', 'Fluoride stops the cells from using glucose.'], ['a legal blood alcohol', 'Gray, with fluoride', 'Fluoride also keeps yeast and bacteria from making alcohol.'],
    ['a blood culture', 'Culture bottles, before all tubes', 'So that nothing else gets into the bottle.'], ['zinc and copper', 'Royal blue, free of metal', 'Other tubes and stoppers give off traces of metal.'],
  ])),
  order: G('draw', 2, 'Order of draw', r => { const T8 = TUBES.filter(t => t[3] <= 6 && t[0] !== 'Pink'); const a = r.pick(T8), b = r.pick(T8.filter(x => x[3] !== a[3])); const first = a[3] < b[3] ? a : b; return { stem: `You must draw a ${a[0].toLowerCase()} tube and a ${b[0].toLowerCase()} tube. Which one comes first?`, opts: mc(first[0], [a === first ? b[0] : a[0], 'It makes no difference', 'Draw them at the same time with a syringe']), why: `The order of draw is cultures, light blue, red or gold, green, lavender, gray. The later the tube, the more its additive would harm the others.` }; }),
  hemo: G('draw', 2, 'What does the sample do?', table('A sample is #. Which result is most affected?', [
    ['badly hemolyzed', 'Potassium, falsely high', 'Red cells are full of potassium. LD, AST, iron and magnesium rise as well.'],
    ['lipemic', 'Hemoglobin, falsely high', 'Fat scatters light, so hemoglobin and the MCHC read high.'],
    ['drawn above a running IV', 'Everything diluted except what is in the fluid', 'Draw from the other arm, or below the IV after it has been off for a while.'],
    ['left unspun for six hours', 'Glucose, falsely low', 'The cells go on using it: 5 to 7% an hour.'],
    ['drawn with the tourniquet on for three minutes', 'Protein and calcium, falsely high', 'Water leaves the vessel, so everything bound to protein rises.'],
    ['a light blue tube filled only halfway', 'PT and aPTT, falsely long', 'Too much citrate for the blood.'],
  ])),
  cvcalc: G('qc', 2, 'Work out the CV', r => { const mean = r.int(8, 40) * 5, sd = +(mean * (r.int(8, 60) / 1000)).toFixed(2), cv = sd / mean * 100;
    return { stem: `A control has a mean of ${mean} and a standard deviation of ${nf(sd, 2)}. What is the coefficient of variation?`, opts: num(r, cv, [sd / mean, mean / sd, sd * 100], x => pc(x)), why: `CV = SD \u00f7 mean \u00d7 100 = ${nf(sd, 2)} \u00f7 ${mean} \u00d7 100 = ${pc(cv)}. The CV lets you compare the precision of two methods.` }; }),
  sdrange: G('qc', 2, 'Inside how many SD?', r => { const mean = r.int(10, 30) * 10, sd = r.int(2, 9), k = r.pick([1, 2, 3]), v = mean + k * sd * r.pick([1, -1]);
    return { stem: `A control has a mean of ${mean} and an SD of ${sd}. Today it reads ${v}. How far from the mean is that?`, opts: mc(`${k} SD`, ['0.5 SD', '1 SD', '2 SD', '3 SD', '4 SD'].filter(x => x !== `${k} SD`).slice(0, 3)), why: `(${v} - ${mean}) \u00f7 ${sd} = ${v > mean ? '+' : '-'}${k}. About 95% of results fall inside 2 SD, and 99.7% inside 3 SD.` }; }),
  rule: G('qc', 2, 'Which Westgard rule?', table('#. Which rule is this?', [
    ['One control is 2.5 SD above the mean, and nothing else is unusual', '1-2s, a warning', 'One value past 2 SD happens by chance about once in twenty runs.'],
    ['One control is 3.4 SD below the mean', '1-3s, random error', 'Reject the run.'],
    ['Both levels in one run are more than 2 SD above the mean', '2-2s, systematic error', 'Both on the same side: think of calibration or reagent.'],
    ['In one run, one level is +2.3 SD and the other is -2.2 SD', 'R-4s, random error', 'The two differ by more than 4 SD.'],
    ['Four values in a row are more than 1 SD above the mean', '4-1s, systematic error', 'A drift has begun.'],
    ['Ten values in a row are above the mean', '10-x, systematic error', 'A shift, often after a new lot or a calibration.'],
  ])),
  dilq: G('math', 2, 'Correct a diluted result', r => { const d = r.pick([2, 4, 5, 10, 20]), v = r.int(40, 400); return { stem: `A result is too high to read, so you dilute the serum 1:${d} and get ${v} mg/dL. What do you report?`, opts: num(r, v * d, [v / d, v + d, v * (d - 1)], x => nf(x, 0) + ' mg/dL'), why: `Multiply by the dilution factor: ${v} \u00d7 ${d} = ${v * d} mg/dL.` }; }),
  makedil: G('math', 2, 'Make a dilution', r => { const d = r.pick([5, 10, 20, 50]), tot = r.pick([5, 10, 20]); const sample = tot / d; return { stem: `How do you make ${tot} mL of a 1:${d} dilution of serum?`, opts: mc(`${nf(sample, 2)} mL of serum and ${nf(tot - sample, 2)} mL of diluent`, [`${nf(sample, 2)} mL of serum and ${nf(tot, 2)} mL of diluent`, `${nf(sample * 2, 2)} mL of serum and ${nf(tot - sample * 2, 2)} mL of diluent`, `${nf(d, 0)} mL of serum and ${nf(tot - 1, 0)} mL of diluent`]), why: `1:${d} means 1 part in ${d} parts **in total**. ${tot} \u00f7 ${d} = ${nf(sample, 2)} mL of serum, brought up to ${tot} mL.` }; }),
  serial: G('math', 3, 'Serial dilution', r => { const f = r.pick([2, 5, 10]), n = r.int(2, 4); return { stem: `You make ${n} serial 1:${f} dilutions, one after the other. What is the final dilution?`, opts: num(r, Math.pow(f, n), [f * n, Math.pow(f, n - 1), f + n], x => '1:' + nf(x, 0)), why: `Serial dilutions **multiply**: ${Array.from({ length: n }, () => f).join(' \u00d7 ')} = 1:${Math.pow(f, n)}.` }; }),
  beerq: G('math', 2, 'Beer\u2019s law', r => { const as = r.int(30, 80) / 100, cs = r.pick([50, 100, 200, 250]), au = +(as * (r.int(30, 180) / 100)).toFixed(3); return { stem: `A standard of ${cs} mg/dL reads an absorbance of ${nf(as, 2)}. The unknown reads ${nf(au, 3)}. What is the concentration of the unknown?`, opts: num(r, au / as * cs, [as / au * cs, au * cs, cs - as * 10], x => nf(x, 1) + ' mg/dL'), why: `(A unknown \u00f7 A standard) \u00d7 concentration of the standard = (${nf(au, 3)} \u00f7 ${nf(as, 2)}) \u00d7 ${cs}.` }; }),
  pctsol: G('math', 2, 'Percent solution', r => { const g = r.pick([.9, 5, 10, 20, 2]), v = r.pick([100, 250, 500, 1000]); return { stem: `How many grams of solute are in ${v} mL of a ${nf(g, 1)}% (w/v) solution?`, opts: num(r, g * v / 100, [g * v, g / v, g * v / 1000], x => nf(x, 2) + ' g'), why: `Percent weight in volume is grams in **100 mL**. ${nf(g, 1)} g per 100 mL \u00d7 ${v / 100} = ${nf(g * v / 100, 2)} g.` }; }),
  statq: G('stats', 2, 'Sensitivity and specificity', r => { const tp = r.int(70, 98), fn = 100 - tp, fp = r.int(2, 25), tn = 100 - fp; const k = r.pick(['sn', 'sp', 'ppv']);
    const v = k === 'sn' ? tp : k === 'sp' ? tn : tp / (tp + fp) * 100;
    return { stem: `A test finds ${tp} of 100 sick people and gives a false alarm in ${fp} of 100 healthy people. What is its ${k === 'sn' ? 'sensitivity' : k === 'sp' ? 'specificity' : 'positive predictive value in this group'}?`, opts: num(r, v, [k === 'sn' ? tn : tp, fn, fp], x => pc(x)), why: k === 'sn' ? `Sensitivity = true positives \u00f7 all sick = ${tp} \u00f7 100.` : k === 'sp' ? `Specificity = true negatives \u00f7 all healthy = ${tn} \u00f7 100.` : `PPV = ${tp} \u00f7 (${tp} + ${fp}) = ${pc(v)}. It depends on how common the disease is.` }; }),
  phase: G('stats', 1, 'Which phase?', table('#. In which phase did the error happen?', [
    ['A tube is labeled with the wrong patient', 'Preanalytical', 'Most laboratory errors happen before the sample reaches the analyzer.'],
    ['The sample arrives two hours late and unspun', 'Preanalytical', ''],
    ['A control is out of range and the run is reported anyway', 'Analytical', ''],
    ['A bubble in the probe gives one wrong result', 'Analytical', ''],
    ['A critical value is not called for three hours', 'Postanalytical', ''],
    ['A result is typed into the wrong chart', 'Postanalytical', ''],
    ['A baby\u2019s bilirubin is different from yesterday\u2019s because the baby is better', 'In none of them: this is not an error', 'Real change is the reason why we test again.'],
  ])),
  instr: G('instr', 1, 'Which instrument principle?', table('# Which method is it?', [
    ['Light that the sample absorbs at one wavelength.', 'Spectrophotometry', 'Lamp, monochromator, cuvette, detector.'],
    ['Light given off at a longer wavelength, read at 90 degrees.', 'Fluorometry', 'Very sensitive.'],
    ['Light made by the reaction itself, with no lamp.', 'Chemiluminescence', 'Most immunoassays.'],
    ['Light scattered by particles, read at an angle.', 'Nephelometry', 'Specific proteins.'],
    ['A voltage across a membrane that only one ion crosses.', 'Potentiometry', 'Sodium, potassium, pH.'],
    ['The drop in the freezing point of a solution.', 'Osmometry', 'It sees alcohols.'],
    ['Cells blocking a current one at a time.', 'Impedance', 'Cell counters.'],
    ['Sorting molecules by mass and charge.', 'Mass spectrometry', 'Confirms drug screens.'],
  ])),
  safe: G('safety', 1, "Safety", asks([
    ["How do you dilute bleach for a blood spill?", "1 to 10", "1 to 1,000", "1 to 2", "1 to 500", "Fresh, and leave it for ten minutes."],
    ["How long do you rinse an eye after a splash?", "15 minutes", "1 minute", "3 minutes", "30 seconds", "Hold the lids open."],
    ["Which biosafety level is right for most clinical samples?", "Level 2", "Level 1", "Level 3", "Level 4", "Level 3 practices for *M. tuberculosis* and *Brucella*."],
    ["How do you use a fire extinguisher?", "Pull, aim, squeeze, sweep", "Aim, pull, shake, spray", "Shake, pull, push, spray", "Push, aim, turn, sweep", "Aim at the base of the fire."],
    ["What do you do first in a fire?", "Rescue people", "Put it out", "Close windows", "Save the samples", "RACE: rescue, alarm, contain, extinguish."],
    ["How do you mix acid and water?", "Acid into water", "Water into acid", "Both at once", "Never mix them", "Water poured on acid boils and spits."],
    ["You stick yourself with a used needle. What is the first step?", "Wash with soap and water", "Suck the wound", "Report it next week", "Pour bleach on it", "Then report at once. Treatment against HIV works best within hours."],
    ["Where does a broken glass tube with blood go?", "Sharps container", "Paper trash", "Red bag", "Sink", "Use tongs or a scoop, never your fingers."],
  ])),
  // --- hematology ---
  mcvq: G('cbc', 2, 'Work out an index', r => { const rbc = +(r.int(250, 560) / 100).toFixed(2), hct = r.int(22, 48), hgb = +(hct / 3 + r.int(-4, 4) / 10).toFixed(1); const k = r.pick(['mcv', 'mch', 'mchc']);
    const v = k === 'mcv' ? hct * 10 / rbc : k === 'mch' ? hgb * 10 / rbc : hgb * 100 / hct;
    return { stem: `Hemoglobin ${nf(hgb, 1)} g/dL, hematocrit ${hct}%, RBC ${nf(rbc, 2)} \u00d710\u2076/\u00b5L. What is the ${k.toUpperCase()}?`, opts: num(r, v, [k === 'mcv' ? hgb * 10 / rbc : hct * 10 / rbc, v / 10, v * 10], x => nf(x, 1) + (k === 'mcv' ? ' fL' : k === 'mch' ? ' pg' : ' g/dL')),
      why: k === 'mcv' ? `MCV = Hct \u00d7 10 \u00f7 RBC = ${hct} \u00d7 10 \u00f7 ${nf(rbc, 2)} = ${nf(v, 1)} fL. Normal is 80 to 100.` : k === 'mch' ? `MCH = Hgb \u00d7 10 \u00f7 RBC = ${nf(hgb, 1)} \u00d7 10 \u00f7 ${nf(rbc, 2)} = ${nf(v, 1)} pg.` : `MCHC = Hgb \u00d7 100 \u00f7 Hct = ${nf(hgb, 1)} \u00d7 100 \u00f7 ${hct} = ${nf(v, 1)} g/dL. Over 36 means a sample problem.` }; }),
  rule3: G('cbc', 2, 'The rule of three', r => { const rbc = +(r.int(300, 520) / 100).toFixed(2), ok = r.chance(.5); const hgb = +(rbc * 3 + (ok ? r.int(-2, 2) / 10 : r.pick([2.6, -2.4, 3.1]))).toFixed(1), hct = +(hgb * 3 + (ok ? r.int(-8, 8) / 10 : r.pick([7, -6]))).toFixed(0);
    return { stem: `RBC ${nf(rbc, 2)}, hemoglobin ${nf(hgb, 1)}, hematocrit ${hct}. Does the rule of three hold?`, opts: mc(ok ? 'Yes, the three agree' : 'No, something is wrong with the sample or the cells', [ok ? 'No, something is wrong with the sample or the cells' : 'Yes, the three agree', 'The rule of three only works in children', 'The rule compares the WBC with the platelets']), why: `RBC \u00d7 3 should be about the hemoglobin (${nf(rbc * 3, 1)}), and hemoglobin \u00d7 3 about the hematocrit (${nf(hgb * 3, 0)}). ${ok ? 'They agree here.' : 'They do not agree, so look for lipemia, cold agglutinins or truly odd cells.'}` }; }),
  reticq: G('heme', 2, 'Corrected reticulocytes', r => { const ret = +(r.int(10, 90) / 10).toFixed(1), hct = r.int(15, 38); const c = ret * hct / 45;
    return { stem: `Reticulocytes ${nf(ret, 1)}% with a hematocrit of ${hct}%. What is the corrected count?`, opts: num(r, c, [ret * 45 / hct, ret * hct / 100, ret / 45 * 100], x => pc(x)), why: `Retic % \u00d7 (Hct \u00f7 45) = ${nf(ret, 1)} \u00d7 (${hct} \u00f7 45) = ${pc(c)}. ${hct > 33 ? 'Normal is 0.5 to 1.5%.' : c >= 3 ? 'The marrow is answering.' : 'Weak for an anemia this deep.'}` }; }),
  corrwbc: G('cbc', 3, 'Correct the WBC', r => { const w = r.int(12, 60), n = r.int(8, 90); const c = w * 100 / (100 + n);
    return { stem: `The counter gives a WBC of ${w} \u00d710\u00b3/\u00b5L, and the smear shows ${n} nucleated red cells per 100 white cells. What is the corrected WBC?`, opts: num(r, c, [w * 100 / n, w - n, w * (100 + n) / 100], x => nf(x, 1)), why: `WBC \u00d7 100 \u00f7 (100 + nRBC) = ${w} \u00d7 100 \u00f7 ${100 + n} = ${nf(c, 1)}. Nucleated red cells are counted as white cells by the analyzer.` }; }),
  absq: G('wbc', 2, 'Absolute count', r => { const w = +(r.int(8, 240) / 10).toFixed(1), p = r.int(5, 85), k = r.pick(['neutrophils', 'lymphocytes', 'monocytes', 'eosinophils']);
    const a = w * p / 100;
    return { stem: `WBC ${nf(w, 1)} \u00d710\u00b3/\u00b5L with ${p}% ${k}. What is the absolute ${k.slice(0, -1)} count?`, opts: num(r, a, [w / p * 100, w * p, p / w], x => nf(x, 2) + ' \u00d710\u00b3/\u00b5L'), why: `WBC \u00d7 percent = ${nf(w, 1)} \u00d7 ${p / 100} = ${nf(a, 2)}. The absolute count tells the truth; the percentage alone can mislead.` }; }),
  hemocytq: G('cbc', 3, 'Hemocytometer math', r => { const n = r.int(40, 400), sq = r.pick([1, 4, 9]), d = r.pick([1, 10, 20, 100]); const c = n * d / (sq * .1);
    return { stem: `${n} cells are counted in ${sq} large square${sq > 1 ? 's' : ''} with a 1:${d} dilution. How many cells are there per \u00b5L?`, opts: num(r, c, [n * d / sq, n * d * sq * .1, n / (sq * d)], x => nf(x, 0)), why: `Cells \u00d7 dilution \u00f7 (squares \u00d7 depth) = ${n} \u00d7 ${d} \u00f7 (${sq} \u00d7 0.1) = ${nf(c, 0)} per \u00b5L. The chamber is 0.1 mm deep.` }; }),
  cellq: G('rbcm', 1, 'Name the red cell', r => { const c = r.pick(CELLS); return { stem: `A smear shows cells described as: ${c[1].toLowerCase()}. What are they?`, opts: mc(c[0], pickBad(r, c[0], CELLS.map(x => x[0]))), why: `${c[0]}. Think of ${c[2].toLowerCase()}.` }; }),
  cellmean: G('rbcm', 2, 'What does the shape mean?', r => { const c = r.pick(CELLS); return { stem: `What should you think of when you see ${c[0].toLowerCase()}s on a smear?`, opts: mc(c[2], pickBad(r, c[2], CELLS.map(x => x[2]))), why: `${c[0]}: ${c[1].toLowerCase()}.` }; }),
  inclq: G('rbcm', 2, 'Inclusions', r => { const i = r.pick(INCL.slice(0, 5)), k = r.chance(.5), nm = /s$/.test(i[0]) ? i[0] : 'a ' + i[0], made = /^[A-Z]{3}$/.test(i[1]) ? i[1] : i[1].toLowerCase(), why = `${i[0]}. Made of: ${made}. Stain: ${i[2]}. Think of: ${i[3]}.`;
    return k ? { stem: `You see ${nm} in some red cells. What do you think of?`, opts: mc(i[3], pickBad(r, i[3], INCL.map(x => x[3]))), why } : { stem: `A red cell inclusion is made of this: ${made}. What is it called?`, opts: mc(i[0], pickBad(r, i[0], INCL.map(x => x[0]))), why }; }),
  ironq: G('micro', 2, 'Read the iron studies', r => { const k = r.pick([
    ['iron low, TIBC high, ferritin 6', 'Iron deficiency'], ['iron low, TIBC low, ferritin 400', 'Anemia of chronic disease'],
    ['iron high, saturation 70%, ferritin 1,100', 'Hemochromatosis'], ['iron normal, ferritin normal, MCV 65, RBC 6.1', 'Thalassemia minor'],
    ['iron high, ringed sideroblasts in the marrow', 'Sideroblastic anemia']]);
    return { stem: `A patient has ${k[0]}. What fits best?`, opts: mc(k[1], pickBad(r, k[1], ['Iron deficiency', 'Anemia of chronic disease', 'Hemochromatosis', 'Thalassemia minor', 'Sideroblastic anemia'])), why: 'Ferritin is the store, and TIBC is the number of empty seats on transferrin.' }; }),
  satq: G('miner', 2, 'Transferrin saturation', r => { const fe = r.int(20, 220), tibc = r.int(220, 450); const s = fe / tibc * 100;
    return { stem: `Serum iron ${fe} \u00b5g/dL and TIBC ${tibc} \u00b5g/dL. What is the transferrin saturation?`, opts: num(r, s, [tibc / fe * 100, fe / (fe + tibc) * 100, fe * tibc / 1000], x => pc(x)), why: `Iron \u00f7 TIBC \u00d7 100 = ${fe} \u00f7 ${tibc} \u00d7 100 = ${pc(s)}. Normal is 20 to 50%.` }; }),
  anemia: G('macro', 2, 'Which anemia?', table('#. Which anemia fits?', [
    ['MCV 68, ferritin 5, RDW 19', 'Iron deficiency', 'Empty stores and uneven cells.'],
    ['MCV 118, hypersegmented neutrophils, high methylmalonic acid', 'B12 deficiency', 'Folate lack gives a normal methylmalonic acid.'],
    ['Spherocytes, DAT negative, raised osmotic fragility', 'Hereditary spherocytosis', 'The membrane, not an antibody.'],
    ['Bite cells and Heinz bodies after an antibiotic', 'G6PD deficiency', 'Do not test during the attack.'],
    ['Pancytopenia with a retic of 0.2% and an empty marrow', 'Aplastic anemia', ''],
    ['Normocytic anemia with a creatinine of 7', 'Anemia of kidney disease', 'Too little erythropoietin.'],
    ['Schistocytes, platelets 18, normal PT and aPTT', 'TTP', 'ADAMTS13 is missing.'],
  ])),
  hgbel: G('hgb', 2, 'Electrophoresis', table('#. What is it?', [
    ['HbA 60%, HbS 38%', 'Sickle cell trait', 'A is present, and there is more A than S.'],
    ['HbS 88%, HbF 9%, no HbA', 'Sickle cell disease', 'No HbA at all.'],
    ['HbA 55%, HbC 41%', 'HbC trait', 'C runs the slowest at alkaline pH.'],
    ['HbS 48%, HbC 46%, no HbA', 'HbSC disease', ''],
    ['HbF 92%, almost no HbA, a child of 9 months', 'Beta thalassemia major', ''],
    ['HbA 94%, HbA2 5.2%, MCV 64', 'Beta thalassemia minor', 'A raised HbA2 is the mark.'],
  ])),
  wbcq: G('wbc', 1, 'White cell jobs', table('Which cell #?', [
    ['fights bacteria and makes up half to two thirds of the white cells', 'Neutrophil', ''],
    ['rises in allergy and in parasite infections', 'Eosinophil', 'NAACP: neoplasm, allergy, Addison, connective tissue, parasites.'],
    ['holds dark granules full of histamine, and rises in CML', 'Basophil', ''],
    ['is the largest, and becomes a macrophage in the tissue', 'Monocyte', ''],
    ['makes antibodies after it becomes a plasma cell', 'B lymphocyte', ''],
    ['is destroyed by HIV and carries CD4', 'Helper T cell', ''],
  ])),
  matur: G('wbc', 2, 'Which stage?', table('#. Which stage is it?', [
    ['The last granulocyte stage that can still divide', 'Myelocyte', 'Secondary granules appear here.'],
    ['The first stage with dark primary granules', 'Promyelocyte', ''],
    ['A kidney-shaped nucleus, no longer dividing', 'Metamyelocyte', ''],
    ['A horseshoe nucleus with no thin filament', 'Band', ''],
    ['The last red cell stage with a nucleus', 'Orthochromic normoblast', 'The nucleus leaves at the end of this stage.'],
    ['A red cell that still holds RNA', 'Reticulocyte', 'Stained with new methylene blue.'],
  ])),
  leukq: G('leuk', 2, 'Which leukemia?', table('#. Which one is it?', [
    ['Auer rods and a positive myeloperoxidase in an adult', 'AML', 'Auer rods are only myeloid.'],
    ['TdT and CD10 positive blasts in a child', 'ALL', ''],
    ['t(15;17) with DIC and many Auer rods in one cell', 'APL', 'Treated with vitamin A acid.'],
    ['The Philadelphia chromosome with basophilia and a low LAP', 'CML', ''],
    ['Smudge cells and small mature lymphocytes in a 70-year-old', 'CLL', ''],
    ['TRAP positive cells with hairy edges and a dry tap', 'Hairy cell leukemia', ''],
    ['Teardrop cells, a dry tap and fibrosis in the marrow', 'Primary myelofibrosis', ''],
    ['A raised red cell mass with a **low** erythropoietin and JAK2', 'Polycythemia vera', ''],
  ])),
  pltq: G('plts', 2, 'Platelet problems', table('#. What is it?', [
    ['Giant platelets, a low count, and no answer to ristocetin alone', 'Bernard-Soulier syndrome', 'GP Ib is missing.'],
    ['A normal count, and **only** ristocetin works', 'Glanzmann thrombasthenia', 'GP IIb/IIIa is missing.'],
    ['A weak ristocetin response that normal plasma corrects', 'von Willebrand disease', ''],
    ['No answer to arachidonic acid, and the patient takes a tablet each morning', 'Aspirin', ''],
    ['Clumps on the smear in a well patient with a reported count of 40', 'EDTA clumping', 'Redraw in citrate and multiply by 1.1.'],
    ['A drop by half on day 7 of heparin, with a new clot', 'Heparin-induced thrombocytopenia', ''],
  ])),
  coagq: G('coag', 2, 'Which factor or pathway?', table('#. What does it point to?', [
    ['A long aPTT with a normal PT', 'The intrinsic pathway: XII, XI, IX or VIII', ''],
    ['A long PT with a normal aPTT', 'Factor VII', 'The shortest half-life, so it falls first with warfarin.'],
    ['Both PT and aPTT long, with a low fibrinogen', 'The common pathway or DIC', ''],
    ['Normal PT and aPTT, with late bleeding and a clot that dissolves in 5 M urea', 'Factor XIII', 'No routine test sees it.'],
    ['A long aPTT that corrects with normal plasma', 'A missing factor', ''],
    ['A long aPTT that does **not** correct with normal plasma', 'An inhibitor', 'Lupus anticoagulant, or an antibody against a factor.'],
  ])),
  inrq: G('coag', 2, 'Work out the INR', r => { const m = r.pick([11.5, 12, 12.5, 13]), p = +(m * (r.int(110, 350) / 100)).toFixed(1), isi = r.pick([1.0, 1.1, 1.2]); const inr = Math.pow(p / m, isi);
    return { stem: `The patient\u2019s PT is ${nf(p, 1)} s, the mean normal PT is ${nf(m, 1)} s, and the ISI is ${nf(isi, 1)}. What is the INR?`, opts: num(r, inr, [p / m + isi, p - m, (p / m) / isi], x => nf(x, 1)), why: `(patient \u00f7 mean normal) to the power of the ISI = (${nf(p, 1)} \u00f7 ${nf(m, 1)})^${nf(isi, 1)} = ${nf(inr, 1)}. The usual warfarin target is 2 to 3.` }; }),
  bleedq: G('bleed', 2, 'Read the clotting panel', table('#. What fits?', [
    ['PT normal, aPTT long, factor VIII 2%', 'Hemophilia A', ''],
    ['PT normal, aPTT long, factor IX 3%', 'Hemophilia B', ''],
    ['PT long, aPTT long, fibrinogen low, D-dimer very high, platelets low', 'DIC', ''],
    ['PT long, aPTT normal, factor V normal', 'Vitamin K lack or warfarin', 'A normal factor V points away from the liver.'],
    ['PT long, aPTT long, factor V **low**, albumin low', 'Liver disease', ''],
    ['A long aPTT with no bleeding, and the mix does not correct', 'Lupus anticoagulant', 'It causes clots, not bleeding.'],
  ])),
  // --- chemistry ---
  gluq: G('carb', 1, 'Glucose cutoffs', table('#. What does it mean?', [
    ['A fasting glucose of 88 mg/dL', 'Normal', '70 to 99.'],
    ['A fasting glucose of 114 mg/dL, twice', 'Prediabetes', '100 to 125.'],
    ['A fasting glucose of 139 mg/dL, twice', 'Diabetes', '126 or more.'],
    ['An HbA1c of 6.0%', 'Prediabetes', '5.7 to 6.4%.'],
    ['An HbA1c of 7.4%', 'Diabetes', '6.5% or more.'],
    ['A glucose of 232 mg/dL two hours after 75 g of glucose', 'Diabetes', '200 or more at two hours.'],
    ['A random glucose of 38 mg/dL with confusion', 'Hypoglycemia, a critical value', 'Phone it at once.'],
    ['A fasting glucose of 108 mg/dL in a sample left unspun for five hours', 'Unreliable: the glucose has fallen', 'The true value was higher.'],
  ])),
  ldlq: G('lipid', 2, 'Friedewald', r => { const hdl = r.int(28, 70), tg = r.int(60, 380), ldl = r.int(70, 190); const tc = ldl + hdl + Math.round(tg / 5);
    return { stem: `Total cholesterol ${tc}, HDL ${hdl}, triglycerides ${tg} mg/dL. What is the calculated LDL?`, opts: num(r, ldl, [tc - hdl, tc - hdl - tg, tc - tg / 5], x => nf(x, 0) + ' mg/dL'), why: `Total - HDL - (triglycerides \u00f7 5) = ${tc} - ${hdl} - ${Math.round(tg / 5)} = ${ldl}. It cannot be used above 400 mg/dL of triglycerides.` }; }),
  enzq: G('enz', 2, 'Which enzyme or organ?', table('#. Where does it come from?', [
    ['The most specific enzyme for liver cells', 'ALT', ''],
    ['Raised ALP with a normal GGT in an older man with bone pain', 'Bone', ''],
    ['Raised ALP with a raised GGT and a direct bilirubin', 'Blocked bile ducts', ''],
    ['AST more than twice ALT with a high GGT', 'Alcohol', ''],
    ['The most specific enzyme for the pancreas', 'Lipase', 'It also stays up longer than amylase.'],
    ['CK made almost only by the heart', 'CK-MB', ''],
    ['A flipped LD-1 over LD-2 pattern', 'Heart or hemolysis', ''],
  ])),
  cardq: G('card', 2, 'Cardiac markers', table('#. Which marker?', [
    ['Rises first, within 1 to 4 hours, but is not specific', 'Myoglobin', ''],
    ['The best marker, and it stays raised for 7 to 14 days', 'Troponin', ''],
    ['Useful for a **second** heart attack three days after the first', 'CK-MB', 'It is back to normal in 2 to 3 days.'],
    ['Rises when the ventricles are stretched in heart failure', 'BNP', ''],
    ['Chest pain that began five days ago', 'Troponin', 'Still raised. Myoglobin and CK-MB have gone.'],
  ])),
  bunq: G('nitro', 2, 'BUN to creatinine ratio', r => { const k = r.pick(['pre', 'renal']), cr = +(r.int(k === 'pre' ? 90 : 220, k === 'pre' ? 180 : 700) / 100).toFixed(1); const bun = Math.round(cr * (k === 'pre' ? r.int(25, 45) : r.int(10, 18)));
    return { stem: `BUN ${bun} mg/dL with a creatinine of ${nf(cr, 1)} mg/dL. What does the ratio suggest?`, opts: mc(k === 'pre' ? 'Too little blood reaching the kidney, such as dehydration' : 'Disease of the kidney itself', ['Failure of the liver', 'A normal result for a grown person', k === 'pre' ? 'Disease of the kidney itself' : 'Too little blood reaching the kidney, such as dehydration']), why: `${bun} \u00f7 ${nf(cr, 1)} = ${nf(bun / cr, 0)}. A ratio over 20 points to a cause **before** the kidney, and 10 to 20 with both raised points to the kidney itself.` }; }),
  crclq: G('nitro', 3, 'Creatinine clearance', r => { const u = r.int(60, 160), v = r.pick([1200, 1440, 1800, 2160]), p = +(r.int(80, 300) / 100).toFixed(1); const cl = u * (v / 1440) / p;
    return { stem: `Urine creatinine ${u} mg/dL, volume ${v} mL in 24 hours, serum creatinine ${nf(p, 1)} mg/dL. What is the uncorrected clearance?`, opts: num(r, cl, [u * v / p, u / p * 1440 / v, u * v / (p * 1440) * 10], x => nf(x, 0) + ' mL/min'), why: `U \u00d7 V \u00f7 P with V in **mL per minute**: ${u} \u00d7 (${v} \u00f7 1,440) \u00f7 ${nf(p, 1)} = ${nf(cl, 0)} mL/min.` }; }),
  gapq: G('lytes', 2, 'Anion gap', r => { let na, cl, co2, g; do { cl = r.int(94, 112); co2 = r.int(6, 28); g = r.pick([r.int(8, 15), r.int(18, 34), r.int(3, 5)]); na = cl + co2 + g; } while (na < 128 || na > 150); const w = x => x > 16 ? ', high' : x < 7 ? ', low' : ', normal', f = x => x + w(x), bad = [...new Set([na - cl, cl + co2 - na + 2 * co2, g + 10, g > 12 ? g - 10 : g + 20, cl - co2])].filter(x => x > 0 && x !== g).slice(0, 3);
    return { stem: `Sodium ${na}, chloride ${cl}, bicarbonate ${co2} mmol/L. What is the anion gap, and is it normal?`, opts: mc(f(g), bad.map(f)), why: `Na - (Cl + HCO3) = ${na} - ${cl + co2} = ${g}. Normal is 7 to 16.${g > 16 ? ' A high gap: think of MUDPILES.' : g < 7 ? ' A low gap: low albumin, a myeloma protein or an error.' : ''}` }; }),
  osmq: G('lytes', 3, 'Osmolality', r => { const na = r.int(128, 150), glu = r.pick([90, 180, 400, 600]), bun = r.int(8, 60); const o = 2 * na + glu / 18 + bun / 2.8;
    return { stem: `Sodium ${na}, glucose ${glu} mg/dL, BUN ${bun} mg/dL. What is the calculated osmolality?`, opts: num(r, o, [2 * na + glu + bun, 2 * na, na + glu / 18 + bun / 2.8], x => nf(x, 0) + ' mOsm/kg'), why: `2 \u00d7 Na + glucose \u00f7 18 + BUN \u00f7 2.8 = ${2 * na} + ${nf(glu / 18, 1)} + ${nf(bun / 2.8, 1)} = ${nf(o, 0)}. A measured value more than 10 above this means an alcohol.` }; }),
  abgq: G('gas', 3, 'Read a blood gas', r => { const k = r.pick([
    [7.25, 60, 26, 'Respiratory acidosis'], [7.50, 28, 22, 'Respiratory alkalosis'], [7.22, 26, 11, 'Metabolic acidosis'], [7.53, 46, 37, 'Metabolic alkalosis'], [7.31, 58, 29, 'Respiratory acidosis'], [7.47, 32, 23, 'Respiratory alkalosis']]);
    return { stem: `pH ${nf(k[0], 2)}, pCO2 ${k[1]} mmHg, HCO3 ${k[2]} mmol/L. What is it?`, opts: mc(k[3], pickBad(r, k[3], ['Respiratory acidosis', 'Respiratory alkalosis', 'Metabolic acidosis', 'Metabolic alkalosis'])), why: `The pH is ${k[0] < 7.35 ? 'acid' : 'alkaline'}. ${k[3].startsWith('Resp') ? 'pCO2 explains it, so it is respiratory. ROME: respiratory opposite.' : 'Bicarbonate explains it, so it is metabolic. ROME: metabolic equal.'}` }; }),
  caq: G('miner', 2, 'Corrected calcium', r => { const alb = +(r.int(15, 38) / 10).toFixed(1), ca = +(r.int(62, 92) / 10).toFixed(1); const c = ca + .8 * (4 - alb);
    return { stem: `Total calcium ${nf(ca, 1)} mg/dL with an albumin of ${nf(alb, 1)} g/dL. What is the corrected calcium?`, opts: num(r, c, [ca - .8 * (4 - alb), ca + (4 - alb), ca * 4 / alb], x => nf(x, 1) + ' mg/dL'), why: `Calcium + 0.8 \u00d7 (4 - albumin) = ${nf(ca, 1)} + 0.8 \u00d7 ${nf(4 - alb, 1)} = ${nf(c, 1)}. Normal is 8.6 to 10.2.` }; }),
  thyq: G('endo', 2, 'Thyroid', table('#. What is it?', [
    ['TSH 22, free T4 low', 'Primary hypothyroidism', 'The gland fails and the pituitary shouts.'],
    ['TSH 0.02, free T4 high', 'Primary hyperthyroidism', ''],
    ['TSH 6.8, free T4 normal', 'Subclinical hypothyroidism', ''],
    ['TSH low, free T4 low, after pituitary surgery', 'Secondary hypothyroidism', 'Both low: the boss has gone.'],
    ['Total T4 high, free T4 normal, in pregnancy', 'A normal result', 'Estrogen raises the carrier protein.'],
  ])),
  tdmq: G('drug', 2, "Drug monitoring", asks([
    ["When do you draw a trough?", "Just before the next dose", "One hour after the dose", "In the middle between doses", "At any time", "It is the lowest level."],
    ["After how many half-lives is a steady state reached?", "About 5", "About 1", "About 2", "About 20", "After 5, 97% is there."],
    ["Which tube must **not** be used for lithium?", "Lithium heparin", "Plain red", "Sodium heparin", "Gel tube", "The tube itself adds lithium."],
    ["Which sample is used for tacrolimus?", "EDTA whole blood", "Serum", "Citrated plasma", "Urine", "The drug sits in the red cells."],
    ["How long after a dose do you wait for a digoxin level?", "6 to 8 hours or more", "30 minutes", "1 hour", "2 hours", "It needs time to leave the blood and reach the tissues."],
    ["Albumin is low. Which phenytoin level do you need?", "The free level", "The total level", "The peak level", "The urine level", "Only the free part works."],
    ["Which drug damages ears and kidneys, and is followed by its trough?", "Gentamicin", "Digoxin", "Lithium", "Carbamazepine", "An aminoglycoside."],
  ])),
  toxq: G('drug', 2, 'Poisons', table('#. Which poison?', [
    ['A high osmolal gap, a high anion gap and blindness', 'Methanol', 'It becomes formic acid.'],
    ['A high osmolal gap, a high anion gap and oxalate crystals', 'Ethylene glycol', ''],
    ['A high osmolal gap, ketones and **no** acidosis', 'Isopropanol', 'It becomes acetone.'],
    ['An early respiratory alkalosis followed by a metabolic acidosis', 'Salicylate', ''],
    ['Cherry-red skin with a normal pulse oximeter reading', 'Carbon monoxide', 'Use co-oximetry.'],
    ['A low cholinesterase after work on a farm', 'Organophosphate', ''],
  ])),
  biliq: G('bili', 2, 'Jaundice', table('#. Which kind of jaundice?', [
    ['Total 5.0, direct 0.3, high retics, no bilirubin in the urine', 'Before the liver: hemolysis', 'Indirect bilirubin cannot reach the urine.'],
    ['Total 10, direct 8.5, pale stool, no urobilinogen', 'After the liver: a blocked duct', ''],
    ['Total 8, direct 4.6, ALT 700', 'In the liver: hepatitis', ''],
    ['Total 2.2, almost all indirect, in a well adult who has been fasting', 'Gilbert syndrome', ''],
    ['A 3-day-old with a total of 13, almost all indirect', 'Newborn jaundice', ''],
  ])),
  // --- blood bank ---
  abotype: G('abo', 2, 'Read the ABO', r => { const T = { O: [0, 0, 4, 4], A: [4, 0, 0, 4], B: [0, 4, 4, 0], AB: [4, 4, 0, 0] }, t = r.pick(Object.keys(T)), v = T[t];
    return { stem: 'What is the blood type?', ex: `Anti-A: ${v[0]}+\nAnti-B: ${v[1]}+\nA1 cells: ${v[2]}+\nB cells: ${v[3]}+`.replace(/0\+/g, '0'), opts: mc(t, pickBad(r, t, ['O', 'A', 'B', 'AB'])), why: `The forward test shows ${t === 'O' ? 'no antigens' : 'the ' + t + ' antigen'}, and the reverse shows ${t === 'AB' ? 'no antibodies' : 'anti-' + (t === 'O' ? 'A and anti-B' : t === 'A' ? 'B' : 'A')}. The two sides agree.` }; }),
  abogive: G('xm', 2, 'Who can get what?', r => { const RB = { O: ['O'], A: ['A', 'O'], B: ['B', 'O'], AB: ['AB', 'A', 'B', 'O'] }, PL = { O: ['O', 'A', 'B', 'AB'], A: ['A', 'AB'], B: ['B', 'AB'], AB: ['AB'] };
    const p = r.pick(['O', 'A', 'B', 'AB']), rbc = r.chance(.6), ok = rbc ? RB[p] : PL[p], unit = r.pick(['O', 'A', 'B', 'AB']);
    return { stem: `A type ${p} patient needs ${rbc ? 'red cells' : 'plasma'}. May a type ${unit} unit be given?`, opts: mc(ok.includes(unit) ? 'Yes' : 'No', ['Yes', 'No', 'Only in an emergency', 'Only after a full crossmatch'].filter(x => x !== (ok.includes(unit) ? 'Yes' : 'No')).slice(0, 3)), why: rbc ? `Red cells must lack the antigen the patient has an antibody against. A type ${p} patient may receive ${RB[p].join(', ')}.` : `Plasma must lack the antibody. A type ${p} patient may receive plasma from ${PL[p].join(', ')}. AB is the universal plasma donor.` }; }),
  rhnot: G('rh', 2, 'Rh notation', r => { const H = { R1: 'DCe', R2: 'DcE', R0: 'Dce', r: 'dce', "r'": 'dCe', "r''": 'dcE' }, k = r.pick(Object.keys(H));
    const ask = r.chance(.5);
    return ask ? { stem: `Which antigens does the haplotype ${k} carry?`, opts: mc(H[k].replace(/d/g, '').split('').join(', ') || 'c and e only', pickBad(r, H[k].replace(/d/g, '').split('').join(', '), Object.values(H).map(v => v.replace(/d/g, '').split('').join(', ') || 'c and e only'))), why: `${k} is ${H[k]}. R means D is there, 1 or \u2032 means C, and 2 or \u2033 means E.` }
      : { stem: `Which Wiener name goes with the Fisher-Race haplotype ${H[k]}?`, opts: mc(k, pickBad(r, k, Object.keys(H))), why: `${H[k]} is ${k}.` }; }),
  enzeff: G('bgs', 2, 'What do enzymes do?', r => { const A = { Fya: 'Destroyed', Fyb: 'Destroyed', M: 'Destroyed', N: 'Destroyed', S: 'Destroyed', Jka: 'Made stronger', E: 'Made stronger', c: 'Made stronger', Lea: 'Made stronger', P1: 'Made stronger', K: 'Not changed', k: 'Not changed' };
    const a = r.pick(Object.keys(A));
    return { stem: `What do ficin and papain do to the ${a} antigen?`, opts: mc(A[a], pickBad(r, A[a], ['Destroyed', 'Made stronger', 'Not changed', 'Only changed below 20 \u00b0C'])), why: `Enzymes **destroy** Duffy and MNS, **strengthen** Rh, Kidd, Lewis, I and P1, and leave **Kell** alone.` }; }),
  absys: G('bgs', 2, 'Which system?', table('#. Which blood group antibody?', [
    ['Fades away and comes back fast, and causes delayed reactions', 'Anti-Jk(a)', 'Kidd.'],
    ['Destroyed by enzymes, and the antigen is missing in many West Africans', 'Anti-Fy(a)', 'Duffy.'],
    ['Second only to anti-D in how easily it is made, and enzymes do not change it', 'Anti-K', 'Kell.'],
    ['Reacts in the cold, and saliva from a secretor neutralizes it', 'Anti-Le(a)', 'Lewis.'],
    ['Clumps all adult cells in the cold after *Mycoplasma* pneumonia', 'Anti-I', ''],
    ['A cold antibody that enzymes destroy, usually harmless', 'Anti-M', 'MNS.'],
  ])),
  rhigq: G('hdfn', 3, 'How much RhIG?', r => { const f = +(r.int(2, 48) / 10).toFixed(1); const ml = f * 50, v = ml / 30, rounded = (v - Math.floor(v) === .5 ? Math.ceil(v) : Math.round(v)) + 1;
    return { stem: `A Kleihauer-Betke test shows ${nf(f, 1)}% fetal cells. How many 300 \u00b5g vials of RhIG are needed?`, opts: num(r, rounded, [Math.ceil(v), Math.round(v), rounded + 1], x => nf(x, 0)), why: `${nf(f, 1)}% \u00d7 5,000 mL = ${nf(ml, 0)} mL. ${nf(ml, 0)} \u00f7 30 = ${nf(v, 2)}. Round to the nearest whole number (0.5 rounds up), then **add one**: ${rounded}.` }; }),
  unitq: G('xm', 3, 'How many units to test?', r => { const A = [['anti-K', .91], ['anti-Jk(a)', .23], ['anti-E', .71], ['anti-Fy(a)', .34], ['anti-c', .20]], a = r.pick(A), need = r.int(1, 4); const n = Math.ceil(need / a[1]);
    return { stem: `A patient with ${a[0]} needs ${plural2(need, 'unit')}. About ${Math.round(a[1] * 100)}% of donors lack the antigen. How many units must you screen?`, opts: num(r, n, [need, Math.round(need * a[1]), n + 2], x => nf(x, 0)), why: `Units needed \u00f7 the part of donors that are negative = ${need} \u00f7 ${a[1]} = ${nf(need / a[1], 1)}, rounded up to ${n}.` }; }),
  datq: G('dat', 2, 'DAT or IAT?', table('#. Which test?', [
    ['A newborn with jaundice whose mother is type O', 'DAT', 'The antibody is already on the cells.'],
    ['An antibody screen before surgery', 'IAT', ''],
    ['An antiglobulin crossmatch', 'IAT', ''],
    ['A suspected transfusion reaction', 'DAT', ''],
    ['A weak D test on a donor unit', 'IAT', ''],
    ['Working out whether an anemia is autoimmune', 'DAT', ''],
    ['Reading an ABO forward type', 'Neither: it needs no antiglobulin', 'Immediate spin only.'],
    ['Testing saliva for secretor status', 'Neither: that is a neutralization test', ''],
  ])),
  rxnq: G('rxn', 2, 'Which transfusion reaction?', table('#. Which reaction?', [
    ['Fever, back pain and red urine ten minutes in', 'Acute hemolytic', 'The wrong ABO until proven otherwise.'],
    ['A rise of 1.5 \u00b0C with chills and nothing else', 'Febrile nonhemolytic', ''],
    ['Hives and itching in a patient who is otherwise well', 'Allergic', ''],
    ['Shock within minutes with no fever, in IgA deficiency', 'Anaphylactic', ''],
    ['Breathlessness within 6 hours with **low** blood pressure and fever', 'TRALI', 'Donor antibodies against white cells.'],
    ['Breathlessness with **high** blood pressure and a high BNP', 'TACO', 'Too much, too fast.'],
    ['A high fever and shock during a platelet transfusion', 'Septic', 'Bacteria grow at room temperature.'],
    ['Hemoglobin falling nine days later with a positive DAT', 'Delayed hemolytic', 'Often anti-Jk(a).'],
  ])),
  compq: G('comp', 2, "Components", asks([
    ["At which temperature are red cells stored?", "1 to 6 °C", "20 to 24 °C", "-18 °C", "37 °C", "42 days with an additive."],
    ["At which temperature are platelets stored?", "20 to 24 °C", "1 to 6 °C", "-18 °C", "-65 °C", "Always moving."],
    ["How long is thawed, pooled cryoprecipitate good, if it was pooled in an open system?", "4 hours", "24 hours", "5 days", "1 hour", "6 hours for single units."],
    ["How much does one red cell unit raise hemoglobin?", "1 g/dL", "3 g/dL", "0.1 g/dL", "5 g/dL", "And the hematocrit by 3%."],
    ["Which product prevents graft-versus-host disease?", "Irradiated", "Washed", "Leukoreduced", "CMV negative", "Radiation stops lymphocytes from dividing."],
    ["Which product suits a patient with IgA deficiency and anaphylaxis?", "Washed red cells", "Irradiated red cells", "Fresh frozen plasma", "Cryoprecipitate", "The plasma, with its IgA, is gone."],
    ["Which product has the most fibrinogen in a small volume?", "Cryoprecipitate", "Plasma", "Platelets", "Albumin", "At least 150 mg in each unit."],
    ["How long do red cells keep after irradiation, at most?", "28 days", "42 days", "5 days", "1 year", "Or until the old date, if that is sooner. Potassium leaks out."],
  ])),
  donq: G('comp', 1, "Donor rules", asks([
    ["What is the lowest hemoglobin for a woman who gives whole blood?", "12.5 g/dL", "10.0 g/dL", "11.0 g/dL", "14.0 g/dL", "13.0 for men."],
    ["How much must a donor weigh, at least?", "110 lb (50 kg)", "90 lb (41 kg)", "130 lb (59 kg)", "150 lb (68 kg)", "One unit is about 10% of the blood of a person of 50 kg."],
    ["How long is the wait between whole blood donations?", "8 weeks", "2 weeks", "4 weeks", "6 months", "56 days."],
    ["What is the highest temperature at donation?", "99.5 °F", "98.6 °F", "100.4 °F", "101.0 °F", "37.5 °C."],
    ["Which infection does **not** belong to the routine tests of US donors?", "Hepatitis A", "Hepatitis B", "Hepatitis C", "HIV", "Also tested: syphilis, HTLV and West Nile virus."],
    ["A donor took aspirin yesterday. What can he **not** give today?", "Platelets by apheresis", "Whole blood", "Plasma", "Double red cells", "His platelets would not work. The wait is 2 days."],
  ])),
  // --- immunology and serology ---
  igq: G('imm', 1, 'Antibody classes', table('#. Which class?', [
    ['Crosses the placenta', 'IgG', ''],
    ['Five units joined, first to appear, best at clumping', 'IgM', ''],
    ['Found in tears, saliva and breast milk', 'IgA', ''],
    ['Sits on mast cells and causes allergy', 'IgE', ''],
    ['Most of the antibody in serum', 'IgG', '75 to 80%.'],
    ['Found in a newborn and proves that the baby was infected', 'IgM', 'It does not cross the placenta.'],
  ])),
  hyper: G('auto', 2, 'Hypersensitivity', table('#. Which type?', [
    ['Hay fever and anaphylaxis, within minutes, with IgE', 'Type I', ''],
    ['A hemolytic transfusion reaction', 'Type II', ''],
    ['Hemolytic disease of the newborn', 'Type II', ''],
    ['Lupus and serum sickness from immune complexes', 'Type III', ''],
    ['The tuberculin skin test read at 48 to 72 hours', 'Type IV', ''],
    ['Contact rash from poison ivy', 'Type IV', ''],
  ])),
  anaq: G('auto', 2, 'Autoantibodies', table('#. Which antibody?', [
    ['Specific for lupus, and tracks the kidney disease', 'Anti-dsDNA', ''],
    ['More specific than rheumatoid factor for rheumatoid arthritis', 'Anti-CCP', ''],
    ['Hashimoto thyroiditis', 'Anti-TPO', ''],
    ['Primary biliary cholangitis', 'Anti-mitochondrial', ''],
    ['Celiac disease', 'Tissue transglutaminase IgA', ''],
    ['Granulomatosis with polyangiitis', 'c-ANCA', ''],
    ['A nucleolar ANA pattern', 'Scleroderma antibodies', ''],
  ])),
  hbvq: G('infser', 3, 'Hepatitis B', r => { const C = [
    ['HBsAg -, anti-HBc -, anti-HBs +', 'Vaccinated', 'A vaccine never gives anti-HBc.'],
    ['HBsAg -, anti-HBc +, anti-HBs +', 'Recovered from an earlier infection', ''],
    ['HBsAg +, anti-HBc IgM +, HBeAg +', 'Acute infection', ''],
    ['HBsAg -, anti-HBc IgM +, anti-HBs -', 'The window period', 'Anti-HBc IgM is the only marker.'],
    ['HBsAg + for 9 months, anti-HBs -', 'Chronic infection', '']];
    const k = r.pick(C);
    return { stem: `${k[0]}. What does this mean?`, opts: mc(k[1], pickBad(r, k[1], C.map(x => x[1]))), why: k[2] || 'Anti-HBc separates a vaccine from a real infection.' }; }),
  titerq: G('sero', 2, 'Titer change', r => { const a = Math.pow(2, r.int(2, 6)), f = r.pick([1, 2, 4, 8]); const b = a * f;
    return { stem: `A titer is ${a} at the start and ${b} three weeks later. What does that mean?`, opts: mc(f >= 4 ? 'A new infection: this is a fourfold or greater rise' : 'Nothing: that is within the error of the method', ['A new infection: this is a fourfold or greater rise', 'Nothing: that is within the error of the method', 'A cure: antibodies fall when treatment has worked', 'A mix-up: two samples can never be this similar'].filter(x => x !== (f >= 4 ? 'A new infection: this is a fourfold or greater rise' : 'Nothing: that is within the error of the method')).slice(0, 3)), why: `${f === 1 ? 'No change at all.' : `${b} is ${f} times ${a}, which is ${Math.log2(f)} tube${f === 2 ? '' : 's'}.`} A **fourfold** (two-tube) rise proves a new infection. Always run both samples together.` }; }),
  // --- urine and body fluids ---
  dipq: G('uachem', 2, "Urine strip traps", asks([
    ["Which substance hides blood and glucose on the strip?", "Vitamin C", "Protein", "Urea", "Bilirubin", "It uses up the oxygen that the pads need."],
    ["Which protein does the strip miss?", "Bence Jones protein", "Albumin", "Hemoglobin", "Myoglobin", "Use sulfosalicylic acid or immunofixation."],
    ["Which ketone does the strip miss?", "Beta-hydroxybutyrate", "Acetoacetate", "Glucose", "Creatinine", "It is the largest part in ketoacidosis."],
    ["The blood pad is positive. There are no red cells, and the plasma is clear. What is it?", "Myoglobin", "Hemoglobin", "Bilirubin", "Porphyrin", "Hemoglobin would color the plasma pink."],
    ["The glucose pad is negative in a baby, and the copper test is positive. Which sugar is it?", "Galactose", "Glucose", "Sucrose", "Starch", "Think of galactosemia. Sucrose does not reduce copper."],
    ["What does the specific gravity pad **not** see?", "Glucose", "Sodium", "Potassium", "Chloride", "It measures ions. A refractometer sees everything."],
    ["Why is the nitrite pad often negative in a real infection?", "Urine stayed too short in the bladder", "Urine was too acid", "Too many white cells", "Too much protein", "It takes about 4 hours. Some germs never make it."],
  ])),
  castq: G('uamic', 2, 'Casts and cells', r => { const c = r.pick(CASTS); return { stem: `A urine sediment shows ${c[0].toLowerCase()} casts. What do they mean?`, opts: mc(c[2], pickBad(r, c[2], CASTS.map(x => x[2]))), why: `${c[0]} cast: ${c[1].toLowerCase()}. Casts are made in the tubule, so they always mean the **kidney**.` }; }),
  crysq: G('uamic', 2, 'Crystals', r => { const c = r.pick(CRYST), k = r.chance(.5);
    return k ? { stem: `Which crystal looks like this: ${c[2].toLowerCase()}?`, opts: mc(c[0], pickBad(r, c[0], CRYST.map(x => x[0]))), why: `${c[0]}, found in **${c[1]}** urine. ${c[3]}.` }
      : { stem: `In which urine do ${c[0].toLowerCase()} crystals form?`, opts: mc(c[1] === 'acid' ? 'Acid urine' : 'Alkaline urine', [c[1] === 'acid' ? 'Alkaline urine' : 'Acid urine', 'Only in a refrigerated sample', 'Only at a pH of exactly 7']), why: `${c[0]}: ${c[2].toLowerCase()}, in ${c[1]} urine. ${c[3]}.` }; }),
  csfq: G('fluid', 2, "Body fluids", asks([
    ["4,000 cells, mostly neutrophils, glucose 10 mg/dL. What is it?", "Bacterial meningitis", "Viral meningitis", "Multiple sclerosis", "A normal fluid", "Bacteria and white cells use up the glucose."],
    ["200 cells, mostly lymphocytes, normal glucose. What is it?", "Viral meningitis", "Bacterial meningitis", "A traumatic tap", "Guillain-Barré syndrome", "Protein is only a little high."],
    ["All three tubes are equally red, and the fluid is yellow after spinning. What is it?", "A true bleed", "A traumatic tap", "An infection", "An old tube", "The yellow is called xanthochromia."],
    ["Needles in joint fluid are yellow when parallel to the slow ray. What is it?", "Gout", "Pseudogout", "Infection", "Cortisone crystals", "Monosodium urate."],
    ["Rhomboids in joint fluid are blue when parallel to the slow ray. What is it?", "Pseudogout", "Gout", "Infection", "Cholesterol", "Calcium pyrophosphate: ABC, aligned blue calcium."],
    ["Fluid protein is 4.1 and serum protein 6.4 g/dL. What kind of fluid is it?", "Exudate", "Transudate", "Chyle", "Urine", "4.1 ÷ 6.4 = 0.64. Over 0.5 means exudate."],
    ["Which spinal fluid tube goes to microbiology?", "Tube 2", "Tube 1", "Tube 3", "All of them", "Tube 3 is for the cell count."],
  ])),
  // --- microbiology ---
  orgq: G('gpc', 2, 'Name the organism', r => { const o = r.pick(ORGS); return { stem: `${o[1].replace('GPC', 'Gram-positive cocci').replace('GNR', 'gram-negative rod').replace('GPR', 'gram-positive rod').replace('GN d', 'gram-negative d').replace(/^./, x => x.toUpperCase())}. ${o[2]}. Which organism is it?`, opts: mc(`*${o[0]}*`, pickBad(r, o[0], ORGS.map(x => x[0])).map(x => `*${x}*`)), why: `Typical for it: ${o[3]}.` }; }),
  orgdz: G('gpc', 1, 'What does it cause?', r => { const o = r.pick(ORGS); return { stem: `What does *${o[0]}* usually cause?`, opts: mc(o[3], pickBad(r, o[3], ORGS.map(x => x[3]))), why: `Found by: ${o[2]}.` }; }),
  media: G('mspec', 2, 'Which medium?', table('#. Which medium?', [
    ['Grows *Haemophilus*, which needs X and V factors', 'Chocolate agar', ''],
    ['Separates lactose fermenters from the rest among gram negatives', 'MacConkey', 'Pink means lactose.'],
    ['Selects *Neisseria gonorrhoeae* from a genital swab', 'Thayer-Martin', ''],
    ['*Salmonella* makes black colonies on it', 'Hektoen', ''],
    ['Grows fungi at 25 to 30 \u00b0C', 'Sabouraud', ''],
    ['An egg-based medium for mycobacteria', 'L\u00f6wenstein-Jensen', ''],
    ['Needed for *Legionella*, with cysteine and iron', 'BCYE', ''],
    ['*E. coli* makes a green metallic sheen on it', 'EMB', ''],
  ])),
  tsiq: G('gnr', 3, 'Read a TSI tube', r => { const C = [
    ['K/A with no gas and no H2S', '*Shigella*', 'Glucose only, not motile, no H2S.'],
    ['K/A with black in the butt', '*Salmonella*', 'Glucose only, with hydrogen sulfide.'],
    ['A/A with gas', '*E. coli*', 'Glucose and lactose.'],
    ['K/K', '*Pseudomonas*', 'Neither sugar is used.']];
    const k = r.pick(C);
    return { stem: `A TSI tube reads ${k[0]}. Which organism fits best?`, opts: mc(k[1], pickBad(r, k[1], C.map(x => x[1]))), why: `${k[2]} K is alkaline (red) and A is acid (yellow). Read at 18 to 24 hours.` }; }),
  biochem: G('gnr', 2, 'Which test tells them apart?', table('#. Which test?', [
    ['*Staphylococcus* from *Streptococcus*', 'Catalase', 'Bubbles mean staph.'],
    ['*S. aureus* from the other staphylococci', 'Coagulase', ''],
    ['*S. epidermidis* from *S. saprophyticus*', 'Novobiocin', 'Saprophyticus is resistant.'],
    ['*S. pneumoniae* from the viridans group', 'Optochin or bile solubility', ''],
    ['Group A strep from *Enterococcus*, when both are PYR positive', 'Bacitracin', ''],
    ['*Salmonella* from *Shigella*', 'Motility and H2S', '*Shigella* has neither.'],
    ['*Proteus* from other lactose-negative rods', 'Urease and swarming', ''],
    ['Enterobacterales from *Pseudomonas*', 'Oxidase', 'All Enterobacterales are oxidase negative.'],
  ])),
  astq: G('ast', 2, "Susceptibility testing", asks([
    ["Which turbidity standard is used?", "0.5 McFarland", "1.0 McFarland", "2.0 McFarland", "4.0 McFarland", "About 1.5 × 10⁸ germs per mL."],
    ["How deep is the agar for disk diffusion?", "4 mm", "1 mm", "8 mm", "15 mm", "Too deep, and the zones get smaller."],
    ["The suspension was too heavy. What happens to the zones?", "They get smaller", "They get larger", "They vanish", "They stay the same", "The germ looks falsely resistant."],
    ["Which disk screens for MRSA?", "Cefoxitin", "Clindamycin", "Vancomycin", "Bacitracin", "It switches on *mecA* better than oxacillin."],
    ["The D-zone test is positive. How do you report clindamycin?", "Resistant", "Sensitive", "Intermediate", "Not tested", "Erythromycin has switched on hidden resistance."],
    ["What is the MIC?", "Lowest drug level that stops growth", "Highest safe dose", "Drug level after an hour", "Width of the clear zone", "Read it as the first clear well."],
    ["Which agar is used?", "Mueller-Hinton", "MacConkey", "Chocolate", "Sabouraud", "Same thickness, pH and calcium everywhere."],
  ])),
  stain: G('mspec', 1, 'Which stain?', table('#. Which stain?', [
    ['Mycobacteria stain red against a blue background', 'Ziehl-Neelsen or Kinyoun', ''],
    ['A halo appears around *Cryptococcus*', 'India ink', ''],
    ['*Nocardia* and *Cryptosporidium*', 'Modified acid-fast', ''],
    ['Fungal elements in a skin scraping', 'KOH or calcofluor white', ''],
    ['Malaria parasites in blood', 'Giemsa', ''],
    ['Gram-positive organisms stay purple', 'Gram', 'Over-decolorizing makes them look pink.'],
  ])),
  fungq: G('mycf', 2, 'Fungi and mycobacteria', table('#. Which organism or step?', [
    ['Germ tube positive after three hours in serum', '*Candida albicans*', ''],
    ['India ink halo and a positive urease from spinal fluid', '*Cryptococcus neoformans*', ''],
    ['Septate hyphae branching at 45 degrees', '*Aspergillus*', ''],
    ['Wide ribbon-like hyphae with no septa', '*Rhizopus*', 'Mucorales, in diabetes.'],
    ['What NALC-NaOH does to a sputum', 'Thins it and kills the other bacteria', ''],
    ['Niacin positive, nitrate positive, slow rough buff colonies', '*M. tuberculosis*', ''],
  ])),
  paraq: G('para', 2, 'Parasites', table('#. Which parasite?', [
    ['Many rings in one red cell with banana-shaped gametocytes', '*Plasmodium falciparum*', 'The dangerous one.'],
    ['Enlarged red cells with Sch\u00fcffner dots', '*Plasmodium vivax*', ''],
    ['A Maltese cross of four parasites after a tick bite', '*Babesia*', ''],
    ['Two nuclei like eyes and a falling-leaf motion', '*Giardia lamblia*', ''],
    ['An ameba with red cells inside it', '*Entamoeba histolytica*', ''],
    ['Small round bodies that are modified acid-fast, in AIDS', '*Cryptosporidium*', ''],
    ['Found with a tape test in the morning', '*Enterobius* (pinworm)', ''],
  ])),
  ...EXTRA,
};
function plural2(n, w) { return `${n} ${n === 1 ? w : w + 's'}`; }
export const generate = (name, seed = newSeed()) => { const g = GENS[name], q = g.make(rng(seed), seed); return { id: `gen:${name}:${seed}`, gen: name, type: 'mc', topic: g.topic, dom: g.dom, diff: g.diff, ...q, stem: q.stem.replace(/\b([Aa]) (?=(?:8|11|18|8\d)[- ])/g, '$1n ') }; };
export const fromId = id => { const [, n, s] = id.split(':'); return GENS[n] ? generate(n, +s) : null; };
