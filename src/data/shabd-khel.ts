/**
 * Word packs for Shabd Khel (शब्द खेळ), the word-scramble game.
 *
 * Both packs describe the same set of concepts, so a clue reads identically
 * whichever language the player picks. `bounds()` keeps levels fair: easy,
 * short words first, longer and trickier words as the levels climb.
 */

export type PackId = "marathi" | "english";

export type CategoryId =
  | "nature"
  | "family"
  | "feelings"
  | "food"
  | "animals"
  | "body"
  | "colors"
  | "places"
  | "learning"
  | "things";

export const CATEGORIES: Record<CategoryId, string> = {
  nature: "Nature",
  family: "Family",
  feelings: "Feelings",
  food: "Food",
  animals: "Animals",
  body: "Body",
  colors: "Colours",
  places: "Places",
  learning: "Learning",
  things: "Things",
};

export interface WordEntry {
  answer: string;
  category: CategoryId;
  clue: string;
}

interface Concept {
  mr: string;
  en: string;
  category: CategoryId;
  clue: string;
}

const CONCEPTS: readonly Concept[] = [
  // Nature
  { mr: "सूर्य", en: "SUN", category: "nature", clue: "The bright star that lights our days" },
  {
    mr: "चंद्र",
    en: "MOON",
    category: "nature",
    clue: "It glows in the night sky and changes shape",
  },
  { mr: "तारा", en: "STAR", category: "nature", clue: "A tiny light twinkling in the night sky" },
  { mr: "नदी", en: "RIVER", category: "nature", clue: "Flowing water that journeys to the sea" },
  {
    mr: "पर्वत",
    en: "MOUNTAIN",
    category: "nature",
    clue: "A very high land that touches the clouds",
  },
  { mr: "वृक्ष", en: "TREE", category: "nature", clue: "It gives shade, fruit and fresh air" },
  {
    mr: "फूल",
    en: "FLOWER",
    category: "nature",
    clue: "Colourful and fragrant, it blooms on plants",
  },
  { mr: "पाऊस", en: "RAIN", category: "nature", clue: "Water falling from the clouds" },
  { mr: "वारा", en: "WIND", category: "nature", clue: "Moving air you can feel but cannot see" },
  { mr: "समुद्र", en: "SEA", category: "nature", clue: "A vast body of salty water" },
  {
    mr: "ढग",
    en: "CLOUD",
    category: "nature",
    clue: "A white or grey shape floating in the sky",
  },
  { mr: "आकाश", en: "SKY", category: "nature", clue: "The huge space above our heads" },
  { mr: "पृथ्वी", en: "EARTH", category: "nature", clue: "The planet we live on" },

  // Family
  { mr: "आई", en: "MOTHER", category: "family", clue: "Your female parent" },
  { mr: "वडील", en: "FATHER", category: "family", clue: "Your male parent" },
  { mr: "भाऊ", en: "BROTHER", category: "family", clue: "Your male sibling" },
  { mr: "बहीण", en: "SISTER", category: "family", clue: "Your female sibling" },
  { mr: "मित्र", en: "FRIEND", category: "family", clue: "Someone you like and trust" },
  {
    mr: "कुटुंब",
    en: "FAMILY",
    category: "family",
    clue: "Parents, children and relatives together",
  },
  { mr: "आजी", en: "GRANDMA", category: "family", clue: "Your parent's mother" },
  { mr: "आजोबा", en: "GRANDPA", category: "family", clue: "Your parent's father" },
  { mr: "मुलगी", en: "GIRL", category: "family", clue: "A young female person" },
  { mr: "मुलगा", en: "BOY", category: "family", clue: "A young male person" },

  // Feelings
  { mr: "प्रेम", en: "LOVE", category: "feelings", clue: "A deep affection for someone" },
  { mr: "आनंद", en: "JOY", category: "feelings", clue: "The warm, happy feeling inside you" },
  {
    mr: "राग",
    en: "ANGER",
    category: "feelings",
    clue: "A hot feeling when something upsets you",
  },
  { mr: "भीती", en: "FEAR", category: "feelings", clue: "The feeling you get when you are scared" },
  { mr: "आशा", en: "HOPE", category: "feelings", clue: "Believing that good things will come" },
  {
    mr: "स्वप्न",
    en: "DREAM",
    category: "feelings",
    clue: "Pictures in your mind while you sleep",
  },
  {
    mr: "हसू",
    en: "LAUGHTER",
    category: "feelings",
    clue: "The sound you make at something funny",
  },
  { mr: "धैर्य", en: "COURAGE", category: "feelings", clue: "Strength to face a hard time" },
  { mr: "दुःख", en: "SORROW", category: "feelings", clue: "A heavy feeling after a loss" },
  { mr: "शांती", en: "PEACE", category: "feelings", clue: "A calm and quiet state of mind" },
  {
    mr: "आत्मविश्वास",
    en: "CONFIDENCE",
    category: "feelings",
    clue: "Trust in your own ability",
  },

  // Food
  { mr: "अन्न", en: "FOOD", category: "food", clue: "What we eat to stay alive" },
  { mr: "पाणी", en: "WATER", category: "food", clue: "A clear liquid we drink every day" },
  { mr: "दूध", en: "MILK", category: "food", clue: "A white drink that comes from a cow" },
  { mr: "भात", en: "RICE", category: "food", clue: "Small white grains cooked for a meal" },
  {
    mr: "पोळी",
    en: "BREAD",
    category: "food",
    clue: "A round, flat staple served hot with a meal",
  },
  { mr: "आंबा", en: "MANGO", category: "food", clue: "The sweet yellow king of fruits" },
  {
    mr: "केळी",
    en: "BANANA",
    category: "food",
    clue: "A long yellow fruit you peel before eating",
  },
  { mr: "साखर", en: "SUGAR", category: "food", clue: "Sweet white grains added to tea" },
  { mr: "चहा", en: "TEA", category: "food", clue: "A hot drink brewed with leaves and milk" },
  { mr: "तूप", en: "GHEE", category: "food", clue: "Clarified butter used in Indian cooking" },
  { mr: "भोपळा", en: "PUMPKIN", category: "food", clue: "A big orange squash" },

  // Animals
  {
    mr: "हत्ती",
    en: "ELEPHANT",
    category: "animals",
    clue: "The largest land animal, with a long trunk",
  },
  { mr: "वाघ", en: "TIGER", category: "animals", clue: "A big cat with black stripes" },
  { mr: "सिंह", en: "LION", category: "animals", clue: "The big cat called king of the jungle" },
  {
    mr: "मोर",
    en: "PEACOCK",
    category: "animals",
    clue: "A bird that dances with a fan of feathers",
  },
  { mr: "कावळा", en: "CROW", category: "animals", clue: "A black bird with a harsh call" },
  { mr: "मांजर", en: "CAT", category: "animals", clue: "A small pet that says meow" },
  { mr: "कुत्रा", en: "DOG", category: "animals", clue: "A loyal pet that barks" },
  { mr: "गाय", en: "COW", category: "animals", clue: "A farm animal that gives milk" },
  { mr: "घोडा", en: "HORSE", category: "animals", clue: "A fast animal that people ride" },
  { mr: "पक्षी", en: "BIRD", category: "animals", clue: "A feathered animal that can fly" },
  {
    mr: "फुलपाखरू",
    en: "BUTTERFLY",
    category: "animals",
    clue: "A colourful insect with large wings",
  },
  { mr: "मासा", en: "FISH", category: "animals", clue: "An animal that swims through water" },
  { mr: "चिमणी", en: "SPARROW", category: "animals", clue: "A tiny brown garden bird" },

  // Body
  { mr: "डोळे", en: "EYES", category: "body", clue: "You see with them" },
  { mr: "हात", en: "HAND", category: "body", clue: "You hold things with it" },
  { mr: "पाय", en: "FOOT", category: "body", clue: "You stand and walk on it" },
  { mr: "हृदय", en: "HEART", category: "body", clue: "It beats inside your chest" },
  { mr: "केस", en: "HAIR", category: "body", clue: "It grows on the top of your head" },
  { mr: "कान", en: "EAR", category: "body", clue: "You hear with it" },
  { mr: "नाक", en: "NOSE", category: "body", clue: "You smell with it" },
  { mr: "तोंड", en: "MOUTH", category: "body", clue: "You eat and speak with it" },
  { mr: "बोट", en: "FINGER", category: "body", clue: "You point with it" },

  // Colours
  { mr: "लाल", en: "RED", category: "colors", clue: "The colour of a ripe tomato" },
  { mr: "पिवळा", en: "YELLOW", category: "colors", clue: "The colour of turmeric and lemons" },
  { mr: "हिरवा", en: "GREEN", category: "colors", clue: "The colour of fresh leaves" },
  { mr: "निळा", en: "BLUE", category: "colors", clue: "The colour of a clear daytime sky" },
  { mr: "काळा", en: "BLACK", category: "colors", clue: "The darkest colour of all" },
  { mr: "पांढरा", en: "WHITE", category: "colors", clue: "The colour of fresh milk" },
  { mr: "गुलाबी", en: "PINK", category: "colors", clue: "A soft colour named after a flower" },
  {
    mr: "जांभळा",
    en: "PURPLE",
    category: "colors",
    clue: "The colour you get by mixing red and blue",
  },

  // Places
  { mr: "घर", en: "HOUSE", category: "places", clue: "The place where you live with your family" },
  { mr: "गाव", en: "VILLAGE", category: "places", clue: "A small settlement surrounded by fields" },
  { mr: "शहर", en: "CITY", category: "places", clue: "A big, busy place with many people" },
  { mr: "रस्ता", en: "ROAD", category: "places", clue: "A path built for vehicles to travel" },
  { mr: "बाग", en: "GARDEN", category: "places", clue: "A place full of plants and flowers" },
  { mr: "मंदिर", en: "TEMPLE", category: "places", clue: "A place of worship and prayer" },
  {
    mr: "विमानतळ",
    en: "AIRPORT",
    category: "places",
    clue: "Where planes take off and land",
  },
  { mr: "मैदान", en: "FIELD", category: "places", clue: "An open ground used for sport" },

  // Learning
  { mr: "शाळा", en: "SCHOOL", category: "learning", clue: "Where children go to learn" },
  { mr: "पुस्तक", en: "BOOK", category: "learning", clue: "Pages bound together that you read" },
  { mr: "शिक्षक", en: "TEACHER", category: "learning", clue: "A person who guides a class" },
  {
    mr: "विद्यार्थी",
    en: "STUDENT",
    category: "learning",
    clue: "A person who learns at school",
  },
  { mr: "संगणक", en: "COMPUTER", category: "learning", clue: "A machine for work and play" },
  { mr: "विद्यापीठ", en: "UNIVERSITY", category: "learning", clue: "A place of higher study" },
  {
    mr: "पुस्तकालय",
    en: "LIBRARY",
    category: "learning",
    clue: "A quiet place full of books to borrow",
  },
  { mr: "विज्ञान", en: "SCIENCE", category: "learning", clue: "The study of the natural world" },
  { mr: "गणित", en: "MATHS", category: "learning", clue: "The study of numbers and shapes" },

  // Things
  { mr: "सोने", en: "GOLD", category: "things", clue: "A precious yellow metal" },
  { mr: "चांदी", en: "SILVER", category: "things", clue: "A precious white metal" },
  { mr: "संगीत", en: "MUSIC", category: "things", clue: "Melody and rhythm together" },
  { mr: "चित्रपट", en: "MOVIE", category: "things", clue: "A story told on a big screen" },
  { mr: "स्वातंत्र्य", en: "FREEDOM", category: "things", clue: "Independence from being ruled" },
  { mr: "सूर्यकिरण", en: "SUNBEAM", category: "things", clue: "A ray of morning light" },
  { mr: "आकाशगंगा", en: "GALAXY", category: "things", clue: "A huge band of stars in space" },
];

