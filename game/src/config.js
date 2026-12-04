// Mirrorwords: tuning, colours and the bonus goals the player sees.
// Every number here is a gameplay decision, not a guess: the 120-second
// round, the 7-tile rack, the length bonuses and the streak multiplier
// are the whole scoring model, and they are printed on screen.
export const FIELD = { width: 1280, height: 720 };
export const ROUND_SECONDS = 120;
export const RACK_SIZE = 7;
export const MIN_WORD_LENGTH = 3;
export const LONG_WORD_LENGTH = 7;
export const LONG_WORD_BONUS = 150;
export const STREAK_DOUBLE_AT = 3;

// Letter frequencies for the tile bag (Scrabble-like distribution).
export const BAG = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1,
  L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2,
  W: 2, X: 1, Y: 2, Z: 1,
};

export const COLOURS = {
  page: '#14101f',
  panel: '#221c33',
  panelEdge: '#4a3f6b',
  ink: '#f4efff',
  dimInk: '#b9aed6',
  accent: '#ffd23f',
  accentInk: '#241a00',
  mirror: '#7fe3ff',
  mirrorDim: '#3d7f99',
  good: '#4ade80',
  bad: '#ff5d73',
  tile: '#f7f0d8',
  tileInk: '#2b2118',
  tileUsed: '#5b5470',
  rack: '#1b1530',
};

// The bonus-goal chips shown beside the mirror frame.
export const GOALS = [
  { label: '7-letter palindrome', detail: `+${LONG_WORD_BONUS} bonus` },
  { label: '3 locks in a row', detail: 'score x2' },
  { label: 'Longest word yet', detail: 'beat your best' },
];
