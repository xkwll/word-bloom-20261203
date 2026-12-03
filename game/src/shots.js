// The screenshot scenes behind ?shot=start|play|end. Each one drives the
// real rules forward from a fresh game for a fixed seed, so the frame
// is what real play looks like: the start scene shows the how-to-play
// panel, the play scene a round in progress, the end scene the finished
// garden. The same seed always gives the same frame.
import { TOTAL_ROUNDS, currentTarget, newGame, pickLetter, submitWord } from "./game.js";
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from "./render.js";

/** Play one whole word through the real rules: pick its letters, submit. */
function playWord(state, word) {
  for (const letter of word) pickLetter(state, letter);
  return submitWord(state);
}

/**
 * Stage the named scene and return the state and screen to draw.
 * Any other name stages the start scene.
 */
export function stageShot(name, seed) {
  const state = newGame(seed);
  if (name === "play") {
    playWord(state, currentTarget(state).w);
    const target = currentTarget(state);
    for (const letter of target.w.slice(0, 3)) pickLetter(state, letter);
    state.message = "Three letters in — finish the word to grow the chain!";
    state.messageKind = "info";
    return { state, screen: SCREEN_PLAY };
  }
  if (name === "end") {
    for (let round = 0; round < TOTAL_ROUNDS && !state.finished; round += 1) {
      playWord(state, currentTarget(state).w);
    }
    return { state, screen: SCREEN_END };
  }
  return { state, screen: SCREEN_TITLE };
}
