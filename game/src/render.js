// The screen painter: one job, turning a game state and a screen name
// into the DOM the player sees. It never changes the rules; it only
// shows them, in letters large enough to read in a small screenshot.
import { TOTAL_ROUNDS, chainSummary, currentTarget, currentWord, bestChainWord } from "./game.js";

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_END = "end";

function show(id, visible) {
  const panel = document.getElementById(id);
  if (panel) panel.hidden = !visible;
}

function setText(id, text) {
  const element = document.getElementById(id);
  if (element) element.textContent = text;
}

/** Paint the tiles of the current round as large clickable buttons. */
function paintTiles(state, onPick) {
  const bed = document.getElementById("tiles");
  if (!bed) return;
  bed.innerHTML = "";
  for (const tile of state.tiles) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = tile.used ? "tile used" : "tile";
    button.textContent = tile.letter;
    button.setAttribute("aria-label", `Letter ${tile.letter}`);
    button.disabled = tile.used || state.finished;
    button.addEventListener("click", () => onPick(tile.id));
    bed.appendChild(button);
  }
}

/** Paint the chain strip: one flower chip per word found, in order. */
function paintChain(state) {
  const strip = document.getElementById("chain-strip");
  if (!strip) return;
  strip.innerHTML = "";
  if (state.chain.length === 0) {
    const empty = document.createElement("span");
    empty.className = "chain-empty";
    empty.textContent = "No flowers yet — find the first word.";
    strip.appendChild(empty);
    return;
  }
  for (const word of state.chain) {
    const chip = document.createElement("span");
    chip.className = "chain-chip";
    chip.textContent = `🌸 ${word}`;
    strip.appendChild(chip);
  }
}

/**
 * Draw one frame: the named screen, the score and round, the clue and
 * the tiles, the word being built, and the game's feedback message.
 */
export function drawGame(state, screen, onPick) {
  show("panel-start", screen === SCREEN_TITLE);
  show("panel-play", screen === SCREEN_PLAY);
  show("panel-end", screen === SCREEN_END);
  setText("score", String(state.score));
  setText("round-label", `Round ${Math.min(state.round, TOTAL_ROUNDS)} of ${TOTAL_ROUNDS}`);
  setText("tries", `${state.triesLeft} ${state.triesLeft === 1 ? "try" : "tries"} left`);
  setText("status", state.message);
  if (screen === SCREEN_TITLE) return;
  if (screen === SCREEN_END) {
    setText("final-score", String(state.score));
    setText("final-chain", chainSummary(state) || "—");
    setText("best-word", bestChainWord(state) || "—");
    return;
  }
  const target = currentTarget(state);
  setText("clue", target.clue);
  setText("chain-note", `TWIST: your word must start with ${state.chainStart} — the last letter of the last word.`);
  setText("current-word", currentWord(state) || "—");
  const message = document.getElementById("message");
  if (message) {
    message.textContent = state.message;
    message.className = `message ${state.messageKind}`;
  }
  const hint = document.getElementById("btn-hint");
  if (hint) hint.disabled = state.hintUsed || state.finished;
  paintTiles(state, onPick);
  paintChain(state);
}
