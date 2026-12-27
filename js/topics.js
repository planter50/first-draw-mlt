// Nine racks of six tubes. A topic's number is its unit and its place in the rack.
export const UNITS = [
  ['Running the lab', ['draw', 'qc', 'math', 'stats', 'instr', 'safety']],
  ['Red cells', ['heme', 'cbc', 'rbcm', 'micro', 'macro', 'hgb']],
  ['White cells and clotting', ['wbc', 'wben', 'leuk', 'plts', 'coag', 'bleed']],
  ['Chemistry: fuel, proteins, enzymes', ['carb', 'lipid', 'prot', 'enz', 'card', 'nitro']],
  ['Chemistry: balance and hormones', ['bili', 'lytes', 'gas', 'miner', 'endo', 'drug']],
  ['Blood bank: types and antibodies', ['abo', 'rh', 'bgs', 'absc', 'xm', 'dat']],
  ['Transfusion and immunity', ['hdfn', 'comp', 'rxn', 'imm', 'sero', 'auto']],
  ['Serology, urine and first cultures', ['infser', 'uachem', 'uamic', 'fluid', 'mspec', 'gpc']],
  ['Microbiology', ['gpr', 'gnr', 'fast', 'ast', 'mycf', 'para']],
];
const SHORT = { draw: 'Tubes and collection', qc: 'Quality control', math: 'Lab math', stats: 'Good tests, true results', instr: 'Instruments', safety: 'Safety and rules', heme: 'How blood is made', cbc: 'CBC and indices', rbcm: 'Red cell shapes', micro: 'Small-cell anemias', macro: 'Large-cell and hemolytic', hgb: 'Hemoglobin disorders', wbc: 'White cells and the diff', wben: 'Reactive white cells', leuk: 'Leukemia and lymphoma', plts: 'Platelets', coag: 'Clotting tests', bleed: 'Bleeding and clotting disease', carb: 'Glucose and diabetes', lipid: 'Lipids', prot: 'Proteins', enz: 'Enzymes', card: 'Heart and tumor markers', nitro: 'Kidney tests', bili: 'Bilirubin and liver', lytes: 'Electrolytes and osmolality', gas: 'Blood gases', miner: 'Calcium, iron and minerals', endo: 'Hormones', drug: 'Drugs and poisons', abo: 'ABO', rh: 'Rh', bgs: 'Other blood groups', absc: 'Antibody screen and panel', xm: 'Crossmatch', dat: 'DAT and hemolysis', hdfn: 'HDFN and RhIG', comp: 'Donors and components', rxn: 'Transfusion reactions', imm: 'How immunity works', sero: 'Serology methods', auto: 'Immune diseases', infser: 'Infection serology', uachem: 'Urine: look and strip', uamic: 'Urine under the microscope', fluid: 'Body fluids', mspec: 'Specimens, media, stains', gpc: 'Staph and strep', gpr: 'Gram-positive rods, anaerobes', gnr: 'Gram-negative rods', fast: 'Fastidious bacteria', ast: 'Susceptibility testing', mycf: 'Mycobacteria and fungi', para: 'Parasites and viruses' };
export const TOPICS = UNITS.flatMap(([unit, ids], u) => ids.map((id, i) => ({ id, unit, u, i, well: `${u + 1}.${i + 1}`, name: SHORT[id] })));
export const topicName = id => SHORT[id] || id;
export const N = TOPICS.length;
// Share of the exam: the middle of each range in the ASCP content guideline (July 2025), scaled to 100
export const DOMAINS = {
  bb: { name: 'Blood banking', lo: 15, hi: 20, mid: .18 },
  ua: { name: 'Urine and body fluids', lo: 5, hi: 10, mid: .07 },
  ch: { name: 'Chemistry', lo: 20, hi: 25, mid: .22 },
  he: { name: 'Hematology', lo: 20, hi: 25, mid: .22 },
  im: { name: 'Immunology', lo: 5, hi: 10, mid: .07 },
  mi: { name: 'Microbiology', lo: 15, hi: 20, mid: .17 },
  lo: { name: 'Laboratory operations', lo: 5, hi: 10, mid: .07 },
};
const OF = { lo: 'draw qc math stats instr safety', he: 'heme cbc rbcm micro macro hgb wbc wben leuk plts coag bleed', ch: 'carb lipid prot enz card nitro bili lytes gas miner endo drug', bb: 'abo rh bgs absc xm dat hdfn comp rxn', im: 'imm sero auto infser', ua: 'uachem uamic fluid', mi: 'mspec gpc gpr gnr fast ast mycf para' };
export const domOf = t => Object.keys(OF).find(d => OF[d].split(' ').includes(t)) || 'lo';
