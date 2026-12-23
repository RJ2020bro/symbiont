// Content: questions, eras, merges, enemies and trait cards.
'use strict';
// ---------- questions ----------
// c = index of the correct option in a (options are shuffled when shown)
const QUESTIONS = [
  // gene transfer
  { t: 'hgt', q: 'How can a microbe pick up a new gene without reproducing?', a: ['Take in DNA from another microbe', 'Mutate on purpose to get the gene', 'Absorb it from sunlight'], c: 0, why: 'Microbes swap DNA directly, through plasmids, viruses or loose DNA in the water. This is called horizontal gene transfer.' },
  { t: 'hgt', q: 'What does the enzyme catalase do for a cell?', a: ['Breaks down hydrogen peroxide into water and oxygen', 'Copies DNA', 'Captures light energy'], c: 0, why: 'Oxygen produces harmful molecules like hydrogen peroxide. Catalase breaks it down fast, which protects the cell.' },
  { t: 'hgt', q: 'Why is gene sharing between bacteria a problem in hospitals today?', a: ['It spreads antibiotic resistance', 'It makes bacteria grow bigger', 'It stops vaccines from working'], c: 0, why: 'Resistance genes often sit on plasmids, which can jump between different bacterial species.' },
  { t: 'hgt', q: 'Which group of living microbes is most closely related to the host cell of all eukaryotes?', a: ['Asgard archaea', 'Viruses', 'Cyanobacteria'], c: 0, why: 'Asgard archaea carry many genes once thought to exist only in eukaryotes, so they are the best living match for the ancient host cell.' },
  // oxygen
  { t: 'goe', q: 'Why was the rise of oxygen deadly for many early microbes?', a: ['Oxygen forms reactive molecules that damage cells', 'Oxygen froze the oceans', 'Oxygen blocked out sunlight'], c: 0, why: 'Oxygen easily forms reactive molecules that wreck proteins and DNA. Microbes without defenses died or retreated to places without oxygen.' },
  { t: 'goe', q: 'Which organisms first filled Earth\'s air with oxygen?', a: ['Cyanobacteria', 'Volcanoes', 'Early animals'], c: 0, why: 'Cyanobacteria release oxygen as a waste product of photosynthesis. Over hundreds of millions of years it built up in the air.' },
  { t: 'goe', q: 'About when did the Great Oxidation Event happen?', a: ['2.4 billion years ago', '66 million years ago', '10,000 years ago'], c: 0, why: 'Rocks show oxygen rising in the air around 2.4 billion years ago. 66 million years ago is when the dinosaurs died out.' },
  { t: 'goe', q: 'Where did many oxygen-hating microbes survive after oxygen rose?', a: ['In places without oxygen, like deep mud', 'On mountain tops', 'High in the atmosphere'], c: 0, why: 'Anaerobic microbes still live in mud, deep sediments and even inside your gut, where there is very little oxygen.' },
  // mitochondria
  { t: 'mito', q: 'Mitochondria are thought to come from what?', a: ['A bacterium taken in by another cell', 'A virus that infected a cell', 'A piece of the nucleus'], c: 0, why: 'This is the endosymbiotic theory. The ancestor was a bacterium related to today\'s alphaproteobacteria.' },
  { t: 'mito', q: 'Which clue shows mitochondria were once bacteria?', a: ['They have their own circular DNA and divide on their own', 'They are green', 'They only exist in plants'], c: 0, why: 'Mitochondria have their own small circular genome, bacteria-like ribosomes, and split in two like bacteria do.' },
  { t: 'mito', q: 'What do mitochondria make that the cell uses for energy?', a: ['ATP', 'Glucose', 'DNA'], c: 0, why: 'Mitochondria use oxygen to turn food into ATP, the cell\'s energy currency. Using oxygen gives far more ATP than living without it.' },
  { t: 'mito', q: 'Who made the case for endosymbiosis in 1967?', a: ['Lynn Margulis', 'Charles Darwin', 'Gregor Mendel'], c: 0, why: 'Lynn Margulis\'s paper was rejected many times before it was published. DNA studies later proved her right about mitochondria and chloroplasts.' },
  { t: 'mito', q: 'How many membranes surround a mitochondrion?', a: ['Two', 'One', 'Four'], c: 0, why: 'Two membranes fit the story: the inner one came from the bacterium and the outer one from being wrapped up by the host.' },
  // chloroplasts
  { t: 'chloro', q: 'Chloroplasts come from which kind of bacteria?', a: ['Cyanobacteria', 'E. coli', 'Salmonella'], c: 0, why: 'A cell that already had mitochondria took in a cyanobacterium. Its descendants became algae and plants.' },
  { t: 'chloro', q: 'What happens inside a chloroplast?', a: ['Photosynthesis', 'Digestion of food', 'Storage of the cell\'s main DNA'], c: 0, why: 'Chloroplasts use light, water and carbon dioxide to make sugar, and release oxygen.' },
  { t: 'chloro', q: 'Which cells have both mitochondria and chloroplasts?', a: ['Plant and algae cells', 'Animal cells', 'Bacteria'], c: 0, why: 'Plants and algae still need mitochondria to make ATP at night and in roots. Animal cells only have mitochondria.' },
  { t: 'chloro', q: 'What is the order of the two big merges?', a: ['Mitochondria came first, chloroplasts later', 'Chloroplasts came first', 'They happened at the same moment'], c: 0, why: 'Every eukaryote has or once had mitochondria, but only some have chloroplasts. So the mitochondrion merge came first.' },
  // snowball
  { t: 'ice', q: 'What was Snowball Earth?', a: ['A time when ice may have covered most of the planet', 'A comet made of ice hitting Earth', 'The last ice age 20,000 years ago'], c: 0, why: 'Around 700 to 635 million years ago, glaciers reached the equator. It lasted millions of years.' },
  { t: 'ice', q: 'Where could life survive on a frozen planet?', a: ['Near hot springs, vents and thin ice', 'Only on dry land', 'Inside glaciers with no light'], c: 0, why: 'Hydrothermal vents, volcanic hot spots and patches of thin ice that let light through all gave life places to hang on.' },
  { t: 'ice', q: 'What probably ended Snowball Earth?', a: ['Carbon dioxide from volcanoes built up and warmed the planet', 'A comet melted the ice', 'The Moon moved closer'], c: 0, why: 'With the oceans frozen, carbon dioxide from volcanoes was not removed, so it built up until the greenhouse effect melted the ice.' },
  // multicellularity
  { t: 'multi', q: 'What is often the first step to becoming multicellular?', a: ['Daughter cells stay stuck together after dividing', 'Cells stop dividing', 'Cells lose their DNA'], c: 0, why: 'In a lab experiment, yeast evolved into "snowflake" clusters in a few weeks, just by daughter cells failing to separate.' },
  { t: 'multi', q: 'How many times did multicellular life evolve?', a: ['Many separate times', 'Only once', 'Never in plants'], c: 0, why: 'Animals, plants, fungi, red algae, brown algae and others each became multicellular on their own, at least 25 times in total.' },
  { t: 'multi', q: 'In a multicellular body, cells usually...', a: ['Specialize to do different jobs', 'All do exactly the same job', 'Live forever'], c: 0, why: 'Division of labor is the big payoff. Some cells move, some sense, some digest, and some make the next generation.' },
  { t: 'multi', q: 'Which single-celled group is the closest living relative of animals?', a: ['Choanoflagellates', 'Cyanobacteria', 'Mushrooms'], c: 0, why: 'Choanoflagellates look almost exactly like the collar cells in sponges, and some form colonies.' },
  // cambrian
  { t: 'cambrian', q: 'What happened in the Cambrian explosion, about 540 million years ago?', a: ['Most major animal groups appear in the fossil record', 'Life began', 'Plants first grew on land'], c: 0, why: 'In about 20 million years, fossils of arthropods, mollusks, worms and early chordates appear.' },
  { t: 'cambrian', q: 'What was Anomalocaris?', a: ['A large Cambrian predator with grasping front limbs', 'A kind of bacterium', 'A dinosaur'], c: 0, why: 'At up to about a meter long, Anomalocaris was one of the biggest animals of its time. It had big compound eyes and spiny front limbs.' },
  { t: 'cambrian', q: 'How might predators have sped up evolution?', a: ['Prey evolved shells, spines and eyes to survive', 'Predators ate all the plants', 'Predators stopped reproduction'], c: 0, why: 'An arms race between hunters and hunted favored armor, speed and better senses on both sides.' },
  // traits
  { t: 'flag', q: 'What powers a bacterial flagellum\'s motor?', a: ['Protons flowing across the membrane', 'Sunlight hitting the tail', 'Tiny muscles'], c: 0, why: 'The flagellum is a real rotary motor. Protons flowing into the cell turn it, more than 100 times a second.' },
  { t: 'crispr', q: 'CRISPR first evolved in microbes as a defense against what?', a: ['Viruses', 'Oxygen', 'Cold'], c: 0, why: 'Microbes save pieces of viral DNA and use them to recognize and cut that virus the next time. Scientists turned this into a gene editing tool.' },
  { t: 'spore', q: 'What lets some bacteria survive boiling and drying for years?', a: ['Endospores', 'Flagella', 'Chloroplasts'], c: 0, why: 'An endospore is a dormant, armored form. It can wake up and grow again when conditions get better.' },
  { t: 'biofilm', q: 'What is a biofilm?', a: ['A slimy community of microbes stuck to a surface', 'One giant cell', 'A kind of virus'], c: 0, why: 'Dental plaque is a biofilm. The slime protects the microbes inside from drying out and from attack.' },
  { t: 'wall', q: 'What does lysozyme, found in tears and saliva, attack?', a: ['Bacterial cell walls', 'Viruses\' DNA', 'Red blood cells'], c: 0, why: 'Lysozyme cuts peptidoglycan, the mesh that holds many bacterial cell walls together. Alexander Fleming found it in 1922.' },
  { t: 'eye', q: 'What did early eyespots in single cells do?', a: ['Sense light so the cell could swim toward or away from it', 'Form detailed pictures', 'Detect sound'], c: 0, why: 'The alga Chlamydomonas has a light-sensing eyespot that steers it toward light it can use for photosynthesis.' },
  { t: 'toxin', q: 'What are bacteriocins?', a: ['Proteins bacteria make to kill rival bacteria', 'Vitamins bacteria make for us', 'Bacteria that live in ice'], c: 0, why: 'Bacteriocins usually target close relatives, which compete for the same food. Some are used to preserve food.' },
];
const TOPIC_NAMES = { hgt: 'Gene transfer', goe: 'The Great Oxidation Event', mito: 'Mitochondria', chloro: 'Chloroplasts', ice: 'Snowball Earth', multi: 'Multicellularity', cambrian: 'The Cambrian explosion', flag: 'Flagella', crispr: 'CRISPR', spore: 'Spores', biofilm: 'Biofilms', wall: 'Cell walls', eye: 'Eyespots', toxin: 'Bacteriocins', plasmid: 'Gene transfer', colony: 'Multicellularity', metab: 'Mitochondria' };

