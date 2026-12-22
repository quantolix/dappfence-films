# Working on DappFence Films

This repository covers the three English films and their X and TikTok edits. The security
software lives in [coinspect/dappfence](https://github.com/coinspect/dappfence).

## Start here

Read [README](README.md), [BRAND](BRAND.md), [VOICE](VOICE.md) and the
[edit index](docs/EDITS.md). Check the working tree and which source files, masters and
tools are present. Read the relevant section of [production](docs/PRODUCTION.md).
If the request is just to get oriented, give a short summary of what is editable, what
is missing and which film to start with. Then wait. No installation, rendering, uploading
or file changes are needed for that first look.

For a specific request, identify the film, version and timestamp. Use the smallest change
that fits the brief. Preserve existing work. Use a new working branch or separate checkout
for alternate cuts. Keep local proofs in `build/`. Leave publishing to the maintainer
unless explicitly asked.

## Find the edit

| Key | Film | Picture source | Primary cue sheet |
| --- | --- | --- | --- |
| Users | Users | `production/users/index.tsx`, `film.tsx` and `cues.json` | [Users](scripts/Users.txt) |
| Build | Developer Walkthrough | `production/developers/long.json` | [Build](scripts/Build.txt) |
| Check | Developer Quickstart | `production/developers/short.json` | [Check](scripts/Check.txt) |

- **New scene or title.** In Users, inspect the active Remotion sequence and the
  [finished segments](docs/PRODUCTION.md#users) first. In the developer films, follow
  the scene ID through the timeline, `index.tsx`, `art.json` and `play.py`. A change
  to shared art can affect both films. Use deterministic motion at 30 fps. Capture new
  evidence for a different build or browser result. Never invent a successful check.
- **Add or remove a sentence.** Separate text on screen, speech and subtitles. Update
  the relevant source for each requested layer. Edit the full cue sheet first and run
  `make captions`. Check for cut-off words at every affected boundary. If the duration
  changes, update scene starts, lengths, final cue timing, social ranges and expected
  frame counts together. Recheck the first and last affected frames.
- **Voice-over.** Use [the voice brief](VOICE.md) to prepare a timed script or direct
  a new, licensed performance. A text edit cannot change existing speech. If no approved
  take or provider is available, prepare the recording brief and timing sheet, then
  identify the missing input. Keep references, voice models, credentials and private
  correspondence outside the checkout. Ask before sending media to a service or
  incurring costs. Never assume that permission for one film transfers to another.
- **Short or vertical cut.** `social/cuts.json` stores inclusive starts and exclusive
  ends. Check `social/portrait.py` for crops, headings and labels.
  X and TikTok share audio. Inspect the source before recutting a changed Users voice.
- **Premiere Pro.** Use [the handoff command](docs/PRODUCTION.md#premiere-pro).
  Explain that picture is flattened. For editable titles or animation, change the
  source composition or supply replacement renders with handles as requested.

## Review before handing back

Use the commands in the README from the repository root. `make preview` plays the
existing comparison excerpt. Render the affected composition to inspect source changes.
Avoid overwriting supplied masters. Check the actual output with ffprobe and listen
across each edit. Confirm the pronunciation of DappFence, cue placement, readable type
and portrait safe areas. Run `make test` and `git diff --check`. Report the paths,
what changed, what was tested and any missing checks. Keep historical claims and the
limitations of the first trusted visit accurate.

## Example requests

```text
Read the project guides and show me which parts of Users I can change. Wait for my brief.

At 00:50 in Users, identify the active picture source. Propose a simpler fingerprint
explanation and show me a five-second proof without overwriting the master.

Prepare a Spanish recording sheet for Check. Keep filenames in English, flag any
lines that exceed the shot and wait for a licensed recording before mixing.

Package the Build TikTok edit for Premiere. Check that both WAVs start at zero
and match the picture length. Leave the master alone.
```
