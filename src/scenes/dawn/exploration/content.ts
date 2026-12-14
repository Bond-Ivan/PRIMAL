export type NoteId =
  | "s01-neck"
  | "s01-anatomy"
  | "s01-support"
  | "s01-habitat"
  | "forest-dryosaurus-speed"
  | "forest-dryosaurus-diet"
  | "forest-ornitholestes"
  | "forest-glyptops"
  | "forest-jurassic-flora"
  | "s03-cranial-crest"
  | "s03-wing-anatomy"
  | "s03-flight"
  | "s03-diet"
  | "s03-wingspan"
  | "s04-horns"
  | "s04-frill"
  | "s04-beak"
  | "s04-triceratops-scale"
  | "s04-eyes"
  | "s04-skull-jaws"
  | "s04-teeth"
  | "s04-armor"
  | "s04-crocodilian-scale"
  | "s04-water-air"
  | "s04-ecosystem"
  | "s04-ancient-fish"
  | "s04-sunlight"
  | "s04-riverbed"
  | "s05-jaws"
  | "s05-teeth"
  | "s05-flippers"
  | "s05-tail"
  | "s05-breathing"
  | "s05-scale"
  | "s05-ocean"
  | "s06-skull"
  | "s06-teeth"
  | "s06-vision"
  | "s06-forelimbs"
  | "s06-hindlimbs"
  | "s06-tail"
  | "s06-skin"
  | "s06-world";

export type FieldNoteContent = {
  id: NoteId;
  chapter: 1 | 2 | 3 | 4 | 5 | 6;
  category: string;
  title: string;
  text: string;
  summary?: string;
  label: string;
  sources: { label: string; url: string }[];
  anchor: { image: "hero" | "valley"; x: number; y: number };
  mobileAnchor?: { image: "hero" | "valley"; x: number; y: number };
  tabletAnchor?: { image: "hero" | "valley"; x: number; y: number };
};

export const fieldNotes: readonly FieldNoteContent[] = [
  {
    id: "s01-neck",
    chapter: 1,
    category: "Neck",
    title: "A neck built for reach",
    text: "A long neck let sauropods reach a large feeding area without moving their entire body. Different species could exploit vegetation at different heights.",
    label: "Long neck",
    sources: [
      {
        label: "Natural History Museum",
        url: "https://www.nhm.ac.uk/discover/why-were-dinosaurs-so-big.html",
      },
      {
        label: "Biological Reviews",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3045712/",
      },
    ],
    anchor: { image: "hero", x: 0.715, y: 0.36 },
  },
  {
    id: "s01-anatomy",
    chapter: 1,
    category: "Anatomy",
    title: "Built to be enormous",
    text: "Many sauropods had air-filled spaces within their vertebrae. These spaces reduced skeletal mass and helped make very long necks possible.",
    label: "Giant anatomy",
    sources: [
      {
        label: "Biological Reviews",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3045712/",
      },
      {
        label: "PubMed",
        url: "https://pubmed.ncbi.nlm.nih.gov/23638372/",
      },
    ],
    anchor: { image: "hero", x: 0.51, y: 0.55 },
  },
  {
    id: "s01-support",
    chapter: 1,
    category: "Support",
    title: "Four pillars of strength",
    text: "Strong limbs and broad, padded feet helped support enormous body mass and distribute the load over the ground.",
    label: "Weight and balance",
    sources: [
      {
        label: "Natural History Museum",
        url: "https://www.nhm.ac.uk/discover/why-were-dinosaurs-so-big.html",
      },
    ],
    anchor: { image: "hero", x: 0.67, y: 0.89 },
  },
  {
    id: "s01-habitat",
    chapter: 1,
    category: "Habitat",
    title: "A world before flowers",
    text: "Ferns, cycads, conifers and horsetails were common in Late Jurassic landscapes. Rivers and floodplains formed important habitats for many animals.",
    label: "Jurassic habitat",
    sources: [
      {
        label: "National Park Service",
        url: "https://www.nps.gov/subjects/fossils/the-morrison-formation.htm",
      },
    ],
    anchor: { image: "valley", x: 0.77, y: 0.73 },
    mobileAnchor: { image: "valley", x: 0.59, y: 0.72 },
    tabletAnchor: { image: "valley", x: 0.65, y: 0.72 },
  },
];