// ---------- eras and merges ----------
const ERAS = [
  { name: 'The Archean ocean', when: '3.5 billion years ago', bg: ['#4a2a16', '#120a05'], gate: 'hgt', zones: 'anoxic',
    text: 'You are a small archaeon in an iron-rich sea with no oxygen. Find the glowing bacterium and borrow one of its genes.' },
  { name: 'The Great Oxidation', when: '2.4 billion years ago', bg: ['#3d2b22', '#0e0907'], gate: 'mito', zones: 'anoxic', hazard: 'oxygen',
    text: 'Cyanobacteria are flooding the sea with oxygen, and it is toxic. Hide in the dark mud when a wave comes, and merge with a bacterium that can use oxygen.' },
  { name: 'The first algae', when: '1.5 billion years ago', bg: ['#173a33', '#06100d'], gate: 'chloro', zones: 'light',
    text: 'Big predatory cells now hunt in the sunlit shallows. Take in a cyanobacterium and you can live on light.' },
  { name: 'Snowball Earth', when: '700 million years ago', bg: ['#1d2c3d', '#070b11'], gate: 'multi', zones: 'vent', hazard: 'ice',
    text: 'Ice is closing in from every side. Stay near the warm vents, and keep your daughter cells close.' },
  { name: 'The Cambrian explosion', when: '540 million years ago', bg: ['#10284a', '#040a14'], zones: 'light', boss: true,
    text: 'Animals have arrived, and so has a giant predator. Survive Anomalocaris.' },
];

