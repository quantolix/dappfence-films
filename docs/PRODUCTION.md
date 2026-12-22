# From capture to delivery

## The timebase

Use 30 fps and 48 kHz stereo throughout. Each picture frame spans exactly 1,600 samples. A cut such as [0,160] includes frames 0 through 159. The social renderer seeks to the preceding keyframe, decodes to each requested timestamp and softens changes of chapter. Its short picture handles avoid showing the previous chapter during an edit. It leaves audio on the frame grid. Both social versions use the same program and cue timing.

## Master edits

The six released edits use the approved MP4s directly. To work from the source footage instead, run `make deps` and `make masters`. Use a clean working copy. Rendering masters writes to masters/ and can replace existing copies. Keep approved files separately. Set BROWSER to an installed Chromium executable if it differs from /usr/bin/chromium. The pinned Remotion version is 4.0.550 with React 19.2.4. FFmpeg was 7.1.5. npm ci uses the lockfiles in each source directory.

### Users

The moving Uniswap and FBI shots, historical explanation, palette and browser checks originate in the earlier editable film. The final review added a signer explanation, a 25 USDC recipient change and Safe’s statement. The original final compositing project for those changes was unavailable. Three silent, frame-accurate clips under production/users/public preserve the approved revisions.

| Frames | Source | Editing |
| --- | --- | --- |
| 0–1490 | Swap, incident, FBI advisory, file checks | Edit film.tsx, cues.json and the recorded swap and advisory footage |
| 1491–1919 | comparison.mp4 | Set lockedComparison to false in index.tsx for reconstructed editable artwork |
| 1920–2259 | warning.mp4 | Replace the composite to revise the warning and Safe insert |
| 2260–2410 | close.mp4 | Set lockedClose to false for the editable closing layout |

Set up a studio preview from the root after make deps.

```sh
cp audio/DappFence-Users-Full-Promo.m4a production/users/public/program.m4a
(cd production/users && npx remotion studio index.tsx)
```

To record fresh footage, use a disposable workspace. Clone https://github.com/coinspect/dappfence into production/dappfence, select commit 34f3f6ad819354bb84ca0ea0ab91a4b86784293d, install with npm ci and run npm run dev in that checkout. The warning follows the official simple-app example using its documented app.js toggle. The script waits for the controlling worker, observes the blocked response and resets the local example.

Install Xvfb, the X11 and Xtst libraries, FFmpeg with x11grab and Chromium. Use separate displays for each camera. The Users capture is headed, automated Linux recording with the native pointer. The first two modes select USDC on Uniswap and highlight a public FBI advisory. The last mode opens the official Safe statement as the trusted channel. Live availability and results vary. If X refuses to load, preserve the approved insert.

```sh
cd production/users
Xvfb :92 -screen 0 1600x1000x24 -nolisten tcp &
node record.cjs swap
node record.cjs bybit
node record.cjs warn
```

The original raw footage is in raw/. Fresh recordings land in the current directory. Use prepare.sh for fresh 60 fps captures and prep.py swap or prep.py bybit for the timed media. Review event timestamps before reusing an existing time map. The warning original in raw/ ends before the superseded tab switch. The final Safe excerpt is part of the approved composite.

### Developer films

The Harbor page constructs a payment request locally. A separate filming interface displays its actual files and runs a short list of build and inspection commands. Both films draw on the same session. For code and local verification, follow [the demonstration](../production/developers/REPRODUCTION.md). The original 45 fps recordings and event timings are in raw/. The current labels are prerendered in labels/. To change them, use labels.tsx after building Harbor and installing the studio packages. The script resolves Playwright from production/dappfence.

```sh
cd production/developers
studio/node_modules/.bin/esbuild labels.tsx --bundle --platform=node --external:../dappfence/node_modules/playwright --outfile=labels.cjs
node labels.cjs
bash render.sh art 0-2841
python play.py long
python play.py short
```

The Art composition contains frames for the background and explanatory scenes. The final assembler maps camera time to narration, applies annotations, blends adjacent shots and muxes the finished program without re-encoding it. If the length of an art segment changes, update the art render range and timeline before assembly. A changed build produces different signer and file evidence. Capture fresh results instead of reusing earlier values.

## Audio and scripts

The nine M4A files contain AAC copied from the delivered movies. The social mixes can be recreated by running make audio. In the Users promo the first syllable of the name is clipped in the blocking line. The sidecar uses the complete brand spelling. The shorts restore that word from the approved closing take. There is no new narration in these edits. A previous Users revision used authorized local synthesis. The developer performances come from the supplied Muse recordings. See [VOICE.md](../VOICE.md) for the separate dialogue and instrumental tracks, source notes and the recording brief. The private voice model and speaker references stay outside the repository.

Run `make stems` with the Python editing dependencies to apply the same social cuts to both stems. This replaces the six short FLACs. For a new Users recording with a complete blocking line, disable `repairName` in [cuts.json](../social/cuts.json) so the editor leaves the new line intact.

Original instrumental scores and effects can be rendered in a separate Python environment using requirements-score.txt. Run python score.py in production/users. In production/developers run python score.py long and python score.py short. These are instrumental beds. The listening mixes remain authoritative for final voice and level.

Change the three cue sheets in scripts/Users.txt, Build.txt and Check.txt. Each line starts with seconds, a space and the English phrase. Run make captions. The generator maps cues through the edit ranges, wraps to two lines of at most 42 characters, and writes UTF-8 SRTs. If a new edit cuts through a sentence, split the source cue at the spoken pause before rendering.

## Distribution

Finished MP4s and local render caches are excluded from Git. Preserve the three approved masters unchanged in the delivery archive. Keep the licensed media, program audio and software terms separate. Do not include private correspondence, browser profiles, raw speaker references or credentials in a release.

## Premiere Pro

Use Python 3, FFmpeg and ffprobe from the project root. Supply the corresponding MP4 in
`masters/` for a full film or `build/` for a short edit. See [file names](EDITS.md).
The command accepts `Users`, `Build` or `Check` followed by `full`, `X` or `TikTok`.

```sh
python3 tools/handoff.py Users
python3 tools/handoff.py Build TikTok
python3 tools/handoff.py Check X
```

Each command writes one folder under `build/handoff/` and stops if that folder exists.
Import `Picture.mp4` into Premiere Pro and create a sequence from the clip. Place
`Dialogue.wav` and `Music-FX.wav` on separate audio tracks at the first frame. Center
the mono dialogue and preserve the stereo bed. Add `English.srt` as a caption track
if needed. `Script.txt` has the cue times. Compare levels with the original M4A
before export. Save the sequence as a Premiere project.

This transfers the original video stream without re-encoding and checks each WAV against
the picture length. Graphics are part of the picture. Remotion components, expressions
and keyframes stay in the source project. No native `.prproj` or After Effects layers
are generated. For a change within a scene, render its revised source and replace that
part of the picture in your sequence.
