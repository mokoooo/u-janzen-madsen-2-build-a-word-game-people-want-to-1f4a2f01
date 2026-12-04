// Mirrorwords: the game state, the rules and the scoring.
// The state is plain data; rendering reads it, input mutates it through
// the functions below, and the screenshot scenes drive it the same way a
// player would (place letters, submit), so every shot is a real game.
import {
  BAG, LONG_WORD_BONUS, LONG_WORD_LENGTH, MIN_WORD_LENGTH,
  RACK_SIZE, ROUND_SECONDS, STREAK_DOUBLE_AT,
} from './config.js';
import { isMirrorWord, isPalindrome, letterValue } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const FEEDBACK = {
  IDLE: 'idle',
  LOCKED: 'locked',
  NOT_PALINDROME: 'not-palindrome',
  NOT_A_WORD: 'not-a-word',
  TOO_SHORT: 'too-short',
  TIME_UP: 'time-up',
};

/** A small deterministic random source, so seeded runs replay exactly. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh tile bag: one letter per entry, shuffled by the given random source. */
export function buildBag(random) {
  const letters = [];
  for (const [letter, count] of Object.entries(BAG)) {
    for (let i = 0; i < count; i += 1) letters.push(letter);
  }
  for (let i = letters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}

/** A fresh game: title screen, an untouched rack and a full timer. */
export function createGame(seed = 1) {
  const random = mulberry32(seed);
  const game = {
    seed,
    random,
    bag: buildBag(random),
    screen: SCREEN_TITLE,
    rack: [],
    word: [],
    score: 0,
    streak: 0,
    locks: 0,
    bestWord: '',
    bestScore: 0,
    found: [],
    secondsLeft: ROUND_SECONDS,
    feedback: FEEDBACK.IDLE,
    feedbackWord: '',
    pointsPopup: null,
    shake: false,
    flash: false,
    goalHit: '',
  };
  drawTiles(game, RACK_SIZE);
  return game;
}

/** Fill the rack back up to its size from the bag (reshuffling when empty). */
export function drawTiles(game, count) {
  for (let i = 0; i < count; i += 1) {
    if (game.bag.length === 0) game.bag = buildBag(game.random);
    game.rack.push(game.bag.pop());
  }
}

/** Start a round: clear the score, draw a fresh rack, run the clock. */
export function startRound(game) {
  game.screen = SCREEN_PLAY;
  game.score = 0;
  game.streak = 0;
  game.locks = 0;
  game.bestWord = '';
  game.bestScore = 0;
  game.found = [];
  game.secondsLeft = ROUND_SECONDS;
  game.word = [];
  game.feedback = FEEDBACK.IDLE;
  game.feedbackWord = '';
  game.pointsPopup = null;
  game.goalHit = '';
  game.bag = buildBag(game.random);
  game.rack = [];
  drawTiles(game, RACK_SIZE);
}

/** Put a rack tile into the word under construction, by rack position. */
export function placeTile(game, rackIndex) {
  if (game.screen !== SCREEN_PLAY) return false;
  if (rackIndex < 0 || rackIndex >= game.rack.length) return false;
  if (game.word.length >= 12) return false;
  const letter = game.rack[rackIndex];
  game.rack.splice(rackIndex, 1);
  game.word.push(letter);
  game.feedback = FEEDBACK.IDLE;
  game.feedbackWord = '';
  game.shake = false;
  return true;
}

/** Place the first rack tile holding this letter (keyboard play). */
export function placeLetter(game, letter) {
  const upper = letter.toUpperCase();
  const index = game.rack.indexOf(upper);
  if (index === -1) return false;
  return placeTile(game, index);
}

/** Take the last letter out of the word and put it back on the rack. */
export function removeLast(game) {
  if (game.screen !== SCREEN_PLAY || game.word.length === 0) return false;
  const letter = game.word.pop();
  game.rack.push(letter);
  game.feedback = FEEDBACK.IDLE;
  game.feedbackWord = '';
  game.shake = false;
  return true;
}

/** The word as the player has built it, as one string. */
export function currentWord(game) {
  return game.word.join('');
}

/** Its mirror image: the same letters in reverse order. */
export function mirroredWord(game) {
  return [...game.word].reverse().join('');
}

/** For each position, whether the letter matches its mirror partner. */
export function mirrorMatches(game) {
  const word = game.word;
  return word.map((letter, i) => letter === word[word.length - 1 - i]);
}

/** Points for a locked word before the streak multiplier. */
export function wordPoints(word) {
  const letters = [...word.toUpperCase()];
  const base = letters.reduce((sum, letter) => sum + letterValue(letter), 0);
  const lengthBonus = word.length >= 5 ? 2 : 1;
  return base * lengthBonus;
}

/**
 * Submit the word in the frame. A palindrome of length 3+ that is in the
 * mirror dictionary locks in: its tiles are consumed, fresh tiles are
 * drawn, the streak grows and the score rises. Anything else leaves the
 * word in the frame and explains why, in the feedback line.
 */
export function submitWord(game) {
  if (game.screen !== SCREEN_PLAY) return null;
  const word = currentWord(game);
  if (word.length < MIN_WORD_LENGTH) {
    game.feedback = FEEDBACK.TOO_SHORT;
    game.feedbackWord = word;
    game.shake = true;
    return { ok: false, reason: FEEDBACK.TOO_SHORT, word };
  }
  if (!isPalindrome(word)) {
    game.feedback = FEEDBACK.NOT_PALINDROME;
    game.feedbackWord = word;
    game.streak = 0;
    game.shake = true;
    return { ok: false, reason: FEEDBACK.NOT_PALINDROME, word };
  }
  if (!isMirrorWord(word)) {
    game.feedback = FEEDBACK.NOT_A_WORD;
    game.feedbackWord = word;
    game.streak = 0;
    game.shake = true;
    return { ok: false, reason: FEEDBACK.NOT_A_WORD, word };
  }
  const streak = game.streak + 1;
  const multiplier = streak >= STREAK_DOUBLE_AT ? 2 : 1;
  const longBonus = word.length >= LONG_WORD_LENGTH ? LONG_WORD_BONUS : 0;
  const points = wordPoints(word) * multiplier + longBonus;
  game.score += points;
  game.streak = streak;
  game.locks += 1;
  game.found.push({ word, points });
  if (points > game.bestScore) {
    game.bestWord = word;
    game.bestScore = points;
  }
  if (word.length >= LONG_WORD_LENGTH) game.goalHit = 'long-word';
  else if (streak >= STREAK_DOUBLE_AT) game.goalHit = 'streak';
  else game.goalHit = '';
  game.feedback = FEEDBACK.LOCKED;
  game.feedbackWord = word;
  game.pointsPopup = { word, points, at: Date.now() };
  game.flash = true;
  const used = game.word.length;
  game.word = [];
  drawTiles(game, used);
  return { ok: true, word, points, streak, multiplier, longBonus };
}

/** One second of the round clock; the round ends at zero. */
export function tick(game, seconds = 1) {
  if (game.screen !== SCREEN_PLAY) return;
  game.secondsLeft = Math.max(0, game.secondsLeft - seconds);
  if (game.secondsLeft === 0) {
    game.screen = SCREEN_OVER;
    game.feedback = FEEDBACK.TIME_UP;
    game.word = [];
  }
}

/** The clock as the player sees it, m:ss. */
export function clockText(game) {
  const total = Math.ceil(game.secondsLeft);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
