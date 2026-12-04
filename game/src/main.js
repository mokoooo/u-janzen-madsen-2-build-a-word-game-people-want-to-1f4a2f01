// Mirrorwords: boot, the round clock and input.
// The page loads this module; it builds the game, paints it, and keeps
// the clock ticking once a second while a round runs. ?shot=start|play|end
// &seed=N stages a deterministic screenshot scene instead of a live round.
import {
  SCREEN_OVER, SCREEN_PLAY, createGame, placeLetter, placeTile,
  removeLast, startRound, submitWord, tick,
} from './game.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const game = createGame(seed);
let clockTimer = null;

function paint() {
  render(game, stage);
  // A locked word's green flash and the mirror shake are one-frame
  // effects: clear them after the paint that showed them.
  if (game.flash || game.shake) {
    game.flash = false;
    game.shake = false;
  }
}

function startClock() {
  stopClock();
  clockTimer = window.setInterval(() => {
    if (game.screen !== SCREEN_PLAY) { stopClock(); return; }
    tick(game, 1);
    paint();
    if (game.screen === SCREEN_OVER) stopClock();
  }, 1000);
}

function stopClock() {
  if (clockTimer !== null) {
    window.clearInterval(clockTimer);
    clockTimer = null;
  }
}

function beginRound() {
  startRound(game);
  paint();
  startClock();
}

stage.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (target === null) return;
  const action = target.dataset.action;
  if (action === 'start') {
    beginRound();
  } else if (action === 'tile') {
    if (placeTile(game, Number(target.dataset.index))) paint();
  } else if (action === 'submit') {
    submitWord(game);
    paint();
  } else if (action === 'undo') {
    if (removeLast(game)) paint();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key;
  if (key === 'Enter') {
    if (game.screen === SCREEN_PLAY) { submitWord(game); paint(); }
    else if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) beginRound();
  } else if (key === 'Backspace') {
    if (game.screen === SCREEN_PLAY && removeLast(game)) { event.preventDefault(); paint(); }
  } else if ((key === 'r' || key === 'R') && game.screen === SCREEN_OVER) {
    beginRound();
  } else if (/^[a-zA-Z]$/.test(key) && game.screen === SCREEN_PLAY) {
    if (placeLetter(game, key)) paint();
  }
});

if (shotName !== null) {
  // A screenshot scene: stage it, paint once, and tell the helper the
  // frame is ready. The clock never runs in a shot, so the frame is stable.
  stageShot(shotName, game);
  paint();
  window.__shotReady = true;
} else {
  paint();
}