const GATES = {
  hgt: { partner: 'Gene-sharing bacterium', goal: 'a gene-sharing bacterium', color: '#ffd98a', form: 'Archaeon with a borrowed gene', short: 'Gene',
    gain: 'You picked up the catalase gene. Oxygen hurts you half as much, and you gain 2 health.',
    apply: (p) => { p.catalase = true; p.maxHp += 2; p.hp += 2; } },
  mito: { partner: 'Oxygen-using bacterium', goal: 'an oxygen-using bacterium', color: '#ff9a4d', form: 'First eukaryote', short: 'Mitochondrion',
    gain: 'The bacterium lives inside you now as a mitochondrion. Oxygen waves give you ATP instead of hurting you, and your pulse is unlocked.',
    apply: (p) => { p.mito = true; p.atpRegen *= 1.8; p.r += 2; } },
  chloro: { partner: 'Cyanobacterium', goal: 'a cyanobacterium', color: '#7be07b', form: 'Alga', short: 'Chloroplast',
    gain: 'You have a chloroplast. You heal in sunlight, and you fire an extra bolt.',
    apply: (p) => { p.chloro = true; p.bolts += 1; } },
  multi: { partner: 'Your own daughter cell', goal: 'your daughter cell', color: '#8fe3c4', form: 'Multicellular colony', short: 'Many cells',
    gain: 'Your daughter cells stayed stuck to you. Four of them now fight beside you, and you gain 3 health.',
    apply: (p, g) => { p.multi = true; p.maxHp += 3; p.hp += 3; for (let i = 0; i < 4; i++) g.addAlly(); } },
};
// colours of everything on the player's side, checked against enemy colours in tests/colors.test.js
const FRIEND_COLORS = { player: '#5fd0b0', archaeon: '#a982d8', daughter: '#6fcfac', gene: '#ffd98a', mito: '#ff9a4d', chloro: '#7be07b' };
const FORM_ORDER = [['start', 'Archaeon'], ['hgt', 'Gene'], ['mito', 'Mitochondrion'], ['chloro', 'Chloroplast'], ['multi', 'Many cells']];

