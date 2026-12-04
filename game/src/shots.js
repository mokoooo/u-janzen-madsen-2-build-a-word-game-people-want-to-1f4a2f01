// Mirrorwords: the deterministic screenshot scenes behind ?shot=start|play|end.
// Each scene drives the real game forward with the real rules, from a
// fixed seed, so the frame is what a short game really looks like and the
// same seed always gives the same frame. No scene fakes its numbers.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, placeLetter, startRound, submitWord, tick } from './game.js';

const PLAY_SECONDS_USED = 22;

/**
 * Set `game` to the named scene (start, play or end; any other name is
 * start) and return the screen to show and the best score to remember.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    startRound(game);
    // Lock in LEVEL from the rack: force the needed tiles so the scene
    // does not depend on the draw, then submit it through the real rules.
    game.rack = ['L', 'E', 'V', 'E', 'L', 'R', 'A'];
    for (const letter of 'LEVEL') placeLetter(game, letter);
    submitWord(game);
    // Then build a second word-in-progress, RAD, to show the live mirror.
    game.rack = ['R', 'A', 'D', 'A', 'R', 'K', 'Y'];
    for (const letter of 'RAD') placeLetter(game, letter);
    tick(game, PLAY_SECONDS_USED);
    return { screen: SCREEN_PLAY, best: game.score };
  }
  if (name === 'end') {
    startRound(game);
    game.rack = ['L', 'E', 'V', 'E', 'L', 'R', 'A'];
    for (const letter of 'LEVEL') placeLetter(game, letter);
    submitWord(game);
    game.rack = ['R', 'A', 'D', 'A', 'R', 'K', 'Y'];
    for (const letter of 'RADAR') placeLetter(game, letter);
    submitWord(game);
    game.rack = ['K', 'A', 'Y', 'A', 'K', 'M', 'N'];
    for (const letter of 'KAYAK') placeLetter(game, letter);
    submitWord(game);
    game.secondsLeft = 0;
    tick(game, 0);
    return { screen: SCREEN_OVER, best: game.score };
  }
  game.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE, best: 0 };
}