export interface PackConfig {
  id: PackId;
  label: string;
  nativeLabel: string;
  description: string;
  /** Tailwind classes applied to a letter tile, so glyphs keep their correct font. */
  tileClassName: string;
  words: readonly WordEntry[];
  bounds: (level: number) => { min: number; max: number };
}

function packWords(key: "mr" | "en"): WordEntry[] {
  return CONCEPTS.map((concept) => ({
    answer: concept[key],
    category: concept.category,
    clue: concept.clue,
  }));
}

export const PACKS: Record<PackId, PackConfig> = {
  marathi: {
    id: "marathi",
    label: "Marathi",
    nativeLabel: "मराठी",
    description: "Unscramble Marathi words — clues stay in English.",
    tileClassName: "font-devanagari",
    words: packWords("mr"),
    bounds: (level) => ({ min: level >= 5 ? 3 : 2, max: level >= 2 ? 5 : 3 }),
  },
  english: {
    id: "english",
    label: "English",
    nativeLabel: "English",
    description: "Unscramble English words — everyone can play.",
    tileClassName: "font-title font-semibold tracking-[0.08em]",
    words: packWords("en"),
    bounds: (level) => ({
      min: Math.min(2 + Math.floor((level - 1) / 2), 6),
      max: Math.min(4 + level, 11),
    }),
  },
};

