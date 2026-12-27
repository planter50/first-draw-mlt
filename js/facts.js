// Lists of facts that several tools and question makers share.
export const hms = s => { s = Math.round(s); const p = n => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
export const TUBES = [
  ['Blood culture', 'Broth with SPS', 'Cultures', 1],
  ['Light blue', 'Sodium citrate, 3.2%', 'PT, aPTT, D-dimer, fibrinogen', 2],
  ['Red or gold', 'Clot activator, gel', 'Serum chemistry, serology, blood bank in some labs', 3],
  ['Green', 'Heparin', 'Plasma chemistry, ammonia, lactate, blood gases', 4],
  ['Lavender', 'EDTA', 'CBC, ESR, HbA1c, reticulocytes', 5],
  ['Pink', 'EDTA', 'Blood bank: type, screen, crossmatch', 5],
  ['Gray', 'Sodium fluoride, potassium oxalate', 'Glucose, lactate, alcohol', 6],
  ['Royal blue', 'None or EDTA, metal free', 'Trace elements, lead', 7],
  ['Yellow (ACD)', 'Acid citrate dextrose', 'HLA typing, DNA', 7],
];
// name, low, high, units, critical low, critical high
export const RANGES = [
  ['Sodium', 136, 145, 'mmol/L', 120, 160], ['Potassium', 3.5, 5.1, 'mmol/L', 2.8, 6.2], ['Chloride', 98, 107, 'mmol/L'],
  ['Total CO2', 22, 29, 'mmol/L'], ['Glucose, fasting', 70, 99, 'mg/dL', 45, 500], ['BUN', 6, 20, 'mg/dL'],
  ['Creatinine', .6, 1.2, 'mg/dL'], ['Calcium', 8.6, 10.2, 'mg/dL', 6.5, 13], ['Phosphorus', 2.5, 4.5, 'mg/dL'],
  ['Magnesium', 1.6, 2.6, 'mg/dL'], ['Total protein', 6.4, 8.3, 'g/dL'], ['Albumin', 3.5, 5, 'g/dL'],
  ['Total bilirubin', .2, 1.2, 'mg/dL'], ['ALT', 7, 56, 'U/L'], ['AST', 10, 40, 'U/L'], ['ALP', 40, 130, 'U/L'],
  ['Uric acid', 3.5, 7.2, 'mg/dL'], ['Cholesterol', 0, 200, 'mg/dL'], ['Triglycerides', 0, 150, 'mg/dL'],
  ['Hemoglobin, men', 14, 18, 'g/dL', 7, 20], ['Hemoglobin, women', 12, 15, 'g/dL', 7, 20],
  ['Hematocrit, men', 40, 54, '%'], ['Hematocrit, women', 35, 49, '%'],
  ['RBC, men', 4.6, 6, 'x10\u2076/\u00b5L'], ['RBC, women', 4, 5.4, 'x10\u2076/\u00b5L'],
  ['WBC', 4.5, 11.5, 'x10\u00b3/\u00b5L', 2, 30], ['Platelets', 150, 450, 'x10\u00b3/\u00b5L', 50, 1000],
  ['MCV', 80, 100, 'fL'], ['MCH', 26, 32, 'pg'], ['MCHC', 32, 36, 'g/dL'], ['RDW', 11.5, 14.5, '%'],
  ['Reticulocytes', .5, 1.5, '%'], ['PT', 11, 13, 's'], ['aPTT', 25, 35, 's'], ['Fibrinogen', 200, 400, 'mg/dL'],
  ['CSF protein', 15, 45, 'mg/dL'], ['CSF glucose', 50, 80, 'mg/dL'], ['Urine specific gravity', 1.003, 1.035, ''],
];
export const CELLS = [
  ['Spherocyte', 'Small and dense, with no pale center', 'Hereditary spherocytosis, immune hemolysis'],
  ['Target cell', 'A bull\u2019s eye of hemoglobin', 'Thalassemia, HbC, liver disease'],
  ['Sickle cell', 'A crescent with pointed ends', 'Sickle cell disease'],
  ['Schistocyte', 'Broken pieces and helmets', 'DIC, TTP, HUS, artificial valve'],
  ['Teardrop cell', 'One pointed tail', 'Myelofibrosis, marrow invasion'],
  ['Elliptocyte', 'Oval or cigar shaped', 'Hereditary elliptocytosis, iron deficiency'],
  ['Echinocyte', 'Short, even spikes all around', 'Uremia, or an old sample'],
  ['Acanthocyte', 'Few spikes of different length', 'Severe liver disease, abetalipoproteinemia'],
  ['Stomatocyte', 'A slit like a mouth', 'Alcohol, liver disease, Rh null'],
  ['Bite cell', 'A piece has been taken out', 'G6PD deficiency'],
  ['Macro-ovalocyte', 'Large and oval', 'B12 or folate deficiency'],
  ['Rouleaux', 'A stack of coins', 'Myeloma, high fibrinogen'],
];
export const INCL = [
  ['Howell-Jolly body', 'DNA', 'Wright', 'A spleen that is gone or not working'],
  ['Basophilic stippling', 'RNA', 'Wright', 'Lead poisoning, thalassemia'],
  ['Pappenheimer bodies', 'Iron', 'Wright, confirm with Prussian blue', 'Too much iron: sideroblastic anemia'],
  ['Cabot ring', 'Remains of the spindle', 'Wright', 'Megaloblastic anemia'],
  ['Heinz body', 'Denatured hemoglobin', 'Crystal violet, on living cells', 'G6PD deficiency, unstable hemoglobin'],
  ['Malaria parasite', 'The parasite itself', 'Giemsa', 'Malaria'],
];
export const ORGS = [
  ['Staphylococcus aureus', 'GPC in clusters', 'Catalase +, coagulase +, beta hemolysis', 'Abscess, food poisoning, endocarditis'],
  ['Staphylococcus epidermidis', 'GPC in clusters', 'Coagulase -, novobiocin sensitive', 'Catheters and implants'],
  ['Staphylococcus saprophyticus', 'GPC in clusters', 'Coagulase -, novobiocin resistant', 'Urine infection in young women'],
  ['Streptococcus pyogenes', 'GPC in chains', 'Beta hemolysis, bacitracin S, PYR +', 'Strep throat, impetigo'],
  ['Streptococcus agalactiae', 'GPC in chains', 'Beta hemolysis, CAMP +, hippurate +', 'Newborn sepsis'],
  ['Streptococcus pneumoniae', 'Lancet-shaped pairs', 'Alpha hemolysis, optochin S, bile soluble', 'Pneumonia, meningitis'],
  ['Enterococcus faecalis', 'GPC in chains', 'PYR +, bile esculin +, 6.5% NaCl +', 'Urine, endocarditis, VRE'],
  ['Escherichia coli', 'GNR', 'Lactose +, indole +, green sheen on EMB', 'Most urine infections'],
  ['Klebsiella pneumoniae', 'GNR', 'Lactose +, sticky, not motile', 'Pneumonia with thick, red sputum'],
  ['Proteus mirabilis', 'GNR', 'Swarming, urease +, H2S +', 'Urine infection with stones'],
  ['Salmonella', 'GNR', 'Lactose -, H2S +, motile', 'Diarrhea, typhoid fever'],
  ['Shigella', 'GNR', 'Lactose -, H2S -, not motile', 'Dysentery'],
  ['Pseudomonas aeruginosa', 'GNR', 'Oxidase +, green, grape smell, 42 \u00b0C', 'Burns, lungs, ventilators'],
  ['Haemophilus influenzae', 'Small GNR', 'Needs X and V, satellites around staph', 'Ear, lung, meningitis'],
  ['Neisseria gonorrhoeae', 'GN diplococci', 'Oxidase +, glucose only, Thayer-Martin', 'Gonorrhea'],
  ['Listeria monocytogenes', 'GPR', 'Tumbling motility, grows in the cold', 'Meningitis in babies and pregnancy'],
  ['Clostridioides difficile', 'GPR, anaerobe', 'Toxin A and B', 'Diarrhea after antibiotics'],
  ['Clostridium perfringens', 'GPR, anaerobe', 'Double zone of hemolysis, boxcars', 'Gas gangrene'],
  ['Campylobacter jejuni', 'Curved GNR', 'Oxidase +, 42 \u00b0C, gull wings', 'Diarrhea from chicken'],
  ['Vibrio cholerae', 'Curved GNR', 'Oxidase +, yellow on TCBS', 'Rice-water diarrhea'],
];
export const CRYST = [
  ['Uric acid', 'acid', 'Yellow, diamonds and rosettes', 'Gout, many cells breaking down'],
  ['Calcium oxalate', 'acid', 'Envelopes, or dumbbells', 'Normal, stones, ethylene glycol'],
  ['Triple phosphate', 'alkaline', 'Coffin lids', 'Normal, often with Proteus'],
  ['Ammonium biurate', 'alkaline', 'Thorn apples', 'Old urine'],
  ['Cystine', 'acid', 'Hexagons', 'Always abnormal: cystinuria'],
  ['Tyrosine', 'acid', 'Fine needles in sheaves', 'Liver disease'],
  ['Leucine', 'acid', 'Oily spheres with rings', 'Liver disease'],
  ['Cholesterol', 'acid', 'Rectangles with a notched corner', 'Nephrotic syndrome'],
  ['Bilirubin', 'acid', 'Yellow needles', 'Liver disease'],
  ['Amorphous urates', 'acid', 'Pink sand', 'Normal, in a cold sample'],
  ['Amorphous phosphates', 'alkaline', 'White sand', 'Normal, in a cold sample'],
  ['Calcium carbonate', 'alkaline', 'Small, bubbles with acid', 'Normal'],
];
export const CASTS = [
  ['Hyaline', 'Clear and colorless', 'A few are normal, more after exercise'],
  ['Red cell', 'Red cells in a cast', 'Glomerulonephritis'],
  ['White cell', 'White cells in a cast', 'Pyelonephritis'],
  ['Renal tubular cell', 'Tubular cells in a cast', 'Damage to the tubules'],
  ['Granular', 'Coarse or fine grains', 'Common, not specific'],
  ['Waxy', 'Sharp edges and cracks', 'Long-standing kidney failure'],
  ['Fatty', 'Fat droplets, a Maltese cross', 'Nephrotic syndrome'],
  ['Broad', 'Very wide', 'Severe kidney failure'],
];
export const PANELCELLS = ['D', 'C', 'E', 'c', 'e', 'K', 'k', 'Fya', 'Fyb', 'Jka', 'Jkb', 'M', 'N', 'S', 's', 'P1', 'Lea', 'Leb'];
export const AB_FREQ = { D: .85, C: .68, E: .29, c: .80, e: .98, K: .09, k: .998, Fya: .66, Fyb: .83, Jka: .77, Jkb: .74, M: .78, N: .72, S: .55, s: .89, P1: .79, Lea: .22, Leb: .72 };