export const forestNotes: readonly FieldNoteContent[] = [
  {
    id: "forest-dryosaurus-speed",
    chapter: 2,
    category: "Locomotion",
    title: "Built for speed",
    label: "Hind limbs",
    text: "Dryosaurus was a small, plant-eating dinosaur that moved on two legs. Its powerful hind limbs and long tail were suited to agile movement. Speed and agility may have helped it escape larger predators, although its exact running speed remains uncertain.",
    sources: [
      {
        label: "National Park Service",
        url: "https://www.nps.gov/dino/learn/nature/dryosaurus-elderae.htm",
      },
      {
        label: "Natural History Museum",
        url: "https://www.nhm.ac.uk/discover/dino-directory/dryosaurus.html",
      },
    ],
    anchor: { image: "hero", x: 0.56, y: 0.78 },
  },
  {
    id: "forest-dryosaurus-diet",
    chapter: 2,
    category: "Diet",
    title: "The forest diet",
    label: "Beak and teeth",
    text: "Dryosaurus had a beak for cropping vegetation and teeth farther back in its mouth for processing plant material. Ferns, horsetails and other plants were common in Jurassic landscapes, although the exact diet of individual Dryosaurus species is not fully known.",
    sources: [
      {
        label: "National Park Service",
        url: "https://www.nps.gov/dino/learn/nature/dryosaurus-elderae.htm",
      },
      {
        label: "Morrison Formation",
        url: "https://www.nps.gov/subjects/fossils/the-morrison-formation.htm",
      },
    ],
    anchor: { image: "hero", x: 0.83, y: 0.28 },
  },
  {
    id: "forest-ornitholestes",
    chapter: 2,
    category: "Predators",
    title: "Hidden predators",
    label: "Ornitholestes",
    text: "Ornitholestes was a relatively small carnivorous theropod of the Late Jurassic, estimated at around two metres in length. It illustrates how prehistoric ecosystems contained predators of many different sizes. Its precise hunting behaviour and external appearance remain uncertain.",
    sources: [
      {
        label: "Natural History Museum",
        url: "https://www.nhm.ac.uk/discover/dino-directory/ornitholestes.html",
      },
    ],
    anchor: { image: "hero", x: 0.5, y: 0.5 },
  },
  {
    id: "forest-glyptops",
    chapter: 2,
    category: "Freshwater life",
    title: "Ancient survivors",
    label: "Glyptops shell",
    text: "Glyptops was an ancient turtle known from the Late Jurassic Morrison Formation. Fossil shells provide evidence of turtles living alongside dinosaurs. Researchers interpret Glyptops as a semi-aquatic animal associated with streams and their margins.",
    sources: [
      {
        label: "National Park Service",
        url: "https://www.nps.gov/dino/learn/nature/dinosaur-contemporaries.htm",
      },
      {
        label: "New Mexico Geological Society",
        url: "https://nmgs.nmt.edu/meeting/abstracts/view.cfm?aid=1056",
      },
    ],
    anchor: { image: "hero", x: 0.5, y: 0.5 },
  },
  {
    id: "forest-jurassic-flora",
    chapter: 2,
    category: "Habitat",
    title: "Beneath the canopy",
    label: "Forest plants",
    text: "Late Jurassic landscapes supported a diverse range of plants, including ferns, cycads, horsetails, ginkgoes and conifers. These plants formed habitats and food resources for many animals. Rivers and floodplains supported a rich variety of life.",
    sources: [
      {
        label: "National Park Service",
        url: "https://www.nps.gov/subjects/fossils/the-morrison-formation.htm",
      },
    ],
    anchor: { image: "valley", x: 0.45, y: 0.65 },
  },
];

