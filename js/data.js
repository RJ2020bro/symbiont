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
  // the universe before life
  { t: 'cosmos', q: 'About how old is the universe?', a: ['13.8 billion years', '4.5 billion years', '6,000 years'], c: 0, why: 'The afterglow of the Big Bang (the cosmic microwave background) dates the universe to about 13.8 billion years. Earth is about 4.54 billion years old.' },
  { t: 'cosmos', q: 'Where did the carbon and oxygen in your body come from?', a: ['Made inside stars and scattered when they died', 'Made in the Big Bang', 'Made by early bacteria'], c: 0, why: 'The Big Bang made almost only hydrogen and helium. Heavier elements were forged by fusion in stars and spread by supernovae and stellar winds.' },
  { t: 'cosmos', q: 'What is the oldest evidence of life on Earth?', a: ['Microbial fossils and chemical traces about 3.5 to 3.7 billion years old', 'Dinosaur bones', 'Fossils of the first fish'], c: 0, why: 'Stromatolites (layered mats built by microbes) in Western Australia are about 3.5 billion years old, and carbon traces in Greenland rocks may be older.' },
  // life on land
  { t: 'land', q: 'Which partners helped the first plants survive on land?', a: ['Fungi living in and around their roots', 'Dinosaurs', 'Viruses'], c: 0, why: 'Fossils from the Rhynie chert in Scotland (about 407 million years old) show fungi inside early plants. Today most plants still trade sugar for water and minerals with mycorrhizal fungi.' },
  { t: 'land', q: 'What was Tiktaalik?', a: ['A fish with sturdy fins and a neck, close to the first four-legged animals', 'The first bird', 'A giant insect'], c: 0, why: 'Tiktaalik lived about 375 million years ago. It had gills and lungs, a flat head, and fins with wrist-like bones.' },
  { t: 'land', q: 'Why did plants need to colonize land before animals could live there?', a: ['Animals need plants for food and shelter', 'Plants made the land warmer', 'Plants scared off predators'], c: 0, why: 'Plants were the base of the first land food webs. Insects and other arthropods came ashore with them, and vertebrates followed the food.' },
  // dinosaurs
  { t: 'dino', q: 'Which living animals are dinosaurs?', a: ['Birds', 'Crocodiles', 'Lizards'], c: 0, why: 'Birds evolved from small feathered theropods, the same group as Tyrannosaurus. A pigeon is a living dinosaur; a crocodile is a cousin.' },
  { t: 'dino', q: 'About how long did dinosaurs rule the land?', a: ['About 165 million years', 'About 1 million years', 'About 10,000 years'], c: 0, why: 'Dinosaurs appeared about 230 million years ago and dominated until 66 million years ago. Humans have been around for about 300,000 years.' },
  { t: 'dino', q: 'Did Tyrannosaurus and Stegosaurus ever meet?', a: ['No, about 80 million years separate them', 'Yes, they lived side by side', 'Only in Asia'], c: 0, why: 'Stegosaurus lived about 150 million years ago. Tyrannosaurus lived about 68 to 66 million years ago, closer in time to us than to Stegosaurus.' },
  // the impact
  { t: 'impact', q: 'What ended the age of dinosaurs 66 million years ago?', a: ['An asteroid about 10 km wide hit Mexico', 'An ice age', 'Early humans hunted them'], c: 0, why: 'The Chicxulub crater lies under the Yucatan Peninsula. A worldwide layer of iridium-rich clay marks the impact.' },
  { t: 'impact', q: 'Which animals were most likely to survive the impact?', a: ['Small ones that could burrow or hide and eat many foods', 'The biggest predators', 'Animals that only ate one plant'], c: 0, why: 'Sunlight was blocked for months and food chains collapsed. Small animals with flexible diets, like early mammals and birds, made it through.' },
  { t: 'impact', q: 'About how much of life on Earth went extinct in that event?', a: ['About three of every four species', 'Almost none', 'Every living thing'], c: 0, why: 'About 75% of species vanished, including every non-bird dinosaur. The survivors filled the empty world, and mammals spread into it.' },
  // today
  { t: 'today', q: 'Roughly how many bacteria live in and on a human body?', a: ['About as many as the body\'s own cells', 'About 10 bacteria', 'None in a healthy person'], c: 0, why: 'A 2016 estimate puts it at about 38 trillion bacteria against about 30 trillion human cells, a ratio near 1 to 1 (the old "10 to 1" figure was wrong).' },
  { t: 'today', q: 'What do gut bacteria do for you?', a: ['Digest fibre, make some vitamins and train the immune system', 'Nothing useful', 'Pump blood'], c: 0, why: 'Gut microbes break down fibre into short-chain fatty acids, make vitamin K and some B vitamins, and help teach immune cells what to ignore.' },
  { t: 'today', q: 'Which part of every one of your cells was once a free-living bacterium?', a: ['The mitochondria', 'The nucleus', 'The cell membrane'], c: 0, why: 'The merge you made two billion years ago is still inside you. Your mitochondria even carry their own small loop of DNA, passed down from your mother.' },
  // extra questions (bank expansion, step 36)
  { t: 'hgt', q: 'What is the name for genes moving between living microbes, not from parent to offspring?', a: ['Horizontal gene transfer', 'Natural selection', 'Photosynthesis'], c: 0, why: 'Horizontal (or lateral) gene transfer happens through taking up DNA, viruses carrying genes, or cells joining to swap plasmids.' },
  { t: 'hgt', q: 'Which process lets two bacteria touch and pass a plasmid from one to the other?', a: ['Conjugation', 'Mitosis', 'Fermentation'], c: 0, why: 'In conjugation one cell builds a thin tube (a pilus) to the other and copies a plasmid across.' },
  { t: 'hgt', q: 'How can a virus move a gene from one bacterium to another?', a: ['It packs host DNA by mistake and injects it into the next cell', 'It eats the gene', 'It turns into a bacterium'], c: 0, why: 'This is called transduction. Bacteriophages sometimes carry pieces of their last host\'s DNA.' },
  { t: 'goe', q: 'What rock layers record the oxygen rising in the ancient ocean?', a: ['Banded iron formations', 'Coal seams', 'Coral reefs'], c: 0, why: 'Dissolved iron met oxygen and rusted out of the water, leaving striped red iron layers on the seafloor.' },
  { t: 'goe', q: 'What process releases the oxygen made by cyanobacteria?', a: ['Splitting water during photosynthesis', 'Burning sugar', 'Breaking down rocks'], c: 0, why: 'Oxygenic photosynthesis splits water for its electrons. The oxygen is left over as waste.' },
  { t: 'goe', q: 'Before the Great Oxidation Event, how much free oxygen was in the air?', a: ['Almost none', 'About the same as today', 'Much more than today'], c: 0, why: 'Early air was nearly oxygen-free. Today it is about 21% oxygen.' },
  { t: 'mito', q: 'Why does a cell with mitochondria get much more energy from food?', a: ['Using oxygen releases far more ATP per sugar than fermentation', 'Mitochondria eat other cells', 'Mitochondria store sunlight'], c: 0, why: 'Aerobic respiration yields roughly 30 ATP per glucose, compared with 2 from fermentation.' },
  { t: 'mito', q: 'From which parent do you inherit your mitochondria?', a: ['Your mother', 'Your father', 'Both equally'], c: 0, why: 'Mitochondria pass down in the egg cell. Sperm mitochondria are usually destroyed after fertilization.' },
  { t: 'chloro', q: 'Why is a chloroplast green?', a: ['Chlorophyll absorbs red and blue light and reflects green', 'It is full of green water', 'It contains copper'], c: 0, why: 'Chlorophyll absorbs mostly red and blue light. The green light that bounces back is what we see.' },
  { t: 'chloro', q: 'Like mitochondria, chloroplasts have their own...', a: ['DNA and ribosomes', 'nucleus', 'bones'], c: 0, why: 'Chloroplast DNA and bacteria-like ribosomes are leftovers from the free-living cyanobacterium.' },
  { t: 'chloro', q: 'Roughly how much of Earth\'s oxygen comes from ocean algae and cyanobacteria?', a: ['About half', 'Almost none', 'All of it'], c: 0, why: 'Marine phytoplankton do about half of Earth\'s photosynthesis. Land plants do most of the rest.' },
  { t: 'ice', q: 'Why does ice make a planet colder still?', a: ['White ice reflects sunlight back to space', 'Ice makes heat', 'Ice blocks volcanoes'], c: 0, why: 'This feedback is called the ice-albedo effect. More ice reflects more sunlight, which makes more ice.' },
  { t: 'ice', q: 'What kind of rocks show that ice reached the tropics?', a: ['Glacial deposits found near the ancient equator', 'Dinosaur nests', 'Volcanic glass'], c: 0, why: 'Magnetic clues in the rocks show where they formed. Glacier-dropped stones turn up in rocks that formed near the equator.' },
  { t: 'ice', q: 'What came soon after Snowball Earth ended?', a: ['The first large, complex animals', 'The first bacteria', 'The dinosaurs'], c: 0, why: 'The Ediacaran animals appear after the last snowball, around 575 million years ago, and the Cambrian follows.' },
  { t: 'multi', q: 'In a 2012 experiment, what did scientists see yeast evolve within about 60 days?', a: ['Snowflake-shaped clusters of cells', 'Legs', 'Chloroplasts'], c: 0, why: 'When the biggest clumps were selected each day, the yeast evolved to stay stuck together after dividing, forming "snowflakes".' },
  { t: 'multi', q: 'Why might sticking together help early cells?', a: ['Bigger clusters are harder for predators to eat', 'It makes them invisible', 'It stops them needing food'], c: 0, why: 'Being too big to swallow was likely an early advantage, along with sharing work and nutrients.' },
  { t: 'cambrian', q: 'Which famous fossil site preserves soft-bodied Cambrian animals in Canada?', a: ['The Burgess Shale', 'The La Brea tar pits', 'The Grand Canyon'], c: 0, why: 'The Burgess Shale in British Columbia, about 508 million years old, preserves even soft parts like guts and limbs.' },
  { t: 'cambrian', q: 'Which Cambrian animals were the first with complex eyes, like many-lensed insect eyes?', a: ['Trilobites and other arthropods', 'Jellyfish', 'Sponges'], c: 0, why: 'Trilobite eyes were made of calcite lenses. Anomalocaris also had large compound eyes.' },
  { t: 'cambrian', q: 'Our own group, animals with a backbone, has relatives in the Cambrian. Which one?', a: ['Pikaia and early fish-like chordates', 'Anomalocaris', 'Trilobites'], c: 0, why: 'Small chordates like Pikaia and Myllokunmingia swam in Cambrian seas.' },
  { t: 'cosmos', q: 'What were the first stars mostly made of?', a: ['Hydrogen and helium', 'Iron and carbon', 'Ice and rock'], c: 0, why: 'The Big Bang made almost only hydrogen and helium, with a trace of lithium. Everything heavier came later from stars.' },
  { t: 'cosmos', q: 'Why could liquid water stay on the young Earth?', a: ['Earth is the right distance from the Sun and big enough to hold air', 'The Moon heated it', 'It is made of ice'], c: 0, why: 'Earth sits in the Sun\'s "habitable zone", and its gravity holds an atmosphere that keeps water from boiling or freezing away.' },
  { t: 'land', q: 'What were among the first animals to live on land?', a: ['Arthropods like millipedes and early spiders', 'Mammals', 'Birds'], c: 0, why: 'Arthropods were on land by about 420 million years ago, long before four-legged animals.' },
  { t: 'land', q: 'What waxy layer helps land plants avoid drying out?', a: ['A cuticle', 'A shell', 'A cell wall made of bone'], c: 0, why: 'The cuticle and pores called stomata let plants hold water while still taking in carbon dioxide.' },
  { t: 'dino', q: 'What did many small dinosaurs have that birds still have?', a: ['Feathers', 'Fur', 'Scales only'], c: 0, why: 'Fossils from China show feathers on many theropods, and some had wings long before flight.' },
  { t: 'dino', q: 'Where did mammals live during the age of dinosaurs?', a: ['Alongside them, mostly small and active at night', 'They did not exist yet', 'Only in the sea'], c: 0, why: 'Mammals appeared about the same time as dinosaurs, but most stayed small until the dinosaurs were gone.' },
  { t: 'dino', q: 'How do we know some dinosaurs cared for their young?', a: ['Fossils of adults sitting on nests of eggs', 'Old paintings', 'Dinosaur DNA'], c: 0, why: 'Oviraptor-type dinosaurs have been found brooding nests, arms spread over the eggs like birds.' },
  { t: 'impact', q: 'What clue did the Alvarez team find in rocks from 66 million years ago?', a: ['A thin clay layer rich in iridium, rare on Earth but common in asteroids', 'Dinosaur footprints', 'Frozen ice'], c: 0, why: 'In 1980 they found extra iridium in that boundary layer worldwide, pointing to an asteroid impact.' },
  { t: 'today', q: 'Why do antibiotics often upset your stomach?', a: ['They kill helpful gut bacteria along with harmful ones', 'They add bacteria', 'They are made of sugar'], c: 0, why: 'Many antibiotics hit a wide range of bacteria, so the gut community is disturbed for a while.' },
  { t: 'today', q: 'About how long ago did modern humans appear?', a: ['About 300,000 years ago', '66 million years ago', '5,000 years ago'], c: 0, why: 'The oldest Homo sapiens fossils, from Jebel Irhoud in Morocco, are about 300,000 years old.' },
  { t: 'today', q: 'Which of these is a way microbes help people today?', a: ['Making yogurt, bread and some medicines', 'Making rocks', 'Powering phones'], c: 0, why: 'Microbes ferment food, and engineered bacteria make insulin and many other medicines.' },
  { t: 'spore', q: 'Why is it hard to kill bacteria that form endospores in hospitals?', a: ['Spores survive heat, drying and many disinfectants', 'Spores are invisible', 'Spores are viruses'], c: 0, why: 'C. difficile spores, for example, survive alcohol hand gels, so washing with soap and water matters.' },
  // traits
  { t: 'flag', q: 'What powers a bacterial flagellum\'s motor?', a: ['Protons flowing across the membrane', 'Sunlight hitting the tail', 'Tiny muscles'], c: 0, why: 'The flagellum is a real rotary motor. Protons flowing into the cell turn it, more than 100 times a second.' },
  { t: 'crispr', q: 'CRISPR first evolved in microbes as a defense against what?', a: ['Viruses', 'Oxygen', 'Cold'], c: 0, why: 'Microbes save pieces of viral DNA and use them to recognize and cut that virus the next time. Scientists turned this into a gene editing tool.' },
  { t: 'spore', q: 'What lets some bacteria survive boiling and drying for years?', a: ['Endospores', 'Flagella', 'Chloroplasts'], c: 0, why: 'An endospore is a dormant, armored form. It can wake up and grow again when conditions get better.' },
  { t: 'biofilm', q: 'What is a biofilm?', a: ['A slimy community of microbes stuck to a surface', 'One giant cell', 'A kind of virus'], c: 0, why: 'Dental plaque is a biofilm. The slime protects the microbes inside from drying out and from attack.' },
  { t: 'wall', q: 'What does lysozyme, found in tears and saliva, attack?', a: ['Bacterial cell walls', 'Viruses\' DNA', 'Red blood cells'], c: 0, why: 'Lysozyme cuts peptidoglycan, the mesh that holds many bacterial cell walls together. Alexander Fleming found it in 1922.' },
  { t: 'eye', q: 'What did early eyespots in single cells do?', a: ['Sense light so the cell could swim toward or away from it', 'Form detailed pictures', 'Detect sound'], c: 0, why: 'The alga Chlamydomonas has a light-sensing eyespot that steers it toward light it can use for photosynthesis.' },
  { t: 'toxin', q: 'What are bacteriocins?', a: ['Proteins bacteria make to kill rival bacteria', 'Vitamins bacteria make for us', 'Bacteria that live in ice'], c: 0, why: 'Bacteriocins usually target close relatives, which compete for the same food. Some are used to preserve food.' },
];
const TOPIC_NAMES = { cosmos: 'Stars and the early Earth', land: 'Life on land', dino: 'Dinosaurs', impact: 'The asteroid impact', today: 'Life today', hgt: 'Gene transfer', goe: 'The Great Oxidation Event', mito: 'Mitochondria', chloro: 'Chloroplasts', ice: 'Snowball Earth', multi: 'Multicellularity', cambrian: 'The Cambrian explosion', flag: 'Flagella', crispr: 'CRISPR', spore: 'Spores', biofilm: 'Biofilms', wall: 'Cell walls', eye: 'Eyespots', toxin: 'Bacteriocins', plasmid: 'Gene transfer', colony: 'Multicellularity', metab: 'Mitochondria' };

