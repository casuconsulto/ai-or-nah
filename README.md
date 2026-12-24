# ai-or-nah

a small quiz web page about AI-generated music, live at
https://ai-or-nah.casuconsulto.click/. you hear a song with no title
or other spoilers and answer "ai or nah?". either way, the page then
reveals the handmade instrumental the song was built from, asks
again, and the reveal is always that it was AI — only the tone
varies depending on how you answered. it ends with links to both
tracks and an offer to try again.

the point it is making: handing a producer or rapper a beat and
getting a song back is also "i fed it a beat and it did the rest."
the creative seed is still planted either way; a collaborator is a
tool with a poorly defined control surface.

## how it works

- the quiz is a pure state machine in `assets/quiz.js` (no DOM):
  ask, reveal the instrumental, ask again, reveal. `assets/app.js`
  renders it in the browser.
- each round is a pair: an AI song (streamed from
  audio.casuconsulto.click, with a link to the original on Suno) and
  the human-made instrumental behind it (embedded from SoundCloud,
  with its date). pairs live in the `PAIRS` array in
  `assets/quiz.js`; adding a round is adding one entry, and restart
  rotates through the array.
- the current (only) pair is "smeldo" by lofi-blowfly (SoundCloud,
  2017) and its Suno cover "on the m00n".

## structure

- `index.html`, `assets/style.css` — the page; static, no build
  step, system font stacks only.
- `assets/quiz.js` — quiz flow and pair data.
- `assets/app.js` — browser rendering.
- `casu.json` — registration metadata for oz's project complex.
  `middleware.js` and `vercel.json` are retired artifacts from the
  old hosting shape, not in the serving path (see below).
- `tests/quiz.test.js` — tests for the state machine.

## run it

any static file server works, for example:

```
python3 -m http.server 8000
# then open http://localhost:8000/
```

tests (Node.js, no dependencies to install):

```
node --test
```

the tests cover all four answer paths, the lean-in/reveal wording,
restart rotation, and invalid input.

## hosting notes

the canonical address is a caddy vhost handing requests to the ssr
router (the shared server-side rendering/switch layer in the
deploy-budget repo, docs/toggle.md there), which serves whichever
side the prod/preview switch points at: the prod ingest bundle (a
packaged copy of these files) or the preview origin at
`ai-or-nah.preview.casuconsulto.click`. the switch currently points
at prod; flipping it is oz's release act. deploys go through the
deployment driver in deploy-budget, preview-first — details and
history in [docs/history.md](docs/history.md).
