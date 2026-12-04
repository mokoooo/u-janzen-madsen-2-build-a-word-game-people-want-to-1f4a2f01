// Mirrorwords: the mirror dictionary and the letter values.
// Every word below is a genuine English palindrome of length 3 or more,
// written out by hand for this game. The game only scores a submitted
// word when it is a palindrome AND appears in this list.
export const PALINDROMES = [
  // 3 letters
  'ada', 'ana', 'ava', 'bob', 'dad', 'did', 'dud', 'eye', 'eve', 'ewe',
  'gag', 'gig', 'huh', 'mom', 'nan', 'nun', 'pap', 'pep', 'pip', 'pop',
  'pup', 'sis', 'tat', 'tit', 'tot', 'tut', 'wow', 'yay', 'aha', 'eke',
  'ala', 'sos', 'oho', 'ere',
  // 4 letters
  'abba', 'anna', 'boob', 'deed', 'esse', 'naan', 'noon', 'otto',
  'peep', 'sees', 'toot',
  // 5 letters
  'civic', 'kayak', 'level', 'madam', 'minim', 'radar', 'refer', 'rotor',
  'sagas', 'sexes', 'solos', 'stats', 'tenet',
  // 6 letters
  'denned', 'redder',
  // 7 letters
  'deified', 'racecar', 'repaper', 'reviver', 'rotator',
  // 9 letters
  'malayalam', 'redivider', 'releveler',
  // 11 letters
  'aibohphobia', 'detartrated',
  // 12 letters
  'tattarrattat',
];

export const PALINDROME_SET = new Set(PALINDROMES);

// Scrabble-like letter values, shown on every tile and on the how-to panel.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

/** The point value of one letter, 0 for anything outside A-Z. */
export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 0;
}

/** True when the word reads the same forwards and backwards. */
export function isPalindrome(word) {
  const lower = word.toLowerCase();
  for (let i = 0; i < lower.length / 2; i += 1) {
    if (lower[i] !== lower[lower.length - 1 - i]) return false;
  }
  return lower.length > 0;
}

/** True when the word is a palindrome in the mirror dictionary. */
export function isMirrorWord(word) {
  return isPalindrome(word) && PALINDROME_SET.has(word.toLowerCase());
}