// ---------- eras and merges ----------
const ERAS = [
  { name: 'From the Big Bang', when: '13.8 billion years ago', bg: ['#1a1433', '#040309'], zones: 'light', len: 16, calm: true, check: 'cosmos',
    text: 'Hydrogen from the Big Bang gathers into stars. They forge carbon and oxygen, explode, and seed new worlds. Earth forms 4.54 billion years ago. Swim.' },
  { name: 'The Archean ocean', when: '3.5 billion years ago', bg: ['#4a2a16', '#120a05'], gate: 'hgt', zones: 'anoxic',
    text: 'You are a small archaeon in an iron-rich sea with no oxygen. Find the glowing bacterium and borrow one of its genes.' },
  { name: 'The Great Oxidation', when: '2.4 billion years ago', bg: ['#3d2b22', '#0e0907'], gate: 'mito', zones: 'anoxic', hazard: 'oxygen',
    text: 'Cyanobacteria are flooding the sea with oxygen, and it is toxic. Hide in the dark mud when a wave comes, and merge with a bacterium that can use oxygen.' },
  { name: 'The first algae', when: '1.5 billion years ago', bg: ['#173a33', '#06100d'], gate: 'chloro', zones: 'light',
    text: 'Big predatory cells now hunt in the sunlit shallows. Take in a cyanobacterium and you can live on light.' },
  { name: 'Snowball Earth', when: '700 million years ago', bg: ['#1d2c3d', '#070b11'], gate: 'multi', zones: 'vent', hazard: 'ice',
    text: 'Ice is closing in from every side. Stay near the warm vents, and keep your daughter cells close.' },
  { name: 'The Cambrian explosion', when: '540 million years ago', bg: ['#10284a', '#040a14'], zones: 'light', boss: 'boss',
    text: 'Animals have arrived, and so has a giant predator. Survive Anomalocaris.' },
  { name: 'Life moves onto land', when: '375 million years ago', bg: ['#26351c', '#080c05'], gate: 'land', zones: 'light',
    text: 'Plants are creeping out of the water, and fungi are helping them. Partner with a root fungus and follow the food ashore.' },
  { name: 'The age of dinosaurs', when: '68 million years ago', bg: ['#3a2c17', '#0d0905'], zones: 'light', boss: 'rex', dinos: true,
    text: 'Dinosaurs rule the land. You are a small, quick animal at their feet. Outlast Tyrannosaurus.' },
  { name: 'The impact', when: '66 million years ago', bg: ['#4a1d12', '#100504'], zones: 'vent', hazard: 'impact', len: 24, check: 'impact',
    text: 'An asteroid 10 km wide has hit Mexico. Debris is raining down. Stay out of the red circles and bounce back.' },
  { name: 'Today', when: 'now', bg: ['#1b2a33', '#06090c'], gate: 'gut', zones: 'light', final: true,
    text: 'Thirty trillion cells, each still carrying the mitochondrion from your first merge. One last partner: the bacteria in your gut.' },
];