export const skyNotes: readonly FieldNoteContent[] = [
  {
    id: "s03-cranial-crest",
    chapter: 3,
    category: "Anatomy",
    title: "A crest above the sky",
    label: "Cranial crest",
    text: "This artistic pterosaur resembles Pteranodon, whose skull bore a long bony crest. Its exact role remains debated; appearance alone cannot identify this illustration as a particular species.",
    sources: [
      {
        label: "UC Museum of Paleontology · Pterosauria",
        url: "https://ucmp.berkeley.edu/diapsids/pterosauria.html",
      },
    ],
    anchor: { image: "hero", x: 0.55, y: 0.31 },
  },
  {
    id: "s03-wing-anatomy",
    chapter: 3,
    category: "Wing anatomy",
    title: "A wing held by one finger",
    label: "Wing membrane",
    text: "A greatly lengthened fourth finger supported the pterosaur wing membrane. Fibres strengthened the membrane. Unlike a bird wing, this flying surface was not made of flight feathers.",
    sources: [
      {
        label: "UC Museum of Paleontology · Pterosauria",
        url: "https://ucmp.berkeley.edu/diapsids/pterosauria.html",
      },
    ],
    anchor: { image: "hero", x: 0.76, y: 0.48 },
  },
  {
    id: "s03-flight",
    chapter: 3,
    category: "Flight",
    title: "Masters of the air",
    label: "Flight muscles",
    text: "Pterosaurs were capable of powered flight. The preserved skeleton reveals attachment sites for flight muscles; soaring was also possible. This animation is an artistic interpretation, not a measurement of real wingbeat motion.",
    sources: [
      {
        label: "UC Museum of Paleontology · Pterosauria",
        url: "https://ucmp.berkeley.edu/diapsids/pterosauria.html",
      },
    ],
    anchor: { image: "hero", x: 0.5, y: 0.52 },
  },
  {
    id: "s03-diet",
    chapter: 3,
    category: "Ecology",
    title: "Life above the sea",
    label: "Beak and diet",
    text: "The Pteranodon specimens described by the UC Museum of Paleontology had long toothless beaks and are interpreted as fish eaters. Feeding behaviour of the animal shown here cannot be recovered from the illustration alone.",
    sources: [
      {
        label: "UC Museum of Paleontology · Pterosauria",
        url: "https://ucmp.berkeley.edu/diapsids/pterosauria.html",
      },
    ],
    anchor: { image: "hero", x: 0.71, y: 0.44 },
  },
  {
    id: "s03-wingspan",
    chapter: 3,
    category: "Scale",
    title: "A wide reach",
    label: "Wingspan and scale",
    text: "Pteranodon had a broad wingspan relative to its compact body. The museum's composite Pteranodon ingens skeleton spans about 22 feet, approximately 6.7 metres. The pictured animal is an artistic reconstruction, so its own span is unknown.",
    sources: [
      {
        label: "UC Museum of Paleontology · Pterosauria",
        url: "https://ucmp.berkeley.edu/diapsids/pterosauria.html",
      },
    ],
    anchor: { image: "hero", x: 0.44, y: 0.58 },
  },
];

