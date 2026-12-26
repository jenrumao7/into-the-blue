// Every word in the dive lives here, so a diver can review it without touching code.
// Names only: common name, scientific name, and where that name was checked.
// They appear for a moment when you touch something, and are kept in the log.
const LIFE = {
  jelly: ['Jellyfish', 'Scyphozoa'],
  lantern: ['Spotted lanternfish', 'Myctophum punctatum', 'https://www.fishbase.se/summary/Myctophum-punctatum.html'],
  whale: ['Sperm whale', 'Physeter macrocephalus'],
  chain: ['Siphonophore', 'Siphonophorae'],
  dumbo: ['Dumbo octopus', 'Grimpoteuthis'],
  chromis: ['Blue-green chromis', 'Chromis viridis', 'https://fishbase.se/summary/SpeciesSummary.php?id=5679'],
  anthias: ['Peach anthias', 'Nemanthias dispar', 'https://fishbase.org/summary/7454'],
  clown: [
    'Clown anemonefish',
    'Amphiprion ocellaris',
    'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/clown-anemonefish/'
  ],
  clark: ["Clark's anemonefish", 'Amphiprion clarkii', 'https://fishbase.se/summary/5448'],
  butterfly: ['Forcepsfish', 'Forcipiger flavissimus', 'https://www.fishbase.org/summary/5584'],
  threadfin: ['Threadfin butterflyfish', 'Chaetodon auriga', 'https://fishesofaustralia.net.au/home/species/2375'],
  raccoon: ['Raccoon butterflyfish', 'Chaetodon lunula', 'https://reeflifesurvey.com/species/Chaetodon-lunula'],
  idol: ['Moorish idol', 'Zanclus cornutus', 'https://www.fishbase.se/summary/zanclus-cornutus'],
  tang: ['Palette surgeonfish', 'Paracanthurus hepatus', 'https://www.fishbase.org/summary/Paracanthurus-hepatus.html'],
  convict: ['Convict surgeonfish', 'Acanthurus triostegus', 'https://fishbase.se/summary/1260'],
  emperor: ['Emperor angelfish', 'Pomacanthus imperator', 'https://www.fishbase.org/summary/6504'],
  regal: ['Regal angelfish', 'Pygoplites diacanthus', 'https://fishbase.se/summary/6572'],
  bicolor: [
    'Bicolor angelfish',
    'Centropyge bicolor',
    'https://www.fishbase.se/Country/CountryChecklist.php?c_code=626&showAll=yes&vhabitat=all2'
  ],
  damsel: ['Sapphire devil', 'Chrysiptera cyanea', 'https://fishbase.se/summary/5695'],
  humbug: [
    'Whitetail dascyllus',
    'Dascyllus aruanus',
    'https://www.fishbase.se/Country/CountryChecklist.php?c_code=626&showAll=yes&vhabitat=all2'
  ],
  firefish: ['Fire goby', 'Nemateleotris magnifica', 'https://www.fishbase.se/summary/6629'],
  trigger: ['Clown triggerfish', 'Balistoides conspicillum', 'https://fishbase.se/ComNames/CommonNameSummary.php?autoctr=15983'],
  redtooth: ['Redtooth triggerfish', 'Odonus niger', 'https://australian.museum/redtooth-triggerfish-odonus-niger'],
  boxfish: ['Yellow boxfish', 'Ostracion cubicum', 'https://fishbase.org/summary/6555'],
  puffer: [
    'White-spotted puffer',
    'Arothron hispidus',
    'https://www.fishbase.se/FieldGuide/FieldGuideSummary.php?genusname=Arothron&speciesname=hispidus&c_code=608'
  ],
  napoleon: ['Humphead wrasse', 'Cheilinus undulatus', 'https://fishbase.se/summary/5604'],
  cleaner: ['Bluestreak cleaner wrasse', 'Labroides dimidiatus', 'https://fishbase.se/summary/5459'],
  snapper: ['Common bluestripe snapper', 'Lutjanus kasmira', 'https://en.wikipedia.org/wiki/Lutjanus_kasmira'],
  grouper: ['Blacktip grouper', 'Epinephelus fasciatus', 'https://www.fishbase.org/summary/5348'],
  batfish: ['Longfin batfish', 'Platax teira', 'https://fishbase.org/summary/5739'],
  trevally: ['Giant trevally', 'Caranx ignobilis', 'https://www.fishbase.se/summary/SpeciesSummary.php?id=1895'],
  barracuda: ['Great barracuda', 'Sphyraena barracuda', 'https://fishbase.se/summary/1235'],
  lionfish: [
    'Red lionfish',
    'Pterois volitans',
    'https://www.fishbase.se/Country/CountryChecklist.php?showAll=yes&c_code=036&vhabitat=dangerous'
  ],
  moray: ['Giant moray', 'Gymnothorax javanicus', 'https://fishbase.se/summary/SpeciesSummary.php?id=6380'],
  garden: ['Spotted garden eel', 'Heteroconger hassi', 'https://fishbase.se/summary/12619'],
  blacktip: ['Blacktip reef shark', 'Carcharhinus melanopterus', 'https://fishbase.se/summary/877'],
  zebra: ['Zebra shark', 'Stegostoma tigrinum', 'https://en.wikipedia.org/wiki/Zebra_shark'],
  manta: ['Reef manta ray', 'Mobula alfredi', 'https://www.mantatrust.org/mobula-alfredi'],
  eagle: ['Ocellated eagle ray', 'Aetobatus ocellatus', 'https://en.wikipedia.org/wiki/Aetobatus_ocellatus'],
  ray: [
    'Bluespotted ribbontail ray',
    'Taeniura lymma',
    'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/bluespotted-ribbontail-ray'
  ],
  turtle: ['Green turtle', 'Chelonia mydas', 'https://oceanservice.noaa.gov/facts/green-turtle.html'],
  squid: ['Bigfin reef squid', 'Sepioteuthis lessoniana', 'https://www.sealifebase.ca/summary/57302'],
  shrimp: [
    'Pacific cleaner shrimp',
    'Lysmata amboinensis',
    'https://www.aquariumofpacific.org/onlinelearningcenter/species/pacific_cleaner_shrimp'
  ],
  slug: ["Willan's chromodoris", 'Chromodoris willani', 'https://www.seaslugforum.net/chrowill.htm'],
  table: ['Table coral', 'Acropora cytherea', 'https://en.wikipedia.org/wiki/Acropora_cytherea'],
  staghorn: ['Staghorn coral', 'Acropora muricata', 'https://en.wikipedia.org/wiki/Acropora_muricata'],
  acropora: ['Bushy staghorn coral', 'Acropora valida', 'https://gbif.org/species/5711920'],
  millepora: ['Bush coral', 'Acropora', 'https://3d.si.edu/corals'],
  cauliflower: ['Antler coral', 'Pocillopora grandis', 'https://gbif.org/species/4339426'],
  finger: ['Finger coral', 'Acropora humilis', 'https://3d.si.edu/corals'],
  nest: ['Lace coral', 'Pocillopora damicornis', 'https://en.wikipedia.org/wiki/Pocillopora_damicornis'],
  honeycomb: ['Honeycomb coral', 'Merulinidae', 'https://3d.si.edu/corals'],
  maze: ['Brain coral', 'Goniastrea favulus', 'https://gbif.org/species/2260148'],
  crust: ['Crusting coral', 'Montipora', 'https://3d.si.edu/corals'],
  leather: ['Toadstool leather coral', 'Sarcophyton', 'https://en.wikipedia.org/wiki/Sarcophyton_glaucum'],
  whorl: ['Porcelain coral', 'Leptoseris gardineri', 'https://www.gbif.org/species/5184812'],
  scroll: ['Ruffled coral', 'Merulina', 'https://3d.si.edu/corals'],
  mushroom: ['Mushroom coral', 'Fungia fungites', 'https://gbif.org/species/2260627'],
  bubble: ['Bubble coral', 'Plerogyra sinuosa', 'https://en.wikipedia.org/wiki/Plerogyra_sinuosa'],
  flowerpot: [
    'Flowerpot coral',
    'Goniopora',
    'https://www.coris.noaa.gov/activities/palau_coral_field_id/field_guide_corals_palau_2020.pdf'
  ],
  hammer: ['Hammer coral', 'Fimbriaphyllia ancora', 'https://sealifebase.ca/summary/46644'],
  xenia: ['Pulse coral', 'Xenia', 'https://en.wikipedia.org/wiki/Xenia_(coral)'],
  suncoral: ['Orange cup coral', 'Tubastraea coccinea', 'https://invasions.si.edu/nemesis/species_summary/53808'],
  clam: ['Maxima clam', 'Tridacna maxima', 'https://www.sealifebase.org/summary/83870'],
  fan: ['Sea fan', 'Annella mollis', 'https://sealifebase.se/summary/Annella-mollis'],
  barrel: ['Giant barrel sponge', 'Xestospongia testudinaria', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3771914'],
  anemone: ['Magnificent anemone', 'Radianthus magnifica', 'https://en.wikipedia.org/wiki/Radianthus_magnifica'],
  bubbletip: ['Bubble-tip anemone', 'Entacmaea quadricolor', 'https://www.sealifebase.org/summary/129744'],
  urchin: ['Long-spined urchin', 'Diadema setosum', 'https://museum.wa.gov.au/online-collections/names/Diadema-setosum'],
  pencil: ['Slate pencil urchin', 'Heterocentrotus mamillatus', 'https://reeflifesurvey.com/species/heterocentrotus-mamillatus/'],
  star: ['Red sea star', 'Fromia milleporella', 'https://en.wikipedia.org/wiki/Fromia_milleporella'],
  cucumber: ['Pineapple sea cucumber', 'Thelenota ananas', 'https://www.sealifebase.se/summary/Thelenota-ananas'],
  picasso: ['Picasso triggerfish', 'Rhinecanthus aculeatus', 'https://www.fishbase.se/summary/Rhinecanthus-aculeatus.html'],
  lemonpeel: ['Lemonpeel angelfish', 'Centropyge flavissima', 'https://www.fishbase.se/summary/Centropyge-flavissima.html'],
  flame: ['Flame angelfish', 'Centropyge loricula', 'https://www.fishbase.se/summary/Centropyge-loricula.html'],
  sailfin: ['Sailfin tang', 'Zebrasoma velifer', 'https://www.fishbase.se/summary/Zebrasoma-velifer.html'],
  powder: ['Powder blue tang', 'Acanthurus leucosternon', 'https://www.fishbase.se/summary/Acanthurus-leucosternon.html'],
  foxface: ['Foxface rabbitfish', 'Siganus vulpinus', 'https://www.fishbase.se/summary/Siganus-vulpinus.html'],
  azure: ['Azure demoiselle', 'Chrysiptera hemicyanea', 'https://www.fishbase.se/summary/Chrysiptera-hemicyanea.html'],
  domino: ['Domino damselfish', 'Dascyllus trimaculatus', 'https://www.fishbase.se/summary/Dascyllus-trimaculatus.html'],
  tomato: ['Tomato clownfish', 'Amphiprion frenatus', 'https://www.fishbase.se/summary/Amphiprion-frenatus.html'],
  skunk: ['Pink skunk clownfish', 'Amphiprion perideraion', 'https://www.fishbase.se/summary/Amphiprion-perideraion.html'],
  maroon: ['Maroon clownfish', 'Amphiprion biaculeatus', 'https://www.fishbase.se/summary/Amphiprion-biaculeatus.html'],
  sixline: ['Six-line wrasse', 'Pseudocheilinus hexataenia', 'https://www.fishbase.se/summary/Pseudocheilinus-hexataenia.html'],
  melanurus: ['Tail-spot wrasse', 'Halichoeres melanurus', 'https://www.fishbase.se/summary/Halichoeres-melanurus.html'],
  tusk: ['Harlequin tuskfish', 'Choerodon fasciatus', 'https://www.fishbase.se/summary/Choerodon-fasciatus.html'],
  copperband: ['Copperband butterflyfish', 'Chelmon rostratus', 'https://www.fishbase.se/summary/Chelmon-rostratus.html'],
  klein: ["Klein's butterflyfish", 'Chaetodon kleinii', 'https://www.fishbase.se/summary/Chaetodon-kleinii.html'],
  saddle: ['Saddled butterflyfish', 'Chaetodon ephippium', 'https://www.fishbase.se/summary/Chaetodon-ephippium.html'],
  naso: ['Orangespine unicornfish', 'Naso lituratus', 'https://www.fishbase.se/summary/Naso-lituratus.html'],
  flamehawk: ['Flame hawkfish', 'Neocirrhites armatus', 'https://www.fishbase.se/summary/Neocirrhites-armatus.html'],
  longhawk: ['Longnose hawkfish', 'Oxycirrhites typus', 'https://www.fishbase.se/summary/Oxycirrhites-typus.html'],
  blenny: ['Bicolor blenny', 'Ecsenius bicolor', 'https://www.fishbase.se/summary/Ecsenius-bicolor.html'],
  watchman: ['Yellow watchman goby', 'Cryptocentrus cinctus', 'https://www.fishbase.se/summary/Cryptocentrus-cinctus.html'],
  cowfish: ['Longhorn cowfish', 'Lactoria cornuta', 'https://www.fishbase.se/summary/Lactoria-cornuta.html'],
  lyretail: ['Lyretail anthias', 'Pseudanthias squamipinnis', 'https://www.fishbase.se/summary/Pseudanthias-squamipinnis.html'],
  pajama: ['Pajama cardinalfish', 'Sphaeramia nematoptera', 'https://www.fishbase.se/summary/Sphaeramia-nematoptera.html'],
  cuttle: ['Cuttlefish', 'Sepia'],
  octopus: ['Octopus', 'Octopus'],
  ribbon: ['Ribbon eel', 'Rhinomuraena quaesita', 'https://www.fishbase.se/summary/Rhinomuraena-quaesita.html'],
  honeymoray: ['Honeycomb moray', 'Gymnothorax favagineus', 'https://www.fishbase.se/summary/Gymnothorax-favagineus.html'],
  snowflake: ['Snowflake moray', 'Echidna nebulosa', 'https://www.fishbase.se/summary/Echidna-nebulosa.html'],
  pygmy: ["Bargibant's pygmy seahorse", 'Hippocampus bargibanti', 'https://www.fishbase.se/summary/Hippocampus-bargibanti.html'],
  kuda: ['Yellow seahorse', 'Hippocampus kuda', 'https://www.fishbase.se/summary/Hippocampus-kuda.html'],
  boxer: ['Banded coral shrimp', 'Stenopus hispidus', 'https://www.sealifebase.se/summary/Stenopus-hispidus.html'],
  moon: ['Moon jelly', 'Aurelia aurita', 'https://www.sealifebase.se/summary/Aurelia-aurita.html'],
  nautilus: ['Chambered nautilus', 'Nautilus pompilius', 'https://www.sealifebase.se/summary/Nautilus-pompilius.html'],
  whaleshark: ['Whale shark', 'Rhincodon typus', 'https://www.fishbase.se/summary/Rhincodon-typus.html'],
  hammerhead: ['Great hammerhead', 'Sphyrna mokarran', 'https://www.fishbase.se/summary/Sphyrna-mokarran.html'],
  tiger: ['Tiger shark', 'Galeocerdo cuvier', 'https://www.fishbase.se/summary/Galeocerdo-cuvier.html'],
  humpback: ['Humpback whale', 'Megaptera novaeangliae', 'https://www.sealifebase.se/summary/Megaptera-novaeangliae.html'],
  orca: ['Orca', 'Orcinus orca', 'https://www.sealifebase.se/summary/Orcinus-orca.html'],
  dolphin: ['Bottlenose dolphin', 'Tursiops'],
  dugong: ['Dugong', 'Dugong dugon', 'https://www.sealifebase.se/summary/Dugong-dugon.html'],
  sunfish: ['Ocean sunfish', 'Mola mola', 'https://www.fishbase.se/summary/Mola-mola.html'],
  lobster: ['Spiny lobster', 'Panulirus'],
  blueface: ['Blueface angelfish', 'Pomacanthus xanthometopon', 'https://www.fishbase.se/summary/Pomacanthus-xanthometopon.html'],
  bait: ['Round herring', 'Etrumeus'],
  parrot: ['Parrotfish', 'Calotomus'],
  catfish: ['Striped eel catfish', 'Plotosus lineatus', 'https://www.fishbase.se/summary/Plotosus-lineatus.html'],
  porcupine: ['Long-spine porcupinefish', 'Diodon holocanthus', 'https://www.fishbase.se/summary/Diodon-holocanthus.html'],
  mandarin: ['Mandarinfish', 'Synchiropus splendidus', 'https://www.fishbase.se/summary/Synchiropus-splendidus.html'],
  tuna: ['Yellowfin tuna', 'Thunnus albacares', 'https://www.fishbase.se/summary/Thunnus-albacares.html'],
  amberjack: ['Greater amberjack', 'Seriola dumerili', 'https://www.fishbase.se/summary/Seriola-dumerili.html'],
  kamasu: ['Schooling barracuda', 'Sphyraena'],
  giantgrouper: ['Giant grouper', 'Epinephelus lanceolatus', 'https://www.fishbase.se/summary/Epinephelus-lanceolatus.html'],
  sailfish: ['Sailfish', 'Istiophorus platypterus', 'https://www.fishbase.se/summary/Istiophorus-platypterus.html'],
  oceanmanta: ['Oceanic manta ray', 'Mobula birostris', 'https://www.fishbase.se/summary/Mobula-birostris.html'],
  sandpuffer: ['White-spotted pufferfish', 'Torquigener albomaculosus', 'https://www.fishbase.se/summary/Torquigener-albomaculosus.html'],
  fangtooth: ['Common fangtooth', 'Anoplogaster cornuta', 'https://www.fishbase.se/summary/Anoplogaster-cornuta.html'],
  hatchet: ['Lovely hatchetfish', 'Argyropelecus aculeatus', 'https://www.fishbase.se/summary/Argyropelecus-aculeatus.html'],
  viper: ["Sloane's viperfish", 'Chauliodus sloani', 'https://www.fishbase.se/summary/Chauliodus-sloani.html'],
  frilled: ['Frilled shark', 'Chlamydoselachus anguineus', 'https://www.fishbase.se/summary/Chlamydoselachus-anguineus.html'],
  grenadier: ['Abyssal grenadier', 'Coryphaenoides armatus', 'https://www.fishbase.se/summary/Coryphaenoides-armatus.html'],
  football: ['Atlantic footballfish', 'Himantolophus groenlandicus', 'https://www.fishbase.se/summary/Himantolophus-groenlandicus.html'],
  roughy: ['Orange roughy', 'Hoplostethus atlanticus', 'https://www.fishbase.se/summary/Hoplostethus-atlanticus.html'],
  coelacanth: ['Coelacanth', 'Latimeria chalumnae', 'https://www.fishbase.se/summary/Latimeria-chalumnae.html'],
  barreleye: ['Barreleye', 'Macropinna microstoma', 'https://www.fishbase.se/summary/Macropinna-microstoma.html'],
  loosejaw: ['Stoplight loosejaw', 'Malacosteus niger', 'https://www.fishbase.se/summary/Malacosteus-niger.html'],
  goblin: ['Goblin shark', 'Mitsukurina owstoni', 'https://www.fishbase.se/summary/Mitsukurina-owstoni.html'],
  oarfish: ['Oarfish', 'Regalecus glesne', 'https://www.fishbase.se/summary/Regalecus-glesne.html'],
  dragonfish: ['Boa dragonfish', 'Stomias boa', 'https://www.fishbase.se/summary/Stomias-boa.html'],
  cuskeel: ['Galathea cusk-eel', 'Abyssobrotula galatheae', 'https://www.fishbase.se/summary/Abyssobrotula-galatheae.html'],
  lancetfish: ['Lancetfish', 'Alepisaurus ferox', 'https://www.fishbase.se/summary/Alepisaurus-ferox.html']
};
// how it lives: company, when it feeds, metres, and one thing worth knowing. Shown when someone asks to read more.
// shortcut: written from general knowledge, not checked one by one; have a diver or a source confirm each before calling it fact-checked
const HOW = {
  chromis: ['Clouds of dozens', 'Picks plankton by day', '1-12', 'When you come close the whole cloud drops into its coral at once.'],
  anthias: ['Big mixed groups', 'Picks plankton by day', '1-35', 'Most are female. When the male goes, a female turns into the next one.'],
  lyretail: ['Harems of dozens', 'Picks plankton by day', '1-35', 'The orange females can become purple males.'],
  clown: [
    'A family of a few',
    'Picks plankton by day',
    '1-15',
    'A coat of slime keeps the anemone from stinging it. The biggest is always the female.'
  ],
  clark: ['A pair and their young', 'Picks plankton by day', '1-60', 'It will live in more kinds of anemone than any other clownfish.'],
  tomato: ['A pair', 'Picks plankton by day', '1-12', 'It will rush at a diver a hundred times its size.'],
  skunk: ['A small family', 'Picks plankton by day', '3-20', "It rarely goes more than an arm's length from its anemone."],
  maroon: ['A pair', 'Picks plankton by day', '1-16', 'The female can be several times bigger than her mate.'],
  butterfly: ['Alone or in pairs', 'Picks by day', '2-145', 'That long snout reaches worms deep in the cracks.'],
  threadfin: ['Pairs', 'Picks by day', '1-35', 'The dark band hides its eye, so an attacker aims at the wrong end.'],
  raccoon: ['Pairs or small groups', 'Feeds at night', '1-30', 'Unusual for a butterflyfish: it is busiest after dark.'],
  copperband: ['Alone or in pairs', 'Picks by day', '1-25', 'The spot by its tail is a false eye.'],
  klein: ['Pairs or groups', 'Picks by day', '4-60', 'One of the deeper-living butterflyfishes.'],
  saddle: ['Pairs', 'Picks by day', '1-30', 'Pairs stay together, often for years.'],
  idol: ['Pairs or small groups', 'Picks sponges by day', '1-180', 'The only living member of its family.'],
  tang: ['Loose groups', 'Picks plankton by day', '2-40', 'A sharp spine folds away beside its tail.'],
  convict: ['Grazing crowds', 'Grazes by day', '1-25', "They mob a damselfish's garden, so it cannot chase them all."],
  powder: ['Pairs to big crowds', 'Grazes by day', '1-25', 'Its bright blue warns rivals off its patch.'],
  sailfin: ['Pairs', 'Grazes by day', '1-45', 'It raises its fins to look twice as big.'],
  naso: ['Pairs or groups', 'Grazes by day', '1-90', 'Two fixed blades on its tail cut like a scalpel.'],
  foxface: ['Pairs', 'Grazes by day', '1-30', 'Its fin spines are venomous. Pairs take turns on watch.'],
  emperor: ['Alone or in pairs', 'Picks sponges by day', '1-100', 'Young ones look so different they were once thought another species.'],
  blueface: ['Alone or in pairs', 'Picks sponges by day', '5-30', 'Listen for a low thump: big angelfish can grunt.'],
  regal: ['Pairs', 'Picks sponges by day', '1-80', 'Shy. It slips between ledges as you get close.'],
  bicolor: ['Pairs or small groups', 'Grazes by day', '1-25', 'All start life female.'],
  lemonpeel: ['Small groups', 'Grazes by day', '3-25', 'Some surgeonfish copy its colours when young.'],
  flame: ['Small harems', 'Grazes by day', '5-60', 'Hides more than it shows.'],
  damsel: ['Small groups', 'Picks by day', '0-10', 'It farms and guards its own patch.'],
  azure: ['Small groups', 'Picks plankton by day', '1-38', 'It keeps to one coral head.'],
  humbug: ['A coral each', 'Picks plankton by day', '1-20', 'The whole group shares a single branching coral.'],
  domino: ['Groups', 'Picks plankton by day', '1-55', 'Young ones share anemones with clownfish.'],
  firefish: ['Pairs', 'Picks plankton by day', '6-60', 'It flicks its long fin to signal, then dives into a burrow.'],
  watchman: ['Shares a burrow', 'Picks by day', '1-15', 'A nearly blind shrimp digs the burrow. The goby stands guard.'],
  blenny: ['Alone', 'Grazes by day', '2-25', 'It watches you from a hole with just its head out.'],
  flamehawk: ['Alone or in pairs', 'Ambushes by day', '1-15', 'It perches among coral branches and waits.'],
  longhawk: ['Alone or in pairs', 'Ambushes by day', '10-100', 'Its red checks vanish against a sea fan at depth.'],
  trigger: ['Alone', 'Hunts by day', '1-75', 'It blows water at urchins to flip them over.'],
  picasso: ['Alone', 'Hunts by day', '0-4', 'It guards its patch and will nip a fin.'],
  redtooth: ['Huge loose clouds', 'Picks plankton by day', '5-40', 'Get close and hundreds dive into holes, tails sticking out.'],
  boxfish: ['Alone', 'Picks by day', '1-45', 'It has a box of bone, and leaks poison when stressed.'],
  cowfish: ['Alone', 'Picks by day', '1-45', 'It blows the sand away to uncover worms.'],
  puffer: ['Alone', 'Hunts at night', '1-50', 'It gulps water to become too big to swallow.'],
  porcupine: ['Alone', 'Hunts at night', '2-35', 'Those spines stand up when it swells.'],
  napoleon: ['Alone or in pairs', 'Hunts by day', '1-60', 'It can live past 30 and eats crown-of-thorns starfish.'],
  cleaner: ['A pair at a station', 'Cleans by day', '1-40', 'It eats parasites off bigger fish, even from inside their mouths.'],
  sixline: ['Alone', 'Hunts by day', '1-20', 'At night it sleeps in a bubble of its own slime.'],
  melanurus: ['Small groups', 'Hunts by day', '2-15', 'It dives into the sand to sleep.'],
  tusk: ['Alone', 'Hunts by day', '5-35', 'Blue teeth for cracking shells.'],
  snapper: ['Big schools', 'Hunts at night', '3-60', 'By day they rest together. After dark they split up and hunt.'],
  grouper: ['Alone', 'Ambushes, day or night', '4-160', 'It can change the shade of its bands in seconds.'],
  giantgrouper: ['Alone', 'Ambushes, day or night', '1-100', 'One of the largest reef fish. It can weigh more than 300 kg.'],
  parrot: ['Small groups', 'Grazes by day', '1-30', 'That crunch is its beak on rock. It comes out the other end as sand.'],
  batfish: ['Small schools', 'Feeds by day', '3-20', 'Curious about divers and often follows them.'],
  catfish: ['A tight rolling ball', 'Feeds at night', '1-60', 'Hundreds of young move as one. Their spines are venomous.'],
  mandarin: ['Small groups', 'Picks by day', '1-18', 'Pairs rise together to mate as the light goes.'],
  pajama: ['Hanging groups', 'Hunts at night', '1-14', 'The father carries the eggs in his mouth.'],
  trevally: ['Schools or alone', 'Hunts at dawn and dusk', '0-100', 'Hunts in packs, and can snatch birds from the air.'],
  amberjack: ['Small packs', 'Hunts by day', '18-70', 'Fast packs that patrol the deep edge of a reef.'],
  barracuda: ['Alone', 'Hunts by day', '1-100', 'It hangs still, then strikes in one burst.'],
  kamasu: ['Big schools', 'Hunts at night', '3-100', 'They school by day and spread out to hunt after dark.'],
  bait: ['Thousands', 'Picks plankton', '0-125', 'Each fish follows its neighbours, so the whole ball flows away from danger.'],
  tuna: ['Fast schools', 'Hunts by day', '1-250', 'It runs warmer than the sea around it.'],
  lionfish: ['Alone or in small groups', 'Hunts at dusk and night', '2-55', 'It herds small fish with its fins. The spines are venomous.'],
  moray: ['Alone', 'Hunts at night', '1-50', 'That open mouth is just how it breathes.'],
  honeymoray: ['Alone', 'Hunts at night', '1-45', 'A second set of jaws in its throat drags food down.'],
  snowflake: ['Alone', 'Hunts at night', '2-30', 'Blunt teeth for crushing crabs.'],
  ribbon: ['Alone in a burrow', 'Ambushes by day', '1-57', 'Black when young, then blue, and yellow as a female.'],
  garden: ['Colonies of hundreds', 'Picks plankton by day', '7-45', 'They hardly ever leave the burrow. Come close and they sink.'],
  blacktip: ['Alone or in small groups', 'Hunts at dawn, dusk and night', '1-30', 'Shy of divers. Most people see its tail.'],
  zebra: ['Alone', 'Hunts at night', '1-60', 'Pups are striped like a zebra. Adults are spotted.'],
  hammerhead: ['Alone', 'Hunts at dusk and night', '1-300', 'Its wide head finds stingrays hidden under sand.'],
  tiger: ['Alone', 'Hunts at night', '1-350', 'It eats almost anything, from turtles to crabs.'],
  whaleshark: [
    'Mostly alone',
    'Filters plankton, day or night',
    '0-1900',
    'The biggest fish there is, and it eats some of the smallest things.'
  ],
  manta: ['Alone or in trains', 'Filters plankton, day or night', '1-120', 'It visits cleaning stations, like a car wash.'],
  oceanmanta: ['Mostly alone', 'Filters plankton', '0-1000', 'Up to about 7 m across, with the biggest brain of any fish.'],
  eagle: ['Alone or in groups', 'Digs by day', '1-60', "It digs up clams with a snout like a duck's bill."],
  ray: ['Alone', 'Hunts at night', '1-30', 'It rests under ledges by day. The tail spine is venomous.'],
  turtle: ['Alone', 'Grazes by day', '0-40', 'It sleeps wedged under a ledge, for hours on one breath.'],
  dolphin: ['Pods', 'Hunts day or night', '0-300', 'Each has its own whistle, used like a name.'],
  dugong: ['Alone or in pairs', 'Grazes day or night', '0-35', 'It leaves long bare trails through seagrass.'],
  humpback: ['Alone or a mother and calf', 'Feeds in colder seas', '0-150', 'Only males sing the long songs.'],
  orca: ['Family pods', 'Hunts day or night', '0-250', 'Sons and daughters may stay with their mother for life.'],
  sunfish: ['Alone', 'Hunts by day', '0-600', 'It dives into cold water, then lies on its side in the sun to warm up.'],
  sailfish: ['Alone or in packs', 'Hunts by day', '0-200', 'A pack takes turns to slash through a bait ball.'],
  cuttle: ['Alone or in pairs', 'Hunts by day', '1-50', 'It is colour-blind, yet matches the colours around it.'],
  octopus: ['Alone', 'Hunts by day or night', '1-50', 'Three hearts, blue blood, and most of its nerve cells are in its arms.'],
  squid: ['Small groups', 'Hunts at night', '0-100', 'They hold a line and flash messages to each other.'],
  nautilus: ['Alone', 'Feeds at night', '100-700', 'It comes up the reef wall after dark, and sinks before dawn.'],
  kuda: ['Pairs', 'Picks by day', '0-40', 'The father carries the babies.'],
  pygmy: ['Pairs on one fan', 'Picks by day', '16-40', 'Smaller than a fingernail. It spends its whole adult life on one sea fan.'],
  shrimp: ['Pairs', 'Cleans day or night', '1-40', 'It waves its white feelers to advertise.'],
  boxer: ['Pairs', 'Feeds at night', '1-200', 'A pair can recognise each other.'],
  lobster: ['Shares a den', 'Feeds at night', '1-90', 'It rasps its feelers to warn others off.'],
  moon: ['Drifting swarms', 'Catches plankton', '0-100', 'It is mostly water, and its sting is very mild.'],
  slug: ['Alone or in pairs', 'Grazes by day', '5-30', 'Its colours warn that it tastes bad.'],
  urchin: ['Clusters', 'Grazes at night', '0-70', 'It turns its spines toward your shadow.'],
  pencil: ['Alone', 'Grazes at night', '1-25', 'The thick spines wedge it into cracks.'],
  star: ['Alone', 'Grazes', '1-50', 'It can grow a lost arm back.'],
  cucumber: ['Alone', 'Feeds on sand', '1-30', 'It eats sand and leaves it cleaner.'],
  clam: ['Stays put', 'Feeds on sunlight', '1-15', 'Tiny algae in its lips feed it. Your shadow makes it close.'],
  sandpuffer: ['Alone', 'Builds in spring and summer', '10-30', 'About 10 cm long, it draws a circle 2 m wide.'],
  table: ['Colonies', 'Sunlight', '1-15', 'It grows flat to catch the light, and shades what lives below.'],
  staghorn: ['Thickets', 'Sunlight', '1-20', 'One of the fastest-growing corals. A thicket is a nursery for small fish.'],
  acropora: ['Colonies', 'Sunlight', '1-20', 'Every tiny cup on a branch is one animal.'],
  millepora: ['Colonies', 'Sunlight', '1-15', 'One of the corals that spawn together on a few nights each year.'],
  cauliflower: ['Colonies', 'Sunlight', '1-50', 'Small crabs live in it, and pinch starfish that try to eat it.'],
  finger: ['Colonies', 'Sunlight', '1-20', 'Short, thick branches, built for places where waves break.'],
  nest: ['Colonies', 'Sunlight', '1-40', 'Thin branches, packed close. Tiny crabs and fish hide between them.'],
  honeycomb: ['Colonies', 'Sunlight, and plankton at night', '1-40', 'At night each cell opens and puts out tentacles.'],
  maze: ['Colonies', 'Sunlight, and plankton at night', '1-30', 'The valleys are rows of joined mouths.'],
  crust: ['Colonies', 'Sunlight', '1-40', 'It spreads like paint over rock.'],
  leather: ['Colonies', 'Sunlight and plankton', '1-25', 'A soft coral, with no stone skeleton.'],
  whorl: ['Colonies', 'Sunlight', '7-80', 'Its close relatives live deeper than any other coral that needs sunlight.'],
  scroll: ['Colonies', 'Sunlight', '2-35', 'Thin ridges fan out across it, like pleats in a skirt.'],
  mushroom: ['One single animal', 'Sunlight, and plankton at night', '1-30', 'It is not stuck down. It can creep across the sand.'],
  bubble: [
    'Colonies',
    'Sunlight, and plankton at night',
    '3-35',
    'The bubbles are for daylight. Stinging tentacles replace them at night.'
  ],
  flowerpot: ['Colonies', 'Sunlight and plankton', '1-30', 'Look for 24 tentacles on each flower.'],
  hammer: ['Colonies', 'Sunlight and plankton', '3-40', 'Long hidden tentacles sting any neighbour that grows too near.'],
  xenia: ['Colonies', 'Sunlight', '1-25', 'One of the few corals that keeps opening and closing its hands.'],
  suncoral: ['Colonies', 'Catches plankton at night', '1-110', 'It needs no sunlight, so it hangs in the shade.'],
  fan: ['Colonies', 'Catches plankton', '5-50', 'It grows across the current, like a net.'],
  barrel: ['Alone', 'Filters water', '10-50', 'It can live for hundreds of years.'],
  anemone: ['Alone', 'Sunlight, and catches prey', '1-20', 'Its sting stops most fish, but not its clownfish.'],
  bubbletip: ['Alone or in groups', 'Sunlight, and catches prey', '1-40', 'It can split in two to make another.'],
  jelly: ['Drifting', 'Catches plankton', '0-7000', 'Many glow when they are touched.'],
  lantern: [
    'Vast shoals',
    'Feeds near the surface at night',
    '0-1000',
    'Millions rise each night and sink by day: the largest daily migration on Earth.'
  ],
  whale: [
    'Family groups',
    'Hunts squid in the dark',
    '0-2000',
    'It can hold its breath for more than an hour. The clicks are how it sees.'
  ],
  chain: ['A colony that acts as one', 'Fishes with stinging threads', '200-4000', 'Some are longer than a blue whale.'],
  dumbo: ['Alone', 'Swallows prey whole', '1000-7000', 'The deepest-living octopuses known.'],
  hatchet: ['Shoals', 'Rises to feed at night', '100-600', 'Lights on its belly match the glow from above, so it has no shadow.'],
  viper: ['Alone', 'Hunts at night, nearer the surface', '400-2500', 'Its fangs are too long to fit in its mouth.'],
  dragonfish: ['Alone', 'Hunts with a glowing chin lure', '200-1500', 'Its rows of lights help it hide and signal.'],
  loosejaw: ['Alone', 'Hunts by red light', '500-3900', 'It shines a red beam that most deep animals cannot see.'],
  barreleye: ['Alone', 'Picks food from jellies', '600-800', 'Its head is see-through. The green eyes inside turn to look up.'],
  fangtooth: ['Alone or in small groups', 'Hunts by touch', '500-2000', 'For its size, it has some of the biggest teeth in the sea.'],
  football: ['Alone', 'Lures prey with a light', '200-3000', 'Bacteria make the light on her lure. The male is tiny and has none.'],
  lancetfish: ['Alone', 'Hunts anything smaller', '0-1800', 'It eats so fast that its stomach is a museum of deep-sea animals.'],
  oarfish: ['Alone', 'Filters krill', '200-1000', 'The longest bony fish, and probably behind some sea-serpent stories.'],
  goblin: ['Alone', 'Hunts near the bottom', '270-1300', 'Its jaws shoot forward to grab prey.'],
  frilled: ['Alone', 'Hunts squid', '120-1300', 'About 300 needle teeth in 25 rows.'],
  coelacanth: [
    'Groups in caves by day',
    'Hunts at night',
    '150-700',
    'Thought extinct for 66 million years, until one was caught in 1938.'
  ],
  roughy: ['Big schools', 'Hunts squid and fish', '500-1500', 'It can live well past 100.'],
  grenadier: ['Alone', 'Scavenges the sea floor', '2000-4700', 'One of the commonest fish of the deep plains.'],
  cuskeel: ['Alone', 'Feeds near the bottom', '3100-8000', 'Among the deepest fish ever caught.']
};
// where the dive pauses. Keep going down to carry on, swim up to stay. safe = one true thing worth knowing there
// the two places that stop you: where a tank of air is no longer enough, and where divers end and only a submarine goes on
const GATES = [
  {
    d: 40,
    ask: '40 metres. How will you go on?',
    safe: 'Most divers turn back here. Deeper takes technical training and gas mixed with helium. Be that diver, down to 300 metres, or let a submarine take you.'
  },
  {
    d: 300,
    ask: '300 metres. Only the submarine goes on',
    safe: 'The deepest scuba dive ever verified is 332 metres. Past here a body needs a hull around it.'
  }
];
// what each depth is like: t name, go who is allowed (one line), who in full, live who lives there, m what happens, p how the pressure feels
const LEVELS = [
  {
    d: 0,
    t: 'The sunny shallows',
    go: 'Anyone who can swim can look in from above.',
    who: 'Snorkellers, and try-divers with an instructor',
    live: 'Clownfish, parrotfish, turtles and most of the hard corals',
    m: 'Light, colour and warmth are all here, so most of the reef is too. Red is the first colour the water takes away.',
    p: 'Ten metres of water press as hard as all the air above your head.',
    u: 'https://oceanexplorer.noaa.gov/facts/red-color.html'
  },
  {
    d: 12,
    t: 'Below 12 metres',
    go: 'Try-divers turn back here.',
    who: 'Certified divers. A Discover Scuba dive stops at 12 m',
    live: 'Groupers, snapper, reef sharks and sea fans',
    m: 'Red things now look brown or grey. You breathe your tank down more than twice as fast as at the surface.',
    p: 'A balloon from the surface has shrunk to less than half.',
    u: 'https://www.padi.com/blog/how-deep-can-open-water-vs-advanced-divers-go/'
  },
  {
    d: 18,
    t: 'Below 18 metres',
    go: 'New divers turn back here.',
    who: 'Divers with more training. A first certificate goes to 18 m',
    live: 'Barracuda, trevally and garden eels',
    m: 'Bigger fish cruise the edge of the reef. A little further down you may swim through a sudden layer of colder water.',
    p: 'A balloon from the surface has shrunk to about a third.',
    u: 'https://www.padi.com/blog/how-deep-can-open-water-vs-advanced-divers-go/'
  },
  {
    d: 30,
    t: 'Below 30 metres',
    go: 'Only divers trained for depth go on.',
    who: 'Deep-trained divers. Advanced divers stop at 30 m, and 40 m is the limit',
    live: 'Hammerheads, soft corals and big schools',
    m: 'Nitrogen in the air you breathe starts to cloud your mind. Your air runs out fast, so a visit here is short.',
    p: 'Four times the air at home, so each breath takes four times the gas.',
    u: 'https://www.padi.com/blog/how-deep-can-open-water-vs-advanced-divers-go/'
  },
  {
    d: 40,
    t: 'Past most divers',
    go: 'Technical divers with special gas, and submarines.',
    who: 'Technical divers with special gas mixes. For everyone else, a submarine',
    live: 'Tuna, hammerheads, sunfish and nautilus',
    m: 'The last of the sunlight feeds the last of the plants. Every few metres it gets bluer, and then darker.',
    p: 'Five times the air at home. A balloon would be a fifth of its size.',
    u: 'https://www.padi.com/blog/how-deep-can-open-water-vs-advanced-divers-go/'
  },
  {
    d: 100,
    t: 'Where training ends',
    go: 'Very few divers ever come here.',
    who: 'Expert technical divers. The advanced trimix course stops at 100 m',
    live: 'Tuna, nautilus, jellyfish and lancetfish',
    m: 'Plain air is dangerous this deep: at this pressure its oxygen can cause fits. Divers breathe mostly helium, and the way up is a long ladder of stops.',
    p: 'Eleven times the air at home.',
    u: 'https://www.tdisdi.com/wp-content/uploads/files/sandp/currentYear/TDI/part%202/pdf/individual/TDI%20Diver%20Standards_13_Advanced_Trimix_Diver.pdf'
  },
  {
    d: 200,
    t: 'The twilight zone',
    go: 'Almost nobody. The deepest scuba dive ever reached 332 metres.',
    who: 'Submarines, and a few record-setting divers',
    live: 'Lanternfish, hatchetfish, giant squid and sperm whales',
    m: 'Too little light for plants, just enough to see a shadow. Many animals glow along the belly to hide their own outline.',
    p: 'About 20 kilograms on every square centimetre.',
    u: 'https://noaa.gov/jetstream/ocean/layers-of-ocean'
  },
  {
    d: 1000,
    t: 'The midnight zone',
    go: 'Only deep research submarines and robots.',
    who: 'Research submarines and robots',
    live: 'Anglerfish, viperfish, fangtooths and dumbo octopus',
    m: 'No sunlight ever comes here. The only light is made by the animals themselves.',
    p: 'About 100 kilograms on every square centimetre.',
    u: 'https://noaa.gov/jetstream/ocean/layers-of-ocean'
  },
  {
    d: 4000,
    t: 'The abyss',
    go: 'A handful of research submarines in the world.',
    who: 'A few research submarines. Alvin is built for 6,500 m',
    live: 'Grenadiers, cusk-eels, dumbo octopus and sea cucumbers',
    m: 'Near freezing, and pitch black. Most food is marine snow: crumbs of dead things that fall from far above.',
    p: 'About 400 kilograms on every square centimetre.',
    u: 'https://noaa.gov/jetstream/ocean/layers-of-ocean'
  },
  {
    d: 6000,
    t: 'The trenches',
    go: 'Hardly any vessel on Earth can take you.',
    who: 'The very few submarines built for full ocean depth',
    live: 'Snailfish, cusk-eels and shrimp-like amphipods',
    m: 'The sea is only this deep in long, narrow trenches. Scientists call it the hadal zone, after Hades.',
    p: 'More than 600 kilograms on every square centimetre.',
    u: 'https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/'
  },
  {
    d: 10920,
    t: 'The deepest place known',
    go: 'By July 2022, 27 people had been here.',
    who: 'Nobody without a full-depth submarine. The first two came in 1960',
    live: 'Sea cucumbers, amphipods and giant single-celled xenophyophores',
    m: 'This is the Challenger Deep in the Mariana Trench, about 10,935 metres down. No deeper point in the sea has been found.',
    p: 'More than a tonne on every square centimetre.',
    u: 'https://oceanservice.noaa.gov/facts/oceandepth.html'
  }
];
// worth a word on the way down
const PASSED = [
  {
    d: 332,
    t: '332 metres: the deepest scuba dive',
    s: 'Ahmed Gabr, 2014',
    m: 'He sank here in about 12 minutes. Coming back up safely took him nearly 14 hours.',
    u: 'https://www.guinnessworldrecords.com/news/2014/9/ahmed-gabr-breaks-record-for-deepest-scuba-dive-at-more-than-1000-feet-60537.html'
  },
  {
    d: 534,
    t: '534 metres: the deepest divers have worked in the sea',
    s: 'Hydra 8, off Marseille, 1988',
    m: 'They lived in a pressurised chamber and breathed a mix of hydrogen, helium and a little oxygen. Returning to normal pressure took 18 days.',
    u: 'https://en.wikipedia.org/wiki/Hydreliox'
  },
  {
    d: 564,
    t: '564 metres: a penguin came this far',
    s: 'An emperor penguin, on one breath',
    m: 'It is the deepest dive measured for any bird, recorded off Antarctica in 2006.',
    u: 'https://guinnessworldrecords.com/world-records/deepest-dive-by-a-bird'
  },
  {
    d: 2992,
    t: '2,992 metres: the deepest a mammal has dived',
    s: "A Cuvier's beaked whale, on one breath",
    m: 'A tag on the whale recorded it off southern California. Some of these dives lasted more than two hours.',
    u: 'https://www.guinnessworldrecords.com/world-records/70515-deepest-dive-by-a-mammal'
  },
  {
    d: 8336,
    t: '8,336 metres: the deepest fish ever filmed',
    s: 'A small, pale snailfish',
    m: 'A camera caught it in a trench off Japan. Below about this depth, nobody has seen a fish on film.',
    u: 'https://www.smithsonianmag.com/smart-news/behold-the-deepest-fish-ever-filmed-180981937/'
  }
];
// things to act on. Each is what to do, then why
const WARN = {
  ears: ['Pop your ears', 'Pinch your nose and blow gently. If it hurts, go up a little. Never force it.'],
  narc: ['Feeling giggly? Go up a little', 'Down here nitrogen can make you feel drunk. It clears as you rise.'],
  fast: ['Slow down', 'You are going up too fast. Keep breathing. Real divers rise 9 metres a minute, or slower.'],
  stop: ['Safety stop. Wait here', 'Three minutes at 5 metres lets nitrogen leave your body. Sped up here.'],
  done: ['Done. You can go up', 'Slowly, all the way.'],
  skip: ['You missed your safety stop', 'Next time, wait at 5 metres for three minutes before you go up.'],
  strong: ['Strong current. Stay low', 'Do not fight it. Shelter behind the coral until it eases.'],
  down: ['Down-current. Swim sideways', 'Do not swim straight up against it. Follow the wall until it lets go.']
};
const TALES = {
  cold: {
    t: 'Thermocline: 28° above, 22° below',
    m: "Warm water floats on cold, and the change can happen within an arm's length. The shimmer is light bending where they mix. See how the water turned green and hazy? Cold has no colour of its own. It rises from the deep full of food for plankton, and plankton is green.",
    u: 'https://earthobservatory.nasa.gov/global-maps/MY1DMM_CHLORA/MYD28M'
  },
  deco: {
    t: 'A real diver would still be down there',
    m: 'After a dive like that you cannot come straight up. Technical divers stop again and again on the way, so the gas in their body can leave slowly. After the 332-metre record it took more than 13 hours.',
    u: 'https://www.guinnessworldrecords.com/news/2014/9/ahmed-gabr-breaks-record-for-deepest-scuba-dive-at-more-than-1000-feet-60537.html'
  },
  hunt: {
    t: 'They are hunting',
    m: 'Jacks charge the ball to split it. A lone fish is easy to catch, so the ball closes up again as fast as it can. Each fish only watches its neighbours, yet the whole shape moves like one animal.'
  },
  team: {
    t: 'A grouper and a moray, hunting together',
    m: 'The grouper shakes its head at a resting moray to ask for help. The eel goes into the holes and the grouper waits outside, so prey has nowhere to hide. In one study groupers caught about five times more this way.',
    u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1750927'
  },
  camo: {
    t: 'That rock just moved',
    m: 'An octopus matches colour, pattern and even bumps in less than a second. Startled, it turns white, squirts ink and jets away, then vanishes against the next rock.',
    u: 'https://www.nationalgeographic.com/animals/article/octopuses-squid-cuttlefish-cephalopod-camouflage-color-shape-changing'
  },
  mating: {
    t: "Two octopuses, mating at arm's length",
    m: 'The male reaches over with one special arm to pass her his sperm. Keeping his distance is wise: she may be bigger, and hungry. Some males flash stripes to warn off rivals.',
    u: 'https://www.mbari.org/octopus-mating-games/'
  },
  cuttle: {
    t: 'Dark stripes are rolling down its body',
    m: 'Cuttlefish do this while they creep up on prey. A 2025 study suggests the moving stripes hide its own movement, so the crab does not see it coming.',
    u: 'https://www.bristol.ac.uk/biology/news/2025/cuttlefish-mesmerise-their-prey-with-a-moving-skin-pattern-study-finds.html'
  },
  clean: {
    t: 'A cleaning station',
    m: "Big fish line up here and hold still while small wrasse eat the parasites off them, even inside the mouth. Nobody gets eaten. It is the reef's one truce."
  },
  circle: {
    t: 'A little fish drew this',
    m: 'A male pufferfish about 10 cm long ploughs this two-metre circle with his fins. It takes him 7 to 9 days. If a female likes it, she lays her eggs in the middle. This one is known from Japan.',
    u: 'https://www.nature.com/articles/srep02106'
  },
  spawn: {
    t: 'The coral is spawning',
    m: 'On a few nights a year, some days after a full moon, corals release bundles of eggs and sperm together. They drift up to the surface, meet, and become new corals.',
    u: 'https://sanctuaries.noaa.gov/news/may22/explore-spectacular/coral-spawning.html'
  },
  parrot: {
    t: 'Hear that crunch?',
    m: 'Parrotfish scrape algae off the rock with a beak, grind it up, and let it out again as sand. Around one island in the Maldives, more than 85% of the new sand came from parrotfish.',
    u: 'https://www.nhm.ac.uk/discover/parrotfish-and-sand.html'
  },
  breath: {
    t: 'The turtle is going up for air',
    m: 'Turtles breathe air, like you. A resting turtle can stay down for hours, but a busy one comes up every few minutes.',
    u: 'https://oceanservice.noaa.gov/facts/green-turtle.html'
  },
  pygmy: {
    t: 'Look very closely at this sea fan',
    m: "Pygmy seahorses are about 2 cm long, and copy the fan's own bumps. Nobody knew they existed until a scientist collected a sea fan and found two on it."
  },
  drift: {
    t: 'A current is carrying you',
    m: 'On a drift dive the water does the work. Relax, watch the reef slide by, and stay with your buddy. Fish turn to face the current, so they tell you which way it runs.',
    u: 'https://blog.padi.com/how-to-master-drift-diving'
  },
  surge: {
    t: 'Surge: waves overhead rock you',
    m: 'Each passing swell pushes the water forward, then pulls it back. It fades as you go deeper. Divers ride it: kick on the push, rest on the pull.'
  },
  boat: {
    t: 'Back at the surface',
    s: 'Keep going up to climb out.',
    m: 'The time you spend out of the water before the next dive is called a surface interval. It lets the extra nitrogen leave your body. Most divers spend it eating, and arguing about which fish that was.'
  },
  tides: {
    t: 'The sea decides',
    m: 'Tides, wind and waves push water around a reef. It can be still when you jump in and running hard an hour later, so divers check the current again and again. Fish face into it: look which way they point.'
  },
  reveal: {
    t: 'That rock was an octopus',
    m: 'It was in front of you all along. Millions of tiny colour sacs in its skin open and close to copy the rock, and small muscles raise bumps to match. When it feels safe it lets go and shows its own colours.',
    u: 'https://www.nationalgeographic.com/animals/article/octopuses-squid-cuttlefish-cephalopod-camouflage-color-shape-changing'
  },
  shark: {
    t: 'The shark is hunting',
    m: 'Watch the small fish: they feel it first and burst apart. Blacktip reef sharks have been seen herding a school round a coral head, four or five of them at once. Whether they mean to help each other is still an open question.',
    u: 'https://www.scientificamerican.com/blog/thoughtful-animal/sharks-with-friends/'
  },
  dance: {
    t: 'Two seahorses, dancing',
    m: 'Many seahorse pairs meet every morning. They change colour, circle each other and hold tails. It keeps the pair together, and he is the one who gets pregnant.',
    u: 'https://ocean.si.edu/ocean-life/fish/10-things-you-never-knew-about-seahorses'
  },
  guard: {
    t: 'This clownfish wants you to leave',
    m: 'It is the size of your hand and it is charging you. The biggest fish in the anemone is the female, and she leads the attack. Back off a little and she will go home.',
    u: 'https://www.npr.org/2024/02/09/1198909285/nemo-clownfish-counting'
  },
  towers: {
    t: 'Pinnacles',
    m: 'Towers of rock standing in deeper water. Current feeds them from every side, so soft corals and sea fans crowd the walls. Divers go down to the base first and spiral up.'
  },
  steps: {
    t: 'The reef goes down in steps',
    m: 'Terraces like these are often old shorelines. During the ice ages the sea stood lower for thousands of years, and the waves cut a shelf. Then it rose again.'
  },
  still: {
    t: 'The water goes still',
    m: 'Between tides there is a short pause called slack water. Many dives on current-swept reefs are timed for it.'
  },
  canyon: {
    t: 'A canyon, going down',
    m: 'Sand and water pouring off the reef wear channels through it. They are a gentle way down to the drop-off, and a favourite place for sharks and big groupers.'
  },
  hole: {
    t: 'A blue hole',
    m: 'Blue holes began as caves on dry land when the sea was lower. The roof fell in and the sea came back. Oxygen and light run out quickly toward the bottom of a deep one.'
  },
  night: {
    t: 'Same reef, different neighbours',
    m: 'Day fish are asleep in the coral. Eels, sharks and lionfish are out hunting. Wave your hand, or swim, and tiny plankton flash blue.',
    u: 'https://roundglasssustain.com/wild-vault/night-coral-reef'
  },
  rain: { t: 'Look up', m: 'Rain sounds different from below: each drop traps a small bubble that rings as it hits.' },
  murk: {
    t: 'Low visibility',
    m: 'Rivers, storms and plankton can cloud the water. Divers stay close to their buddy, and look at small things instead of far ones.'
  },
  glow: {
    t: 'The coral is glowing',
    m: 'Many corals soak up blue light and give it back as green or red. Divers carry a blue torch to see it.'
  }
};
const QUESTIONS = [
  {
    at: 3,
    q: 'Why do my ears feel squeezed?',
    a: "Water is pressing on the air space behind your eardrums. Divers add air by pinching the nose and blowing gently, about every half metre, starting before it hurts. If it won't clear, stop, go up a little and try again. Never force it."
  },
  {
    at: 5.5,
    q: 'How can I breathe down here?',
    a: 'A regulator feeds you air at the same pressure as the water around you, so breathing feels close to normal. Slow breaths work best. The first rule of scuba is to never hold your breath.'
  },
  {
    at: 8,
    q: 'Where did the red go?',
    a: 'Water soaks up red light first, then orange and yellow. Blue travels furthest. Switch on the torch, close to the coral, and it comes back.'
  },
  {
    at: 11,
    q: 'What is that crackling sound?',
    a: 'Snapping shrimp. They shut a claw so fast that it makes a bubble, and the bubble collapses with a snap. Thousands together sound like frying. The sound here is an imitation of it.'
  },
  {
    at: 14,
    q: 'Why do I rise when I breathe in?',
    a: 'Full lungs make you float a little more, and empty lungs make you sink. Divers use this to hover. Watch the view lift and settle with each breath.'
  },
  {
    at: 17,
    q: 'Can beginners come this deep?',
    a: 'Try-dives stay much shallower, usually 12 m at most. A first full certification commonly goes to 18 m. Below that takes more training.'
  },
  {
    at: 21,
    q: 'Will a shark bother me?',
    a: "It is very unlikely. Most sharks on a reef keep their distance. Stay calm, stay with your buddy, and don't chase, corner or feed them."
  },
  {
    at: 26,
    q: 'Why not just stay down?',
    a: 'You use air faster as pressure rises: at 30 m each breath takes about four times as much from the tank as at the surface. Your body also absorbs more nitrogen, so time here is short and the way up is slow.'
  }
];
const SOURCES = [
  ['Colour and light: NOAA Ocean Exploration', 'https://oceanexplorer.noaa.gov/facts/red-color.html'],
  [
    'Colour and light: Australian Museum',
    'https://australian.museum/learn/species-identification/ask-an-expert/why-is-it-dark-in-the-deepsea/'
  ],
  ['Seeing colour under water: P. Emmerson, University of Stirling', 'https://dspace.stir.ac.uk/handle/1893/3532'],
  ['Depth limits: PADI', 'https://www.padi.com/blog/how-deep-can-open-water-vs-advanced-divers-go/'],
  ['Technical diving, and the 40 m line: PADI', 'https://www.padi.com/ae/en/blog/whats-difference-technical-diving-recreational-diving'],
  ['The deepest scuba dive: Guinness World Records', 'https://www.guinnessworldrecords.com/world-records/deepest-scuba-dive-in-sea-water'],
  ['Pressure and depth: NOAA Ocean Service', 'https://oceanservice.noaa.gov/facts/pressure.html'],
  ['Why cold water is often green: NASA Earth Observatory', 'https://earthobservatory.nasa.gov/global-maps/MY1DMM_CHLORA/MYD28M'],
  ['The sound of a scuba diver: Archives of Acoustics', 'https://journals.pan.pl/Content/116325/PDF/aoa.2020.133155.pdf?handler=pdf'],
  ['Diving without bubbles: Divers Alert Network', 'https://dan.org/alert-diver/article/without-bubbles/'],
  ['Inside the submarine Alvin: Woods Hole', 'https://divediscover.whoi.edu/hot-topics/alvin/'],
  ['Thermoclines: PADI', 'https://blog.padi.com/what-is-a-thermocline/'],
  ['Reefs at night: RoundGlass Sustain', 'https://roundglasssustain.com/wild-vault/night-coral-reef'],
  ['Ears: Divers Alert Network', 'https://dan.org/health-medicine/health-resources/diseases-conditions/middle-ear-equalization/'],
  ['Snapping shrimp: NOAA National Marine Sanctuaries', 'https://sanctuaries.noaa.gov/news/dec21/oh-snap.html'],
  ['Coral growth: NOAA Ocean Service', 'https://oceanservice.noaa.gov/education/tutorial_corals/coral04_reefs.html'],
  ['Green turtle: NOAA Ocean Service', 'https://oceanservice.noaa.gov/facts/green-turtle.html'],
  ['Grouper and moray hunting together: Bshary and others, 2006', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1750927'],
  ['Octopus mating: MBARI', 'https://www.mbari.org/octopus-mating-games/'],
  ['Pufferfish circles: Kawase and others, 2013', 'https://www.nature.com/articles/srep02106'],
  ['Coral spawning: NOAA National Marine Sanctuaries', 'https://sanctuaries.noaa.gov/news/may22/explore-spectacular/coral-spawning.html'],
  [
    'Hunting cuttlefish: University of Bristol, 2025',
    'https://www.bristol.ac.uk/biology/news/2025/cuttlefish-mesmerise-their-prey-with-a-moving-skin-pattern-study-finds.html'
  ],
  ['Parrotfish and sand: Natural History Museum', 'https://www.nhm.ac.uk/discover/parrotfish-and-sand.html'],
  ['Currents: Divers Alert Network', 'https://dan.org/alert-diver/article/current-dives/'],
  ['Hard corals: 3D scans of museum specimens, Smithsonian National Museum of Natural History, CC0', 'https://3d.si.edu/corals'],
  [
    'Models of soft corals and fish: PolyAqua by Henry Luo, MIT licence, with CC0 works by nachat and codepawl',
    'https://github.com/henry-luo/polyaqua'
  ],
  ['Seahorse greetings: Smithsonian Ocean', 'https://ocean.si.edu/ocean-life/fish/10-things-you-never-knew-about-seahorses'],
  ['Clownfish and intruders: NPR, 2024', 'https://www.npr.org/2024/02/09/1198909285/nemo-clownfish-counting'],
  ['Blacktip reef sharks in groups: Scientific American', 'https://www.scientificamerican.com/blog/thoughtful-animal/sharks-with-friends/'],
  ['Ocean zones: NOAA', 'https://noaa.gov/jetstream/ocean/layers-of-ocean'],
  ['The deepest point: NOAA Ocean Service', 'https://oceanservice.noaa.gov/facts/oceandepth.html'],
  ['Life at the bottom of the trench: Scripps', 'https://scripps.ucsd.edu/news/scientists-id-giant-amoebas-extreme-deep'],
  [
    'People who have been to the Challenger Deep: Wikipedia',
    'https://en.wikipedia.org/wiki/List_of_people_who_descended_to_Challenger_Deep'
  ],
  ['Alvin, a research submarine: Woods Hole', 'https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/'],
  ['Ascent rate: Scuba Diving magazine', 'https://www.scubadiving.com/how-make-safe-scuba-diving-ascents'],
  ['Safety stops: Dive Training', 'https://dtmag.com/thelibrary/a-safe-habit-safety-stops-as-standard-procedure/'],
  ['Down-currents: Scuba Diving magazine', 'https://www.scubadiving.com/how-can-i-detect-and-stay-safe-down-currents'],
  ['Rock photographs: Poly Haven, CC0', 'https://polyhaven.com']
];