const ERA_STORY = [
  ['Everything starts as hydrogen. Stars cook it into the carbon and oxygen that life is made of.', 'Star dust that will become the first cell.', 'Swim for a moment. One question takes you to Earth.'],
  ['Earth has cooled and has oceans. Life has begun, but there is no oxygen yet.', 'A tiny archaeon: one simple cell.', 'Find the glowing bacterium and touch it. Answer right to take one of its genes.'],
  ['Cyanobacteria learned to make food from sunlight. They give off oxygen, and to most cells it is poison.', 'An archaeon with a borrowed gene.', 'Hide in the dark mud when the oxygen wave comes. Merge with the bacterium that can breathe oxygen.'],
  ['The bacterium you swallowed became a mitochondrion, a power plant inside you. Now big cells hunt each other.', 'The first eukaryote: a cell with a nucleus and mitochondria.', 'Take in a cyanobacterium so you can live on light.'],
  ['So much greenhouse gas was used up that the whole planet froze over.', 'An alga that lives on sunlight.', 'Stay near the warm vents. Merge with your daughter cell to become many cells.'],
  ['Many-celled life took off. Animals with eyes, shells and claws appear almost at once.', 'A colony of cells working as one body.', 'Survive the giant predator Anomalocaris.'],
  ['Plants move onto land, but they need fungi to pull food out of rock and soil.', 'A small many-celled creature near the shore.', 'Partner with a root fungus.'],
  ['Life has spread over every continent. Dinosaurs have ruled for 160 million years.', 'A small, quick mammal at their feet.', 'Outlast Tyrannosaurus.'],
  ['An asteroid 10 km wide hits Mexico. Most dinosaurs die. Small survivors bounce back.', 'A small mammal trying to survive.', 'Stay out of the red circles until the dust settles.'],
  ['Those small mammals became primates, then people. Every cell in you still carries that first mitochondrion.', 'A human, made of 30 trillion cells.', 'Make your last merge: the bacteria in your gut.']
];
ERAS.forEach((E, i) => { [E.why, E.you, E.todo] = ERA_STORY[i]; });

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
  land: { partner: 'Root fungus', goal: 'a root fungus', color: '#e6c88a', form: 'Land animal', short: 'Land',
    gain: 'Fungi fed the first land plants, and the plants fed animals. Your line walks ashore: +2 health and a faster dash.',
    apply: (p) => { p.land = true; p.maxHp += 2; p.hp += 2; p.dashCd *= 0.75; } },
  gut: { partner: 'Gut bacteria', goal: 'your gut bacteria', color: '#4fd6c8', form: 'Human', short: 'Microbiome',
    gain: 'About as many bacteria as human cells now live in you. They digest your food and guard you: +3 health, and you heal slowly.',
    apply: (p) => { p.gut = true; p.maxHp += 3; p.hp += 3; } },
};
// colours of everything on the player's side, checked against enemy colours in tests/colors.test.js
const FRIEND_COLORS = { player: '#5fd0b0', archaeon: '#a982d8', daughter: '#6fcfac', gene: '#ffd98a', mito: '#ff9a4d', chloro: '#7be07b', fungus: '#e6c88a', gut: '#4fd6c8' };
const FORM_ORDER = [['start', 'Archaeon'], ['hgt', 'Gene'], ['mito', 'Mitochondrion'], ['chloro', 'Chloroplast'], ['multi', 'Many cells'], ['land', 'Land'], ['gut', 'Human']];