export const PACK_IDS: readonly PackId[] = ["marathi", "english"];

export const WORDS_PER_LEVEL = 8;
export const STARTING_LIVES = 3;
export const MAX_LIVES = 5;

export type Rng = () => number;

/** Seconds allowed for each word. Later levels get less thinking time. */
export function levelTimeLimit(level: number): number {
  return Math.max(25, 70 - (level - 1) * 6);
}

let graphemeSegmenter: Intl.Segmenter | null | undefined;

function getSegmenter(): Intl.Segmenter | null {
  if (graphemeSegmenter !== undefined) return graphemeSegmenter;
  try {
    graphemeSegmenter =
      typeof Intl !== "undefined" && "Segmenter" in Intl
        ? new Intl.Segmenter("mr", { granularity: "grapheme" })
        : null;
  } catch {
    graphemeSegmenter = null;
  }
  return graphemeSegmenter;
}

/**
 * Splits a word into visible letters. Devanagari needs grapheme clusters, not
 * code points: "सूर्य" is two tiles (सू + र्य), not four broken pieces.
 */
export function splitLetters(word: string): string[] {
  const segmenter = getSegmenter();
  if (!segmenter) return Array.from(word);
  return Array.from(segmenter.segment(word), (part) => part.segment);
}

export function letterCount(word: string): number {
  return splitLetters(word).length;
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const swap = out[i]!;
    out[i] = out[j]!;
    out[j] = swap;
  }
  return out;
}

