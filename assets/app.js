// dom rendering for the quiz state machine in quiz.js.
// no spoilers before reveal: song title/artist never render until
// the reveal phase; the instrumental embed only loads at ask2.
import {
  PAIRS, createQuiz, answer, leanInText, secondQuestion,
  revealText, restart,
} from "./quiz.js";

const $ = (id) => document.getElementById(id);
let state = createQuiz(0);

function pair() { return PAIRS[state.pairIndex]; }

// the explanation only exists in the dom after the reveal —
// visible at the bottom from the start, it ruins the quiz.
const EXPLANATION = [
  "yeah, i fed it a beat and it did the rest. that's what " +
    "happens when you feed a rapper a beat. that's what happens " +
    "when you hand another producer a beat. the creative seed " +
    "is still planted — it just grows in someone else's hands. " +
    "the only difference is these hands belong to a machine.",
  "using ai music doesn't mean giving up creative control " +
    "completely to the machine. if you think that's all it is, " +
    "you've never really used it to its full extent. hell, i " +
    "haven't used it to its full extent. but i know it's more " +
    "than just vibes, and you can pilot it with intent — more " +
    "intent than the proud creative mind wants to believe you can.",
  "a collaborator is a tool with a poorly defined control surface.",
];

function renderExplanation() {
  const copy = $("copy");
  if (state.phase !== "reveal") {
    copy.replaceChildren();
    copy.hidden = true;
    return;
  }
  if (!copy.firstChild) {
    for (const text of EXPLANATION) {
      const p = document.createElement("p");
      p.textContent = text;
      copy.appendChild(p);
    }
    const credit = document.createElement("p");
    credit.className = "credit";
    credit.append("control-surface framing sharpened arguing with ");
    const a = document.createElement("a");
    a.href = "https://michaelbetancourt.com";
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Michael Betancourt";
    credit.append(a, ".");
    copy.appendChild(credit);
  }
  copy.hidden = false;
}

function fmt(s) {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

function render() {
  const p = pair();
  $("ask1").hidden = state.phase !== "ask1";
  $("ask2").hidden = state.phase !== "ask2";
  $("reveal").hidden = state.phase !== "reveal";

  if (state.phase === "ask2") {
    $("lean-in").textContent = leanInText(state);
    $("second-question").textContent = secondQuestion(state);
    $("instrumental-date").textContent =
      `this instrumental is from ${p.instrumental.year}.`;
    if (!$("embed-wrap").firstChild) {
      const iframe = document.createElement("iframe");
      iframe.title = "the instrumental, on SoundCloud";
      iframe.loading = "lazy";
      iframe.allow = "autoplay";
      iframe.src =
        "https://w.soundcloud.com/player/?url=" +
        encodeURIComponent(p.instrumental.soundcloudUrl) +
        "&color=%2339ff6a&auto_play=false&hide_related=true" +
        "&show_comments=false&show_user=true&show_reposts=false" +
        "&show_teaser=false&visual=false";
      $("embed-wrap").appendChild(iframe);
    }
  }

  if (state.phase === "reveal") {
    $("reveal-text").textContent = revealText(state);
    $("pair-line").textContent =
      `${p.instrumental.title} (${p.instrumental.year}) -> ${p.song.title}. ` +
      `beat and lyrics mine, the rest the machine's.`;
    $("suno-link").href = p.song.sunoUrl;
    $("sc-link").href = p.instrumental.soundcloudUrl;
  }

  renderExplanation();
}

function loadSong() {
  const audio = $("song");
  audio.src = pair().song.audioUrl;
  $("play-icon").textContent = "▶";
  $("play-label").textContent = "play the song";
  $("progress-fill").style.width = "0%";
  // placeholder until metadata lands (current pair is 4:02;
  // loadedmetadata overwrites with the real duration)
  $("time").textContent = "0:00 / 4:02";
  $("embed-wrap").replaceChildren();
}

$("play").addEventListener("click", () => {
  const audio = $("song");
  if (audio.paused) { audio.play(); } else { audio.pause(); }
});
$("song").addEventListener("play", () => {
  $("play-icon").textContent = "❚❚";
  $("play-label").textContent = "pause";
});
$("song").addEventListener("pause", () => {
  $("play-icon").textContent = "▶";
  $("play-label").textContent = "play the song";
});
$("song").addEventListener("timeupdate", () => {
  const a = $("song");
  if (a.duration) {
    $("progress-fill").style.width = `${(a.currentTime / a.duration) * 100}%`;
  }
  $("time").textContent = `${fmt(a.currentTime)} / ${fmt(a.duration)}`;
});
$("song").addEventListener("loadedmetadata", () => {
  $("time").textContent = `0:00 / ${fmt($("song").duration)}`;
});

document.querySelectorAll(".answer").forEach((btn) => {
  btn.addEventListener("click", () => {
    state = answer(state, btn.dataset.answer);
    render();
    // bring the new stage to the top of the viewport so its
    // question + buttons aren't below the fold (ask2 especially,
    // after the embed)
    const stage = $(state.phase);
    if (stage) {
      stage.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

$("again").addEventListener("click", () => {
  state = restart(state, PAIRS);
  loadSong();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// under-development pill: fixed bottom-right, out of flow.
// shown on preview surfaces; canonical prod (env-mode cookie set
// by middleware) hides it.
(function pill() {
  const host = location.hostname;
  const cookie = document.cookie
    .split(";").map((c) => c.trim())
    .find((c) => c.startsWith("ai-or-nah-env-mode="));
  const mode = cookie ? cookie.split("=")[1] : null;
  const show = host.includes(".preview.") || mode !== "prod";
  $("dev-pill").hidden = !show;
})();

loadSong();
render();