const ENEMY_KINDS = {
  rival: { name: 'Rival bacterium', color: '#e86a5c', r: 12, hp: 3, speed: 100, dmg: 1, xp: 1,
    lore: 'Bacteria fight over food all the time. Many make toxins that kill their neighbors.' },
  virus: { name: 'Virus', color: '#cfc8ff', r: 7, hp: 1, speed: 128, dmg: 1, xp: 1,
    lore: 'Viruses that infect bacteria, called phages, are the most common biological thing on Earth.' },
  bdello: { name: 'Bdellovibrio', color: '#d6336c', r: 8, hp: 2, speed: 90, dmg: 1, xp: 1,
    fact: '<b>Bdellovibrio</b> is a real predatory bacterium. It drills into other bacteria and eats them from the inside.' },
  protist: { name: 'Predatory protist', color: '#7048e8', r: 22, hp: 12, speed: 52, dmg: 2, xp: 3,
    fact: '<b>Predatory protists</b> swallow smaller cells whole. Engulfing prey this way may be how the first mitochondrion got inside its host.' },
  raptor: { name: 'Small raptor', color: '#c4572e', r: 16, hp: 5, speed: 150, dmg: 2, xp: 2,
    fact: '<b>Raptors</b> like Velociraptor were turkey-sized and covered in feathers, not the giants in films.' },
  boss: { name: 'Anomalocaris', color: '#e0533d', r: 58, hp: 220, speed: 70, dmg: 3, xp: 0,
    lore: 'Anomalocaris grew up to a meter long, a giant for its time, with grasping front arms and huge compound eyes.' },
  rex: { name: 'Tyrannosaurus', color: '#b8462c', r: 70, hp: 260, speed: 78, dmg: 3, xp: 0,
    lore: 'Tyrannosaurus had one of the strongest bites of any land animal, and lived right up to the asteroid impact.' },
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

