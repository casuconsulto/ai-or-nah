// flow state machine coverage: all four answer paths, lean-in copy,
// reveal copy, restart rotation, invalid input.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PAIRS, createQuiz, answer, leanInText, secondQuestion,
  revealText, restart,
} from "../assets/quiz.js";

test("pairs array carries the smeldo -> on the m00n pair", () => {
  assert.equal(PAIRS.length, 1);
  const p = PAIRS[0];
  assert.equal(p.instrumental.title, "smeldo");
  assert.equal(p.instrumental.artist, "lofi-blowfly");
  assert.equal(p.instrumental.year, 2017);
  assert.match(p.instrumental.soundcloudUrl, /soundcloud\.com\/lofi-blowfly\/smeldo/);
  assert.equal(p.song.title, "on the m00n");
  assert.match(p.song.sunoUrl, /suno\.com\/song\/981050a6/);
  assert.match(p.song.audioUrl, /audio\.casuconsulto\.click/);
});

test("starts at ask1 with no answers", () => {
  const s = createQuiz();
  assert.equal(s.phase, "ask1");
  assert.equal(s.first, null);
  assert.equal(s.second, null);
});

test("yes branch leans in with but wait / are you sure", () => {
  const s = answer(createQuiz(), "ai");
  assert.equal(s.phase, "ask2");
  assert.equal(leanInText(s), "but wait, what about...");
  assert.equal(secondQuestion(s), "are you sure?");
});

test("no branch leans in with related song / final answer", () => {
  const s = answer(createQuiz(), "nah");
  assert.equal(s.phase, "ask2");
  assert.equal(leanInText(s),
    "oh, you might be interested in hearing this related song.");
  assert.equal(secondQuestion(s), "is that your final answer?");
});

const paths = [
  ["ai", "nah", "oh yeah, it totally was ai."],
  ["ai", "ai", "yep. definitely ai."],
  ["nah", "ai", "there it is. definitely ai."],
  ["nah", "nah", "it's definitely ai."],
];
for (const [first, second, expected] of paths) {
  test(`path ${first} -> ${second} reveals: ${expected}`, () => {
    const s = answer(answer(createQuiz(), first), second);
    assert.equal(s.phase, "reveal");
    assert.equal(revealText(s), expected);
  });
}

test("reveal always says definitely ai", () => {
  for (const [first, second] of paths) {
    const s = answer(answer(createQuiz(), first), second);
    assert.match(revealText(s), /definitely ai|totally was ai/);
  }
});

test("invalid answer throws", () => {
  assert.throws(() => answer(createQuiz(), "maybe"), /invalid answer/);
});

test("answering after reveal throws", () => {
  const s = answer(answer(createQuiz(), "ai"), "ai");
  assert.throws(() => answer(s, "ai"), /already revealed/);
});

test("restart resets answers and rotates pair index with wrap", () => {
  const s = answer(answer(createQuiz(0), "nah"), "nah");
  const r = restart(s, PAIRS);
  assert.equal(r.phase, "ask1");
  assert.equal(r.first, null);
  assert.equal(r.pairIndex, 0); // one pair: wraps to itself
  const two = [PAIRS[0], PAIRS[0]];
  assert.equal(restart(createQuiz(0), two).pairIndex, 1);
  assert.equal(restart(createQuiz(1), two).pairIndex, 0);
});

test("answer does not mutate prior state", () => {
  const s = createQuiz();
  answer(s, "ai");
  assert.equal(s.phase, "ask1");
  assert.equal(s.first, null);
});