export const riverNotes: readonly FieldNoteContent[] = [
  {
    id: "s04-horns",
    chapter: 4,
    category: "Anatomy",
    title: "Three horns",
    label: "Brow horns",
    text: "Triceratops carried two long brow horns and a shorter nasal horn. Their exact roles may have included display and interactions with other animals; the image cannot show a particular behaviour.",
    sources: [
      {
        label: "Natural History Museum · Triceratops",
        url: "https://www.nhm.ac.uk/discover/dino-directory/triceratops.html",
      },
    ],
    anchor: { image: "hero", x: 0.44, y: 0.37 },
  },
  {
    id: "s04-frill",
    chapter: 4,
    category: "Skull",
    title: "An expanded frill",
    label: "Cranial frill",
    text: "The broad bony frill formed part of the Triceratops skull. Its appearance varied among ceratopsians; a single illustration cannot establish the function of every feature.",
    sources: [
      {
        label: "Natural History Museum · Triceratops",
        url: "https://www.nhm.ac.uk/discover/dino-directory/triceratops.html",
      },
    ],
    anchor: { image: "hero", x: 0.58, y: 0.26 },
  },
  {
    id: "s04-beak",
    chapter: 4,
    category: "Feeding",
    title: "A plant-cropping beak",
    label: "Beak and diet",
    text: "Triceratops was a plant-eating dinosaur with a beak at the front of the jaws and teeth farther back. The river-drinking pose is an artistic reconstruction, not direct evidence of an observed event.",
    sources: [
      {
        label: "Natural History Museum · Triceratops",
        url: "https://www.nhm.ac.uk/discover/dino-directory/triceratops.html",
      },
    ],
    anchor: { image: "hero", x: 0.4, y: 0.73 },
  },
  {
    id: "s04-triceratops-scale",
    chapter: 4,
    category: "Scale",
    title: "A substantial herbivore",
    label: "Triceratops scale",
    text: "Triceratops is commonly reconstructed at about nine metres long. The drinking animal is shown in perspective, so its image width is not a body-length measurement; the comparison uses a representative length estimate.",
    sources: [
      {
        label: "Natural History Museum · Triceratops",
        url: "https://www.nhm.ac.uk/discover/dino-directory/triceratops.html",
      },
    ],
    anchor: { image: "hero", x: 0.5, y: 0.54 },
  },
  {
    id: "s04-eyes",
    chapter: 4,
    category: "Senses",
    title: "Eyes above the water",
    label: "Eyes and senses",
    text: "Living crocodilians place their eyes high on the head, allowing a largely submerged animal to look above water. The animal pictured here is an artistic ancient crocodilian, not a securely identified species.",
    sources: [
      {
        label: "Encyclopaedia Britannica · Crocodile",
        url: "https://www.britannica.com/animal/crocodile-order",
      },
    ],
    anchor: { image: "hero", x: 0.33, y: 0.38 },
  },
  {
    id: "s04-skull-jaws",
    chapter: 4,
    category: "Anatomy",
    title: "A powerful skull",
    label: "Skull and jaws",
    text: "Crocodilian skull and jaw shapes differ across taxa. This close view illustrates an elongated tooth-bearing skull; it is not a measured reconstruction of a named fossil species.",
    sources: [
      {
        label: "Erickson et al. · PLOS ONE",
        url: "https://doi.org/10.1371/journal.pone.0031781",
      },
    ],
    anchor: { image: "hero", x: 0.58, y: 0.34 },
  },
  {
    id: "s04-teeth",
    chapter: 4,
    category: "Dentition",
    title: "Teeth for gripping",
    label: "Teeth",
    text: "Pointed crocodilian teeth can grip prey. Tooth form and bite performance vary by species; this open-jaws artwork is illustrative rather than a specimen-level anatomical record.",
    sources: [
      {
        label: "Erickson et al. · PLOS ONE",
        url: "https://doi.org/10.1371/journal.pone.0031781",
      },
    ],
    anchor: { image: "hero", x: 0.48, y: 0.43 },
  },
  {
    id: "s04-armor",
    chapter: 4,
    category: "Skin",
    title: "Armored skin",
    label: "Protective scales",
    text: "Many crocodilians have bony plates called osteoderms within the skin. Their arrangement varies; the textured scales shown here should not be read as a precise map of one fossil animal.",
    sources: [
      {
        label: "Encyclopaedia Britannica · Crocodile",
        url: "https://www.britannica.com/animal/crocodile-order",
      },
    ],
    anchor: { image: "hero", x: 0.83, y: 0.42 },
  },
  {
    id: "s04-crocodilian-scale",
    chapter: 4,
    category: "Scale",
    title: "An ancient crocodilian comparison",
    label: "Crocodilian scale",
    text: "Some extinct crocodilian relatives, including Deinosuchus, reached much greater lengths than most living species. The diagram uses a cautious representative ten-metre reference, not a measurement of the illustrated head or an identification of its species.",
    sources: [
      {
        label: "Cossette and Brochu · Journal of Vertebrate Paleontology",
        url: "https://doi.org/10.1080/02724634.2020.1767638",
      },
    ],
    anchor: { image: "hero", x: 0.7, y: 0.47 },
  },
  {
    id: "s04-water-air",
    chapter: 4,
    category: "Water & Air",
    title: "Where water meets air",
    label: "Water & air",
    text: "The river surface is a changing boundary. Light bends as it passes between air and water, so submerged objects can appear displaced when viewed from above. Ripples continually reshape that view. Oxygen also enters water at this boundary, helping sustain animals below; the rate depends on mixing, temperature and other conditions.",
    sources: [
      {
        label: "Encyclopaedia Britannica · Refraction",
        url: "https://www.britannica.com/science/refraction",
      },
      {
        label: "USGS · Dissolved oxygen and water",
        url: "https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water",
      },
    ],
    anchor: { image: "valley", x: 0.51, y: 0.55 },
  },
  {
    id: "s04-ecosystem",
    chapter: 4,
    category: "Freshwater",
    title: "A freshwater food web",
    label: "Freshwater ecosystems",
    text: "A river connects its banks, open water and riverbed. Sunlit plants and algae help support food webs that include invertebrates, fish and larger predators. Flow moves oxygen, nutrients and sediment through these habitats. The pictured fish and stones illustrate a freshwater community; the artwork cannot establish exact species or prove that they lived alongside the animals in the earlier scenes.",
    sources: [
      {
        label: "USGS · River Ecology",
        url: "https://www.usgs.gov/centers/upper-midwest-environmental-sciences-center/science/river-ecology",
      },
    ],
    anchor: { image: "valley", x: 0.56, y: 0.72 },
  },
  {
    id: "s04-ancient-fish",
    chapter: 4,
    category: "Ancient Freshwater Fish",
    title: "Fish in ancient rivers",
    label: "Ancient freshwater fish",
    text: "Ray-finned fish have a deep fossil history, and different lineages inhabited ancient fresh waters at different times. Fins help a fish steer and hold position in a current; gills take up oxygen dissolved in the water. The painted animals evoke that diversity, but their species cannot be identified from this artistic scene.",
    sources: [
      {
        label: "UC Museum of Paleontology · Fossil Record of Actinopterygii",
        url: "https://ucmp.berkeley.edu/vertebrates/actinopterygii/actinofr.html",
      },
    ],
    anchor: { image: "valley", x: 0.6, y: 0.5 },
  },
  {
    id: "s04-sunlight",
    chapter: 4,
    category: "Sunlight Underwater",
    title: "Moving light below the surface",
    label: "Sunlight underwater",
    text: "Water absorbs and scatters sunlight, so less light reaches greater depths. A rippled surface also refracts the incoming rays: bright, moving bands called caustics form where that light concentrates on stones and the riverbed. Their motion reflects waves above, not movement of the rocks themselves.",
    sources: [
      {
        label: "NOAA Ocean Service · Light and water",
        url: "https://oceanservice.noaa.gov/facts/light_travel.html",
      },
      {
        label: "Encyclopaedia Britannica · Refraction",
        url: "https://www.britannica.com/science/refraction",
      },
    ],
    anchor: { image: "valley", x: 0.44, y: 0.29 },
  },
  {
    id: "s04-riverbed",
    chapter: 4,
    category: "Life on the Riverbed",
    title: "Life among the stones",
    label: "Life on the riverbed",
    text: "Stones and sediment create small spaces where aquatic invertebrates can shelter from the current. Algae and microbes can grow on lit surfaces, while fish search the bed for food. Flow continually rearranges fine sediment, making the riverbed a living habitat rather than a static floor. This scene is an ecological illustration, not a fossil census of one river.",
    sources: [
      {
        label: "US EPA · Physical Habitat",
        url: "https://www.epa.gov/caddis/physical-habitat",
      },
    ],
    anchor: { image: "valley", x: 0.53, y: 0.78 },
  },
];

