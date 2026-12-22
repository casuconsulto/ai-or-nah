# ai-or-nah — history / design notes

material moved out of the README during the newcomer readme pass;
kept because it records how the site is deployed and why it is
shaped this way.

## shape and deployment (as previously documented)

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

deploys go through the deployment driver only (the deploy-budget
repo's driver), preview first, always; prod is batched on oz's
say. the driver command previously documented was:

```
~/workspace/deploy-budget/driver/deploy.py ai-or-nah --channel preview \
  --what ... --why-prod ... --verified ...
```

("preview" is the pre-release copy of the site; "prod"/canonical
is the public address. the driver is the shared deployment tool
for casuconsulto.click properties.)

## first pair

**smeldo** (lofi-blowfly, soundcloud, 2017-03-15, 6:07) ->
**on the m00n** (suno cover, 2026-04-04, 4:02). rotation comes
when oz drops more pairs.
