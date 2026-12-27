// The bench: hands-on tasks, simulators, quick decisions, pictures and calculators.
import { h } from './ui.js';
import { widget, matchDrill } from './widgets.js';
import { shiftDrill, sumsDrill } from './shift.js';

const several = (...n) => () => h('div', null, n.map(widget));
const SETS = {
  'Tubes and additives': [['Light blue', 'sodium citrate, 9 to 1'], ['Red', 'no additive'], ['Gold or tiger', 'gel and clot activator'], ['Green', 'heparin'], ['Lavender', 'EDTA'], ['Gray', 'fluoride and oxalate'], ['Royal blue', 'trace metals'], ['Yellow (SPS)', 'blood cultures'], ['Pink', 'blood bank EDTA'], ['Black', 'ESR']],
  'Reference ranges': [['Hemoglobin, men', '14 to 18 g/dL'], ['WBC', '4.5 to 11.5 \u00d710\u00b3/\u00b5L'], ['Platelets', '150 to 450 \u00d710\u00b3/\u00b5L'], ['MCV', '80 to 100 fL'], ['Sodium', '136 to 145 mmol/L'], ['Potassium', '3.5 to 5.1 mmol/L'], ['Glucose, fasting', '70 to 99 mg/dL'], ['Calcium', '8.6 to 10.2 mg/dL'], ['Creatinine', '0.6 to 1.2 mg/dL'], ['Albumin', '3.5 to 5.0 g/dL'], ['Arterial pH', '7.35 to 7.45'], ['Reticulocytes', '0.5 to 1.5%']],
  'Red cell shapes': [['Spherocyte', 'immune hemolysis, no pale center'], ['Schistocyte', 'DIC, TTP, a torn cell'], ['Target cell', 'liver, thalassemia, HbC'], ['Sickle cell', 'HbS'], ['Teardrop', 'myelofibrosis'], ['Bite cell', 'G6PD lack'], ['Acanthocyte', 'liver, spiky and uneven'], ['Echinocyte', 'even spikes, often artifact'], ['Elliptocyte', 'hereditary elliptocytosis'], ['Rouleaux', 'myeloma, stacked coins']],
  'Blood bank': [['Anti-K', 'second to anti-D, enzymes do not change it'], ['Anti-Jk(a)', 'fades, then causes a delayed reaction'], ['Anti-Fy(a)', 'destroyed by enzymes'], ['Anti-Le(a)', 'cold, and neutralized by saliva'], ['Anti-I', 'cold, after *Mycoplasma*'], ['Red cells', '1 to 6 \u00b0C, 42 days'], ['Platelets', '20 to 24 \u00b0C, 5 days'], ['Cryoprecipitate', 'fibrinogen, used in 4 to 6 hours'], ['Irradiated', 'prevents graft-versus-host disease'], ['Washed', 'for IgA deficiency']],
  'Formulas': [['MCV', 'Hct \u00d7 10 \u00f7 RBC'], ['MCH', 'Hgb \u00d7 10 \u00f7 RBC'], ['MCHC', 'Hgb \u00d7 100 \u00f7 Hct'], ['Corrected retic', 'retic % \u00d7 Hct \u00f7 45'], ['Anion gap', 'Na - (Cl + HCO3)'], ['LDL', 'TC - HDL - (TG \u00f7 5)'], ['Corrected calcium', 'Ca + 0.8 \u00d7 (4 - albumin)'], ['Creatinine clearance', 'U \u00d7 V \u00f7 P'], ['CV', 'SD \u00f7 mean \u00d7 100'], ['Osmolality', '2Na + glucose\u00f718 + BUN\u00f72.8']],
  'Organisms': [['*S. aureus*', 'catalase +, coagulase +'], ['*S. pneumoniae*', 'optochin sensitive, bile soluble'], ['*S. pyogenes*', 'bacitracin sensitive, PYR +'], ['*E. coli*', 'lactose +, indole +, green sheen'], ['*Proteus*', 'swarms, urease +'], ['*Pseudomonas*', 'oxidase +, green, 42 \u00b0C'], ['*Salmonella*', 'lactose -, motile, H2S +'], ['*Shigella*', 'lactose -, no motility, no H2S'], ['*Haemophilus*', 'needs X and V factors'], ['*Campylobacter*', 'gull wings, 42 \u00b0C']],
  'Media and stains': [['MacConkey', 'lactose fermenters go pink'], ['Chocolate', 'X and V factors'], ['Thayer-Martin', '*Neisseria gonorrhoeae*'], ['Hektoen', '*Salmonella* and *Shigella*'], ['Sabouraud', 'fungi'], ['L\u00f6wenstein-Jensen', 'mycobacteria'], ['Ziehl-Neelsen', 'acid-fast red on blue'], ['India ink', '*Cryptococcus* halo'], ['Giemsa', 'malaria'], ['KOH', 'fungal elements in skin']],
  'Urine sediment': [['Red cell cast', 'glomerulonephritis'], ['White cell cast', 'pyelonephritis'], ['Waxy cast', 'long-standing kidney failure'], ['Hyaline cast', 'a few are normal'], ['Calcium oxalate', 'envelopes, acid urine'], ['Triple phosphate', 'coffin lids, alkaline urine'], ['Uric acid', 'yellow diamonds, acid urine'], ['Cystine', 'hexagons, always abnormal'], ['Bence Jones', 'the strip misses it'], ['Vitamin C', 'false low on four pads']],
};
export const LAB = [
  ['Work at the bench', 'The jobs a technician does on a shift. Do them until they come out right.', {
    draw: ['Draw the blood', 'Put the tubes in order, and pick the right one for each test.', several('draworder', 'tubepick')],
    qc: ['Run the quality control', 'Plot a Levey-Jennings chart, and read the Westgard rules.', several('levey', 'westgard')],
    smear: ['Read a smear', 'Walk the red cell gallery, then name what you see.', several('rbcgal', 'rbcquiz')],
    diffwork: ['Do a differential', 'Count a hundred cells, name the white cells, and work out the absolute counts.', several('wbcgal', 'diffdrill', 'absolute')],
    panelwork: ['Work up an antibody', 'Rule out, rule in, and name the antibody on a real panel.', several('panel', 'reagentpick')],
    crossmatch: ['Issue the blood', 'Check compatibility, count the units you need, and read the DAT.', several('compat', 'unitcalc', 'datiat')],
    sediment: ['Spin the urine', 'Build a strip, then name every cast and crystal.', several('dipstick', 'uased', 'castpick', 'crystals')],
    plate: ['Read the plates', 'Follow the keys down to an organism, and read a TSI tube.', several('gpckey', 'gnrkey', 'tsi')],
    suscept: ['Set up susceptibility', 'Why a zone comes out wrong, and what a flattened zone means.', several('kb', 'dzone')],
    reaction: ['A reaction is called', 'Work through a transfusion reaction from the first phone call.', several('rxnlab', 'rxnpick')],
    accept: ['Accept or reject', 'Ten samples arrive. Which ones can you run?', several('specpick', 'mediapick')],
    shift: ['Night shift', 'Ten results and a clock. Report it, phone it, repeat it or ask for a new sample.', shiftDrill],
    sums: ['Bench arithmetic', 'Fifteen formulas with new numbers each time: indices, anion gap, LDL, clearance, INR and more.', sumsDrill],
    match: ['Matching game', 'Tubes, ranges, critical values, shapes, blood bank, formulas, organisms, media and sediment, against the clock.', () => matchDrill(SETS)],
  }],
  ['Try how it works', 'Small machines to play with. Move a slider and see what changes.', {
    dilutions: ['Dilutions', 'Make one, correct a result, and chain them together.', several('dilute', 'solution', 'beer')],
    counting: ['Count by hand', 'A hemocytometer, and a CBC that cannot be true.', several('hemocyt', 'spurious')],
    indexlab: ['The red cell indices', 'Change the hemoglobin and watch MCV, MCH and MCHC move.', several('indices', 'retic')],
    gel: ['Run a gel', 'Load hemoglobins onto a gel and read the bands.', several('hbgel')],
    clotting: ['The clotting cascade', 'Knock out a factor and see which test goes long.', several('cascade', 'mixing', 'inr')],
    platelab: ['Platelet aggregation', 'Add each agonist, and see what is missing.', several('aggreg')],
    gases: ['Blood gases', 'Set a pH and read the compensation.', several('abg', 'gaserror')],
    genetics: ['Inherit a blood type', 'A Punnett square for ABO, and the grid that explains it.', several('punnett', 'abogrid')],
    serology: ['Serology bench', 'A sandwich ELISA, a titer and the zone of equivalence.', several('elisa', 'titer', 'zone')],
    stats: ['Sensitivity and specificity', 'Move the cutoff and watch the errors trade places.', several('predictive')],
  }],
  ['Decide quickly', 'Short rounds of "which one is it?"', {
    anemias: ['Name the anemia', 'Iron studies, the Mentzer index, and the whole picture.', several('ironpick', 'mentzer', 'anemiapick', 'hbpick')],
    whites: ['White cells and platelets', 'Leukemias, shifts and platelet problems.', several('leukpick', 'shiftpick', 'pltpick', 'wbcquiz')],
    bleeding: ['Bleeding and clotting', 'Read the panel and name the disorder.', several('bleedpick')],
    chem1: ['Chemistry: fuel and enzymes', 'Glucose, lipids, enzymes and heart markers.', several('glucpick', 'a1c', 'ldl', 'enzpick', 'cardtime')],
    chem2: ['Chemistry: balance', 'Potassium, bilirubin, calcium and the thyroid.', several('kpick', 'bilipick', 'calcium', 'thyroid')],
    drugs: ['Drugs and poisons', 'When to draw, and which poison it is.', several('tdm', 'toxpick')],
    bank: ['Blood bank decisions', 'Rh, other systems, components and donors.', several('rhpick', 'bgspick', 'comppick', 'donorpick', 'storage')],
    immune: ['Immunology', 'Antibody classes, hypersensitivity and autoantibodies.', several('igpick', 'hyperpick', 'autopick')],
    bugs: ['Name the organism', 'Cocci, rods, anaerobes and the fastidious ones.', several('streppick', 'gprpick', 'anaerobe', 'gnrpick', 'fastpick')],
    micro2: ['Mycobacteria, fungi and parasites', 'The slow ones and the ones under the microscope.', several('afb', 'fungi', 'malaria', 'parasite')],
    safety: ['Safety and instruments', 'What to do, and which machine does it.', several('safepick', 'instrpick')],
  }],
  ['Pictures and numbers', 'Label the pictures, and do the sums.', {
    fluids: ['Read the fluids', 'Spinal fluid and joint fluid, case by case.', several('csf', 'synovial')],
    kidney: ['Kidney numbers', 'BUN, creatinine clearance and the anion gap.', several('bunpick', 'crcl', 'gapcalc')],
    iron: ['Iron and minerals', 'Saturation, TIBC, and the mineral panel.', several('tibc')],
    protein: ['Protein electrophoresis', 'Drag the bands and read the pattern.', several('spep', 'tumorpick')],
    rhlab: ['Rh notation', 'Wiener, Fisher-Race, and what RhIG is for.', several('rhnotation', 'rhig', 'abodisc')],
    hepatitis: ['Hepatitis and serology', 'Build the marker pattern, and read the timing.', several('hbv', 'serotime')],
    ana: ['ANA patterns', 'Match the pattern to the antibody and the disease.', several('anapat')],
    hormones: ['Hormones', 'The adrenal axis and the suppression tests.', several('adrenal')],
    autoimmune: ['Autoimmune hemolysis', 'Warm, cold, or drug-induced.', several('aihapick')],
    response: ['The immune response', 'The first and the second contact with an antigen.', several('response')],
    biohazard: ['Select agents', 'When to stop work and call for help.', several('select')],
  }],
];
export const DRILLS = Object.assign({}, ...LAB.map(x => x[2]));
