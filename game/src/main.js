// Boot and the one event loop: keyboard and mouse feed the rules, and
// every action repaints the screen. There is no animation loop: the
// game only changes when the player acts, so every frame is readable.
//
// ?seed=N fixes the garden. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the game, paints it twice and sets
// window.__shotReady for a screenshot.
import { clearWord, newGame, pickLetter, pickTile, submitWord, undoLast, useHint } from "./game.js";
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, drawGame } from "./render.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seedParam = Number.parseInt(params.get("seed") ?? "", 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

function runShot(name) {
  const scene = stageShot(name, seed);
  let painted = 0;
  function paint() {
    drawGame(scene.state, scene.screen, () => {});
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let state = newGame(seed);
  let screen = SCREEN_TITLE;

  function repaint() {
    drawGame(state, screen, (id) => {
      if (screen !== SCREEN_PLAY) return;
      if (pickTile(state, id)) repaint();
    });
  }

  function startGame() {
    state = newGame(Math.floor(Math.random() * 4294967296));
    screen = SCREEN_PLAY;
    repaint();
  }

  function afterSubmit() {
    if (state.finished) screen = SCREEN_END;
    repaint();
  }

  document.getElementById("btn-start").addEventListener("click", startGame);
  document.getElementById("btn-again").addEventListener("click", startGame);
  document.getElementById("btn-submit").addEventListener("click", () => {
    if (screen !== SCREEN_PLAY) return;
    submitWord(state);
    afterSubmit();
  });
  document.getElementById("btn-clear").addEventListener("click", () => {
    if (screen !== SCREEN_PLAY) return;
    clearWord(state);
    repaint();
  });
  document.getElementById("btn-hint").addEventListener("click", () => {
    if (screen !== SCREEN_PLAY) return;
    useHint(state);
    repaint();
  });

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (screen === SCREEN_TITLE || screen === SCREEN_END) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        startGame();
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (event.key === "Enter") {
      submitWord(state);
      afterSubmit();
    } else if (event.key === "Backspace") {
      if (undoLast(state)) repaint();
    } else if (event.key === "Escape") {
      clearWord(state);
      repaint();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (pickLetter(state, event.key.toUpperCase())) repaint();
    }
  });

  repaint();
}

if (shot) runShot(shot);
else runGame();
