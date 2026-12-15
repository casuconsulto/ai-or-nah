// ai-or-nah quiz flow: a trap with one exit.
// pure state machine, no dom. app.js renders it; tests cover it.
//
// phases: ask1 (song plays, no spoilers) -> ask2 (instrumental
// revealed, lean in) -> reveal (always definitely ai, tone by path).
// pairs is an array so rotation is one entry per new pair.

export const PAIRS = [
  {
    id: "smeldo-on-the-m00n",
    song: {
      title: "on the m00n",
      audioUrl:
        "https://audio.casuconsulto.click/suno/published/" +
        "on%20the%20m00n%20%5B981050a6-5a60-4a3f-9f2b-e8e70fd60a7b%5D.mp3",
      sunoUrl:
        "https://suno.com/song/981050a6-5a60-4a3f-9f2b-e8e70fd60a7b",
    },
    instrumental: {
      title: "smeldo",
      artist: "lofi-blowfly",
      soundcloudUrl: "https://soundcloud.com/lofi-blowfly/smeldo",
      date: "2017-03-15",
      year: 2017,
      duration: "6:07",
    },
  },
];

export function createQuiz(pairIndex = 0) {
  return { phase: "ask1", first: null, second: null, pairIndex };
}

export function answer(state, value) {
  if (value !== "ai" && value !== "nah") {
    throw new Error(`invalid answer: ${value}`);
  }
  if (state.phase === "reveal") {
    throw new Error("already revealed; restart to play again");
  }
  if (state.phase === "ask1") {
    return { ...state, phase: "ask2", first: value };
  }
  return { ...state, phase: "reveal", second: value };
}

// the lean-in line shown with the instrumental embed.
export function leanInText(state) {
  return state.first === "ai"
    ? "but wait, what about..."
    : "oh, you might be interested in hearing this related song.";
}

export function secondQuestion(state) {
  return state.first === "ai"
    ? "are you sure?"
    : "is that your final answer?";
}

// reveal is always definitely ai; only the smugness varies.
export function revealText(state) {
  if (state.first === "ai" && state.second === "nah") {
    return "oh yeah, it totally was ai.";
  }
  if (state.first === "ai" && state.second === "ai") {
    return "yep. definitely ai.";
  }
  if (state.first === "nah" && state.second === "ai") {
    return "there it is. definitely ai.";
  }
  return "it's definitely ai.";
}

export function restart(state, pairs = PAIRS) {
  return createQuiz((state.pairIndex + 1) % pairs.length);
}
