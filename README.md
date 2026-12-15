# ai-or-nah

"ai music or nah?... but wait, what about..."

a quiz that is a trap with one exit. play a song with no title
spoilers, ask ai or nah. whichever way they answer, lean in and
reveal the handmade instrumental it was built from (soundcloud
embed, with its date). ask again. the reveal is always
"it's definitely ai." — the tone varies by path. then the suno
link, the pair named, and "wanna try again?"

the point: "i fed it a beat and it did the rest" is what happens
when you feed a rapper a beat, or hand another producer a beat.
the creative seed is still planted. a collaborator is a tool with
a poorly defined control surface.

first pair: **smeldo** (lofi-blowfly, soundcloud, 2017-03-15,
6:07) -> **on the m00n** (suno cover, 2026-04-04, 4:02).
rotation comes when oz drops more pairs; data lives in a `PAIRS`
array in `assets/quiz.js` so adding one is one entry.

## shape

static site, no build step, no external fonts (system stacks
only). the site itself is the static fallback: same files serve
preview, the prod ingest bundle, and a local open. audio streams
from audio.casuconsulto.click; the instrumental is a soundcloud
embed. canonical (`ai-or-nah.casuconsulto.click`) is a vercel
shell whose `middleware.js` asks the ssr/budget layer for the
prod/preview switch mode per request (deploy-budget
docs/toggle.md): prod rewrites to the ssr router's ingest bundle,
preview detours to `ai-or-nah.preview.casuconsulto.click`.
switch defaults to preview; flipping to prod is oz's release act.

## tests

```
node --test
```

flow state machine (`assets/quiz.js`) covered: all four answer
paths, lean-in/reveal copy, restart rotation, invalid input.

## deploys

through the deployment driver only:

```
~/workspace/deploy-budget/driver/deploy.py ai-or-nah --channel preview \
  --what ... --why-prod ... --verified ...
```

preview-first, always. prod is batched on oz's say.