const ENEMY_KINDS = {
  rival: { name: 'Rival bacterium', color: '#e86a5c', r: 12, hp: 3, speed: 100, dmg: 1, xp: 1 },
  virus: { name: 'Virus', color: '#cfc8ff', r: 7, hp: 1, speed: 128, dmg: 1, xp: 1 },
  bdello: { name: 'Bdellovibrio', color: '#d6336c', r: 8, hp: 2, speed: 90, dmg: 1, xp: 1,
    fact: '<b>Bdellovibrio</b> is a real predatory bacterium. It drills into other bacteria and eats them from the inside.' },
  protist: { name: 'Predatory protist', color: '#7048e8', r: 22, hp: 12, speed: 52, dmg: 2, xp: 3,
    fact: '<b>Predatory protists</b> swallow smaller cells whole. Engulfing prey this way may be how the first mitochondrion got inside its host.' },
  boss: { name: 'Anomalocaris', color: '#e0533d', r: 58, hp: 260, speed: 70, dmg: 3, xp: 0 },
};

const UPGRADES = [
  { id: 'flag', name: 'Flagellum', eff: '+18% speed, dash recharges faster', max: 3, fact: 'A bacterial flagellum is a rotary motor turned by protons flowing into the cell.', apply: p => { p.speed *= 1.18; p.dashCd *= 0.7; } },
  { id: 'wall', name: 'Lysozyme', eff: '+35% enzyme damage', max: 4, fact: 'Lysozyme cuts apart bacterial cell walls. It is in your tears and saliva.', apply: p => { p.boltDmg *= 1.35; } },
  { id: 'plasmid', name: 'Plasmid', eff: '+1 enzyme bolt per shot', max: 2, topic: 'hgt', fact: 'Plasmids are small rings of DNA that microbes trade. They often carry useful extra genes.', apply: p => { p.bolts += 1; } },
  { id: 'crispr', name: 'CRISPR memory', eff: 'Viruses do half damage and cannot kill daughter cells', max: 1, fact: 'Microbes store bits of viral DNA so they can recognize and cut the virus next time.', apply: p => { p.crispr = true; } },
  { id: 'biofilm', name: 'Biofilm', eff: '+3 max health, take 15% less damage', max: 3, fact: 'A biofilm is a slimy shared home that shields the microbes inside it.', apply: p => { p.maxHp += 3; p.hp += 3; p.armor *= 0.85; } },
  { id: 'spore', name: 'Endospore', eff: '+1 spore: bounce back after defeat', max: 2, fact: 'Some bacteria can go dormant inside a tough spore and survive boiling and drying.', apply: p => { p.spores += 1; } },
  { id: 'eye', name: 'Eyespot', eff: 'See and shoot threats from farther away', max: 2, fact: 'Single-celled algae use a light-sensing eyespot to steer toward light.', apply: p => { p.range *= 1.25; p.boltSpeed *= 1.15; } },
  { id: 'toxin', name: 'Bacteriocin', eff: 'Pulse does +60% damage and reaches farther', max: 3, needs: 'mito', fact: 'Bacteriocins are proteins that microbes make to kill their close rivals.', apply: p => { p.pulseDmg *= 1.6; p.pulseR *= 1.2; } },
  { id: 'colony', name: 'Bigger colony', eff: '+2 daughter cells, and they hit 25% harder', max: 3, needs: 'multi', topic: 'multi', fact: 'In a multicellular body, cells specialize. Some defend, some move, some feed.', apply: (p, g) => { p.allyDmg *= 1.25; g.addAlly(); g.addAlly(); } },
  { id: 'metab', name: 'Faster metabolism', eff: 'ATP refills 50% faster, +1 health', max: 2, needs: 'mito', topic: 'mito', fact: 'More mitochondria means more ATP. Muscle cells can have thousands of them.', apply: p => { p.atpRegen *= 1.5; p.maxHp += 1; p.hp += 1; } },
];