/** Shuffles letters and avoids handing the answer back in the right order. */
export function scrambleLetters(letters: readonly string[], rng: Rng = Math.random): string[] {
  const original = letters.join("");
  const distinct = new Set(letters).size === letters.length;
  let attempt = shuffle(letters, rng);
  if (!distinct) return attempt;

  for (let i = 0; i < 8 && attempt.join("") === original; i += 1) {
    attempt = shuffle(letters, rng);
  }
  return attempt;
}

export interface ScoredRound {
  letters: number;
  timeLeft: number;
  streak: number;
  hintsUsed: number;
  level: number;
}

/** Points for one solved word: base + speed + streak, minus hint costs. */
export function roundScore(round: ScoredRound): number {
  const base = 60 + round.letters * 20;
  const timeBonus = Math.round(round.timeLeft * 3);
  const streakBonus = Math.min(round.streak, 6) * 25;
  const hintPenalty = round.hintsUsed * 30;
  const multiplier = 1 + (round.level - 1) * 0.15;
  return Math.max(25, Math.round((base + timeBonus + streakBonus - hintPenalty) * multiplier));
}

export function levelBonus(level: number, lives: number): number {
  return level * 100 + lives * 50;
}

/** Picks words for a level, skipping answers the player already met this run. */
export function pickLevelWords(
  pack: PackConfig,
  level: number,
  usedAnswers: readonly string[],
  rng: Rng = Math.random,
): WordEntry[] {
  const { min, max } = pack.bounds(level);
  const inRange = (entry: WordEntry) => {
    const size = letterCount(entry.answer);
    return size >= min && size <= max;
  };

  const fresh = pack.words.filter((entry) => inRange(entry) && !usedAnswers.includes(entry.answer));
  let pool: WordEntry[] = fresh;
  if (pool.length < WORDS_PER_LEVEL) {
    pool = pack.words.filter(inRange);
  }
  if (pool.length < WORDS_PER_LEVEL) {
    pool = [...pack.words];
  }

  return shuffle(pool, rng).slice(0, WORDS_PER_LEVEL);
}