export const oceanNotes: readonly FieldNoteContent[] = [
  {
    id: "s05-jaws",
    chapter: 5,
    category: "Skull & Jaws",
    title: "Jaws of a marine predator",
    label: "Skull and jaws",
    summary:
      "A broad skull and tooth-bearing jaws helped large mosasaurs seize prey at sea.",
    text: "Mosasaurs were marine reptiles, not dinosaurs. Their skulls carried long, tooth-bearing jaws, but jaw shape differed among species. The large Mosasaurus hoffmanni known from the late Cretaceous of the Netherlands and Belgium is one example, not an identification of the animal in this scene. Teeth and jaws tell us how a predator could grasp food; they do not reveal a measured bite force or a single hunting technique. Researchers compare skull anatomy with tooth wear and the rare fossils of swallowed prey to reconstruct feeding. Those lines of evidence can point in different directions, so the pictured open mouth remains an artistic pose rather than a fossil record of one attack.",
    sources: [
      {
        label: "Street & Caldwell · Geological Magazine (2017)",
        url: "https://doi.org/10.1017/S0016756816000236",
      },
      {
        label: "Bestwick et al. · Scientific Reports (2023)",
        url: "https://www.nature.com/articles/s41598-023-42369-7",
      },
    ],
    anchor: { image: "hero", x: 570 / 2172, y: 276 / 724 },
  },
  {
    id: "s05-teeth",
    chapter: 5,
    category: "Teeth & Diet",
    title: "Clues held in the teeth",
    label: "Teeth and diet",
    summary:
      "Tooth shape and microscopic wear reveal different feeding possibilities.",
    text: "Mosasaurs did not all eat the same prey. In a late Cretaceous assemblage from the Netherlands and Belgium, researchers examined three-dimensional wear on teeth from five mosasaur species. The wear patterns differed between groups, supporting the idea that these animals occupied different feeding niches. Pointed teeth could hold struggling prey; other tooth forms were suited to harder food. Fossil stomach contents can provide more direct evidence of a meal, but none were available for the five species in that particular study. The pictured fish are part of the artwork, not identified fossil prey. Diet therefore remains a reconstruction built from several kinds of evidence, not a menu that applies to every mosasaur.",
    sources: [
      {
        label: "Bestwick et al. · Scientific Reports (2023)",
        url: "https://www.nature.com/articles/s41598-023-42369-7",
      },
    ],
    anchor: { image: "hero", x: 240 / 2172, y: 350 / 724 },
  },
  {
    id: "s05-flippers",
    chapter: 5,
    category: "Flippers",
    title: "Limbs remade for water",
    label: "Powerful flippers",
    summary: "The limbs retained their bones inside broad swimming paddles.",
    text: "Mosasaurs descended from land-dwelling squamates, yet their limbs became paddles suited to life in water. An exceptionally preserved mosasaur from Jordan retains the soft outline of a foreflipper around its finger bones. Another fossil, Platecarpus, preserves evidence of a streamlined body and modified swimming appendages. These remains show the shape of particular animals far more clearly than isolated bones alone. The flippers likely helped with control and stability while the tail supplied much of the forward thrust, but the exact contribution of each limb during a real swim cannot be read directly from a fossil. The four gently moving flippers here are an artistic animation, not a measured biomechanical cycle.",
    sources: [
      {
        label: "Lindgren et al. · Nature Communications (2013)",
        url: "https://www.nature.com/articles/ncomms3423",
      },
      {
        label: "Lindgren et al. · PLOS ONE (2010)",
        url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0011998",
      },
    ],
    anchor: { image: "hero", x: 1130 / 2172, y: 570 / 724 },
  },
  {
    id: "s05-tail",
    chapter: 5,
    category: "Swimming",
    title: "The tail that drove the swim",
    label: "Tail and swimming",
    summary: "Rare soft-tissue fossils reveal a tail fin in some mosasaurs.",
    text: "A tail fin is not merely an artist's invention. A fossil mosasaur from Jordan preserves the outline of a two-lobed fin together with the tail bones and flipper soft tissues. A well-preserved Platecarpus skeleton also helped researchers rethink the older picture of an eel-like swimmer, suggesting a more streamlined body and a tail-centred stroke. These fossils belong to particular mosasaur relatives, so their exact fin outline should not be copied onto every species without qualification. The large animal here uses a plausible artistic tail fin. Its slow 4.8-second screen cycle conveys calm movement; that timing and amplitude are animation choices, not measured speeds or motions of a living mosasaur.",
    sources: [
      {
        label: "Lindgren et al. · Nature Communications (2013)",
        url: "https://www.nature.com/articles/ncomms3423",
      },
      {
        label: "Lindgren et al. · PLOS ONE (2010)",
        url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0011998",
      },
    ],
    anchor: { image: "hero", x: 2030 / 2172, y: 130 / 724 },
  },
  {
    id: "s05-breathing",
    chapter: 5,
    category: "Breathing",
    title: "Air beneath the waves",
    label: "Breathing anatomy",
    summary: "A marine reptile still needed atmospheric air.",
    text: "Mosasaurs were reptiles adapted to the sea, not fish with gills. They breathed air and had to reach the surface, even though their bodies were shaped for swimming below it. Rare soft tissues help make this clear: a Platecarpus fossil preserves parts of the respiratory tube, including calcified tracheal rings. Such evidence tells us more about anatomy than a painted breath at the surface could. It does not provide a stopwatch for the length of a dive, a preferred depth or a precise pattern of surfacing. The chest marker points to the animal's body as a place to discuss breathing; it is not a claim that lungs or a blowhole can be seen through the artwork.",
    sources: [
      {
        label: "Lindgren et al. · PLOS ONE (2010)",
        url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0011998",
      },
    ],
    anchor: { image: "hero", x: 875 / 2172, y: 210 / 724 },
  },
  {
    id: "s05-scale",
    chapter: 5,
    category: "Scale",
    title: "Measure the leviathan",
    label: "Mosasaur scale",
    summary:
      "A shared ruler compares a representative 12-metre large mosasaur with a human.",
    text: "Large mosasaurs were not all the same length. A study of fossils from the last part of the Cretaceous describes Mosasaurus hoffmanni and Prognathodon saturator as exceeding roughly ten metres, while another local species was about three metres long. The comparison here uses a representative 12-metre guide for a large mosasaur and a 1.75-metre reference human. It is not the measured length of the pictured animal or a precise reconstruction of Mosasaurus hoffmanni. The Natural History Museum, London, notes that estimates for M. hoffmannii vary: some reconstructions suggest about 11–12 metres, while others allow 17–18 metres. Fossils are often incomplete, and body-length estimates depend on which bones survive and which group is being modelled. A single dramatic artwork cannot settle that uncertainty.",
    sources: [
      {
        label: "Natural History Museum, London · What is a mosasaur?",
        url: "https://www.nhm.ac.uk/discover/what-is-a-mosasaur.html",
      },
      {
        label: "Bestwick et al. · Scientific Reports (2023)",
        url: "https://www.nature.com/articles/s41598-023-42369-7",
      },
      {
        label: "Royal Society Biology Letters (2025)",
        url: "https://doi.org/10.1098/rsbl.2025.0374",
      },
    ],
    anchor: { image: "hero", x: 0.48, y: 0.5 },
  },
  {
    id: "s05-ocean",
    chapter: 5,
    category: "Ancient Ocean",
    title: "A sea of many hunters",
    label: "Ancient ocean",
    summary:
      "The late Cretaceous sea supported predators with different ecological roles.",
    text: "The river behind this chapter was fresh water; this scene enters a marine ecosystem. Late Cretaceous seas contained many kinds of organisms, from small prey to large reptile predators. Fossils from the Netherlands and Belgium record five mosasaur species in one late Cretaceous region. Their teeth differed in shape and microscopic wear, evidence that they did not all feed in precisely the same way. That variety matters: a food web includes more than one giant hunter, and different animals can use different resources. The fish, rocks and light in this scene evoke an ancient sea, but they are an illustration, not a species-by-species reconstruction of one fossil site or a census of animals living at the same instant.",
    sources: [
      {
        label: "Bestwick et al. · Scientific Reports (2023)",
        url: "https://www.nature.com/articles/s41598-023-42369-7",
      },
      {
        label: "Lindgren et al. · Nature Communications (2013)",
        url: "https://www.nature.com/articles/ncomms3423",
      },
    ],
    anchor: { image: "valley", x: 0.7, y: 0.65 },
  },
];

