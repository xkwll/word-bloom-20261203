// Word Bloom: the pure rules, with no DOM in them, so the same rules run
// in the browser, in a screenshot staging, and in a Node test.
//
// The twist: words chain. Each round hides one target word (shown by its
// clue). The word you find must start with the last letter of the word
// found before it, and the next round's target starts with the last
// letter of the word you just found. Every word found plants one flower
// on the chain strip. Six rounds, three tries a round.

import { WORDS, findWord, isGardenWord } from "./words.js";
import { createRandom, pickInt, shuffle } from "./random.js";

export const TOTAL_ROUNDS = 6;
export const TRIES_PER_ROUND = 3;
export const DECOY_COUNT = 3;
export const TARGET_BONUS = 25;
export const HINT_COST = 10;
export const MIN_WORD_LENGTH = 3;

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Choose the round targets: a chain where each target starts with the last letter of the previous one. */
export function planRounds(seed) {
  const random = createRandom(seed);
  const used = new Set();
  const targets = [];
  let startLetter = LETTERS[pickInt(random, LETTERS.length)];
  for (let round = 0; round < TOTAL_ROUNDS; round += 1) {
    let pool = WORDS.filter((entry) => entry.w.startsWith(startLetter) && !used.has(entry.w));
    if (pool.length === 0) pool = WORDS.filter((entry) => !used.has(entry.w));
    const target = pool[pickInt(random, pool.length)];
    used.add(target.w);
    targets.push(target);
    startLetter = target.w[target.w.length - 1];
  }
  return targets;
}

/** The letter bed for a round: the target's letters plus decoys, shuffled. */
export function buildTiles(target, random) {
  const letters = [...target.w];
  while (letters.length < target.w.length + DECOY_COUNT) {
    const letter = LETTERS[pickInt(random, LETTERS.length)];
    if (!target.w.includes(letter)) letters.push(letter);
  }
  return shuffle(letters, random).map((letter, index) => ({ id: index, letter, used: false }));
}

/** A fresh game state for the given seed. */
export function newGame(seed) {
  const random = createRandom(seed);
  const targets = planRounds(seed);
  const state = {
    seed,
    targets,
    round: 1,
    score: 0,
    triesLeft: TRIES_PER_ROUND,
    hintUsed: false,
    chain: [],
    chainStart: targets[0].w[0],
    current: [],
    message: "Find the hidden word. Its clue is below.",
    messageKind: "info",
    finished: false,
    revealed: false,
  };
  state.tiles = buildTiles(targets[0], random);
  state.random = random;
  return state;
}

/** The target word of the current round. */
export function currentTarget(state) {
  return state.targets[state.round - 1];
}

/** The word the player has built from the tiles so far. */
export function currentWord(state) {
  return state.current.map((id) => state.tiles[id].letter).join("");
}

/** True when the tile can still be picked (unused, and the word is not full). */
export function canPick(state, id) {
  return !state.finished && !state.tiles[id].used;
}

/** Pick a tile into the current word. Returns false when the tile is used. */
export function pickTile(state, id) {
  if (!canPick(state, id)) return false;
  state.tiles[id].used = true;
  state.current.push(id);
  return true;
}

/** Pick the first unused tile showing this letter, for keyboard play. */
export function pickLetter(state, letter) {
  const tile = state.tiles.find((candidate) => candidate.letter === letter && !candidate.used);
  if (!tile) return false;
  return pickTile(state, tile.id);
}

/** Take the last picked tile back. */
export function undoLast(state) {
  const id = state.current.pop();
  if (id === undefined) return false;
  state.tiles[id].used = false;
  return true;
}

/** Clear the whole current word, freeing its tiles. */
export function clearWord(state) {
  while (state.current.length > 0) undoLast(state);
}

/** Reveal the target's first letter. Costs points, once per round. */
export function useHint(state) {
  if (state.finished || state.hintUsed) return false;
  state.hintUsed = true;
  const deducted = Math.min(HINT_COST, state.score);
  state.score -= deducted;
  state.message = `Hint: the hidden word starts with ${currentTarget(state).w[0]}. (-${deducted} points)`;
  state.messageKind = "info";
  return true;
}

function startNextRound(state) {
  state.round += 1;
  state.triesLeft = TRIES_PER_ROUND;
  state.hintUsed = false;
  state.revealed = false;
  state.current = [];
  state.tiles = buildTiles(currentTarget(state), state.random);
  state.chainStart = currentTarget(state).w[0];
  state.message = `Round ${state.round}: chain on from ${state.chain[state.chain.length - 1]}.`;
  state.messageKind = "info";
}

function finishGame(state) {
  state.finished = true;
  state.message = `Garden complete! Final score ${state.score}.`;
  state.messageKind = "good";
}

/**
 * Submit the current word. Returns "target", "word", "miss" or "invalid",
 * and updates score, chain, tries and round. The message always says why.
 */
export function submitWord(state) {
  if (state.finished) return "invalid";
  const word = currentWord(state);
  const target = currentTarget(state);
  if (word.length < MIN_WORD_LENGTH) {
    state.message = `Too short: words need at least ${MIN_WORD_LENGTH} letters.`;
    state.messageKind = "bad";
    return "invalid";
  }
  if (!word.startsWith(state.chainStart)) {
    state.message = `Chain rule: this word must start with ${state.chainStart}.`;
    state.messageKind = "bad";
    return "invalid";
  }
  if (!isGardenWord(word)) {
    state.triesLeft -= 1;
    state.message =
      state.triesLeft > 0
        ? `"${word}" is not a garden word. ${state.triesLeft} ${state.triesLeft === 1 ? "try" : "tries"} left.`
        : `"${word}" is not a garden word. The hidden word was ${target.w}.`;
    state.messageKind = "bad";
    clearWord(state);
    if (state.triesLeft <= 0) {
      state.chain.push(target.w);
      if (state.round >= TOTAL_ROUNDS) finishGame(state);
      else startNextRound(state);
      state.message = `The hidden word was ${target.w}. The chain grows from it.`;
      state.messageKind = "info";
    }
    return "miss";
  }
  const isTarget = word === target.w;
  const points = word.length * 10 + (isTarget ? TARGET_BONUS : 0);
  state.score += points;
  state.chain.push(word);
  state.message = isTarget
    ? `Bloom! "${word}" is the hidden word: +${points} points.`
    : `"${word}" grows the garden: +${points} points.`;
  state.messageKind = "good";
  if (state.round >= TOTAL_ROUNDS) finishGame(state);
  else startNextRound(state);
  return isTarget ? "target" : "word";
}

/** A one-line summary of the chain for the end screen. */
export function chainSummary(state) {
  return state.chain.join(" → ");
}

/** The longest word in the chain, for the end screen. */
export function bestChainWord(state) {
  return state.chain.reduce((best, word) => (word.length > best.length ? word : best), "");
}

export { findWord };