export const kingNotes: readonly FieldNoteContent[] = [
  {
    id: "s06-skull",
    chapter: 6,
    category: "Skull & Bite",
    title: "A skull built for crushing",
    label: "Skull and bite",
    summary:
      "A deep skull and powerful jaw muscles made bone-damaging bites possible.",
    text: "The broad, heavily built skull of Tyrannosaurus rex provided room for large jaw muscles and strong tooth-bearing bones. Researchers estimate bite performance from fossil geometry, muscle reconstructions and comparisons with living animals; no bite force was measured in a living T. rex. Biomechanical models and damaged fossil bones support its unusual ability to puncture and break bone. The force of an individual bite would still have varied with the animal and the position of its teeth.",
    sources: [
      {
        label: "Gignac & Erickson · Scientific Reports (2017)",
        url: "https://pubmed.ncbi.nlm.nih.gov/28515439/",
      },
      {
        label: "American Museum of Natural History · T. rex",
        url: "https://www.amnh.org/exhibitions/permanent/saurischian-dinosaurs/tyrannosaurus-rex",
      },
    ],
    anchor: { image: "hero", x: 330 / 2106, y: 245 / 1014 },
  },
  {
    id: "s06-teeth",
    chapter: 6,
    category: "Teeth & Feeding",
    title: "Teeth that marked the bones",
    label: "Teeth and feeding",
    summary: "Thick, serrated teeth gripped flesh and could damage bone.",
    text: "T. rex carried robust, serrated teeth whose shape and arrangement helped it grip and tear food. Bite marks and bone fragments in fossil deposits show that its feeding could involve bone, not only soft tissue. Like other dinosaurs, it replaced teeth as they wore or broke. The permanently exposed teeth in this dramatic artwork are a visual choice: research on theropod facial tissues suggests that the teeth may have been covered when the mouth was shut.",
    sources: [
      {
        label: "Gignac & Erickson · Scientific Reports (2017)",
        url: "https://pubmed.ncbi.nlm.nih.gov/28515439/",
      },
      {
        label: "Cullen et al. · Science (2023)",
        url: "https://pubmed.ncbi.nlm.nih.gov/36996202/",
      },
    ],
    anchor: { image: "hero", x: 270 / 2106, y: 352 / 1014 },
  },
  {
    id: "s06-vision",
    chapter: 6,
    category: "Vision & Senses",
    title: "Eyes facing the hunt",
    label: "Vision and senses",
    summary:
      "Skull shape suggests overlapping visual fields, while living vision remains uncertain.",
    text: "The eye sockets of T. rex face partly forward. Reconstructing sight lines from fossil skulls suggests that its visual fields overlapped, a feature that could have helped judge distance. This geometric inference does not tell us exactly what a living animal saw or how it used sight while hunting. Its other senses also depended on soft tissues that fossils preserve only incompletely. The familiar claim that T. rex could see only moving prey has no sound basis.",
    sources: [
      {
        label: "Stevens · Journal of Vertebrate Paleontology (2006)",
        url: "https://doi.org/10.1671/0272-4634(2006)26[321:BVITD]2.0.CO;2",
      },
      {
        label: "American Museum of Natural History · T. rex",
        url: "https://www.amnh.org/exhibitions/permanent/saurischian-dinosaurs/tyrannosaurus-rex",
      },
    ],
    anchor: { image: "hero", x: 429 / 2106, y: 194 / 1014 },
  },
  {
    id: "s06-forelimbs",
    chapter: 6,
    category: "Forelimbs",
    title: "Small arms, open questions",
    label: "Forelimbs",
    summary:
      "The short forelimbs had two functional fingers, but their precise role is debated.",
    text: "T. rex had short forelimbs relative to its enormous body, with two functional fingers on each hand. Fossil bones reveal their proportions, joints and muscle attachment areas. Researchers have proposed uses ranging from grasping to helping the animal rise, but no single behaviour has been demonstrated. Their small size alone does not mean they were useless; it means their function must be inferred carefully from anatomy.",
    sources: [
      {
        label: "American Museum of Natural History · Ask a scientist",
        url: "https://www.amnh.org/explore/ology/paleontology/ask-a-scientist-about-t-rex",
      },
      {
        label: "Natural History Museum · Tyrannosaurus",
        url: "https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html",
      },
    ],
    anchor: { image: "hero", x: 920 / 2106, y: 495 / 1014 },
  },
  {
    id: "s06-hindlimbs",
    chapter: 6,
    category: "Powerful Hindlimbs",
    title: "A giant on two legs",
    label: "Powerful hindlimbs",
    summary:
      "Heavy hindlimbs carried a large body through the Late Cretaceous landscape.",
    text: "Tyrannosaurus moved on two hindlimbs. Its large thigh, shin and foot bones, together with their joint surfaces, show a body adapted to support considerable weight while walking. Muscles and tendons supplied the motion, but their exact performance cannot be observed directly in fossils. Estimates of top speed depend on models and assumptions, so this exhibit does not assign the animal a precise running speed.",
    sources: [
      {
        label: "Natural History Museum · Tyrannosaurus",
        url: "https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html",
      },
      {
        label: "Field Museum · SUE",
        url: "https://www.fieldmuseum.org/blog/how-well-do-you-know-sue",
      },
    ],
    anchor: { image: "hero", x: 1240 / 2106, y: 645 / 1014 },
  },
  {
    id: "s06-tail",
    chapter: 6,
    category: "Tail & Balance",
    title: "A living counterweight",
    label: "Tail and balance",
    summary:
      "The long, muscular tail balanced the front of the body and helped drive the legs.",
    text: "The tail extended behind the hips and helped balance the massive head and trunk. It was more than a passive weight: the caudofemoralis muscle ran from the tail to the thigh and contributed to pulling the hindlimb backward. Fossil bones and muscle attachment traces allow researchers to estimate its size and role, though the exact movement of a living T. rex remains a reconstruction.",
    sources: [
      {
        label: "Persons & Currie · Anatomical Record (2011)",
        url: "https://pubmed.ncbi.nlm.nih.gov/21157923/",
      },
    ],
    anchor: { image: "hero", x: 1560 / 2106, y: 300 / 1014 },
  },
  {
    id: "s06-skin",
    chapter: 6,
    category: "Skin & Scales",
    title: "Fragments of a lost skin",
    label: "Skin and scales",
    summary:
      "Scale impressions survive, but the full covering and colour are not known.",
    text: "Fossil impressions from parts of T. rex and related tyrannosauroids document patches of small scales. They do not preserve an entire skin map or establish that every individual, at every age, lacked feathers. Pigment and pattern are even less certain. The reddish skin and markings in PRIMAL are an artistic reconstruction, informed by anatomy but not a recovered colour photograph.",
    sources: [
      {
        label: "Bell et al. · Biology Letters (2017)",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5493735/",
      },
    ],
    anchor: { image: "hero", x: 900 / 2106, y: 190 / 1014 },
  },
  {
    id: "s06-world",
    chapter: 6,
    category: "Hunting & Ancient World",
    title: "A predator in a changing world",
    label: "Hunting and ancient world",
    summary:
      "A healed prey injury gives direct evidence that T. rex attacked living animals.",
    text: "T. rex lived in western North America near the end of the Cretaceous, roughly 68–66 million years ago. A tyrannosaur tooth embedded in a healed hadrosaur tail injury shows that at least one attack struck living prey. Scavenging was also possible; the fossil record need not force an either-or choice. Its habitats held varied plants and animals. PRIMAL's volcanic eruption is an atmospheric artistic reconstruction, not evidence that this individual stood beside a particular eruption.",
    sources: [
      {
        label: "Natural History Museum · Tyrannosaurus",
        url: "https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html",
      },
      {
        label: "DePalma et al. · PNAS (2013)",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3732924/",
      },
    ],
    anchor: { image: "valley", x: 0.7, y: 0.65 },
  },
];

export const noteIds = [
  ...fieldNotes,
  ...forestNotes,
  ...skyNotes,
  ...riverNotes,
  ...oceanNotes,
  ...kingNotes,
].map((note) => note.id);

export const educationalChapterIds: readonly number[] = [
  ...new Set(
    [
      ...fieldNotes,
      ...forestNotes,
      ...skyNotes,
      ...riverNotes,
      ...oceanNotes,
      ...kingNotes,
    ].map((note) => note.chapter),
  ),
];
