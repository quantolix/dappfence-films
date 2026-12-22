# DappFence Films: Verifiable Web Frontends

Source code, screen recordings, and English narration for three films about
[Coinspect’s DappFence](https://github.com/coinspect/dappfence). Run the Vite example from
the developer walkthrough, inspect what the browser verified, or render your own cut.

## The Problem

A transfer screen can show the right amount and the right recipient while the code behind it
builds a different request. How can you tell whether the browser received the files the team
shipped?

DappFence checks protected files against a signed integrity manifest. The films follow that check
from the developer’s build to the warning a user sees when a file changes.

[![The site’s developers sign a manifest listing each file’s fingerprint. The browser checks the received file against that list.](docs/images/fingerprints.jpg)](production/users/public/comparison.mp4)

## What the Films Cover

| Film | Length | Follow along | English materials |
| --- | ---: | --- | --- |
| **Users** | 1:20 | Recognize an integrity warning and check the project’s official channels. | [Script](scripts/Users.txt) · [Subtitles](subtitles/DappFence-Users-Full-Promo.en.srt) · [Audio](audio/DappFence-Users-Full-Promo.m4a) |
| **Developer Walkthrough** | 5:13 | Add DappFence to a Vite app, sign the build, and deploy the files together. | [Script](scripts/Build.txt) · [Subtitles](subtitles/DappFence-Developer-Walkthrough.en.srt) · [Audio](audio/DappFence-Developer-Walkthrough.m4a) |
| **Developer Quickstart** | 2:05 | Check which service worker controls the page and compare the JavaScript hashes. | [Script](scripts/Check.txt) · [Subtitles](subtitles/DappFence-Developer-Quickstart.en.srt) · [Audio](audio/DappFence-Developer-Quickstart.m4a) |

Each film has two shorter edits for [X and TikTok](docs/EDITS.md). The landscape and portrait
versions share the same narration. Each portrait shot follows the relevant part of the screen.

### Can I rebuild the films with the original narration?

Yes. Use the [stereo soundtracks](audio/) for the released audio. To edit the mix, download
[dialogue](audio/dialogue/) and [music with effects](audio/beds/) separately. Each pair
starts at frame zero. [VOICE.md](VOICE.md) maps every track to its film, explains the
restored Users ending and includes a brief for new recordings. New lines require an
authorized performance. The private voice model is excluded.

The Users film includes three finished video segments. See the [frame ranges and editing
options](docs/PRODUCTION.md#users) before changing the comparison, warning, or closing shot.

## Quick Start

### Run the Vite Example

Use Node.js 24, npm, and OpenSSL. The [Harbor example](production/developers/harbor) builds
an ERC-20 transfer request locally. It never connects to a wallet or broadcasts a transaction.

```bash
git clone https://github.com/GitBodda/dappfence-films.git
cd dappfence-films/production/developers/harbor
npm ci

# Generate a disposable signing key for this build only.
DAPPFENCE_SECRET_KEY="$(openssl rand -hex 32)" npm run build
npx --no-install dappfence-manifest verify dist/integrity-manifest.json
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Open [the built page](http://127.0.0.1:4173/index.html). Wait for the service worker to
register, then reload once. In the browser console, check who controls the page before
inspecting the verification results.

```js
await navigator.serviceWorker.ready
navigator.serviceWorker.controller?.scriptURL

const report = await fetch('/sw-api/status').then(response => response.json())
console.table(report.stats)
console.table(report.verificationResults)
```

In the recorded session, five protected files passed verification and none were blocked.
Request counts can change as you navigate or reload. If the controller is missing, reload the
built page before reading the report. See the [full integration steps](production/developers/REPRODUCTION.md)
to start from an unconfigured app.

### Render a Scene

From the repository root, use GNU Make and FFmpeg to try the fingerprint comparison with
the finished soundtrack. This command needs no browser or voice service.

```bash
make preview
# Open build/fingerprints.mp4
```

### Edit with a coding assistant

Open the checkout in Codex or Claude Code. [AGENTS.md](AGENTS.md) maps the films to
their source files. [CLAUDE.md](CLAUDE.md) imports the same guide. Try this first.

```text
Read AGENTS.md and check which media are present. Show me how to edit the
Developer Walkthrough and wait for my instructions before changing anything.
```

For a traditional timeline, [prepare a Premiere Pro handoff](docs/PRODUCTION.md#premiere-pro)
with a silent video, two WAVs, the timed script and optional subtitles.

## Repository Structure

```text
dappfence-films/
├── production/
│   ├── users/           # Swap recording, incident timeline, warning and closing scenes
│   └── developers/      # Vite app, recording tools, workspace footage and both edits
├── social/              # Cut points, portrait framing and subtitle generation
├── audio/               # Stereo programs, dialogue and music with effects
├── scripts/             # English narration with cue times in seconds
├── subtitles/           # Nine English SRT files
├── assets/              # DappFence artwork, fonts and notices
├── docs/                # Production notes, edit index and review results
├── tools/               # Premiere Pro media handoff
├── VOICE.md             # Track downloads, pronunciation and recording direction
├── AGENTS.md            # Editing instructions for coding assistants
├── tests/               # Timing, media and source checks
├── BRAND.md             # Visual, motion and audio guidelines
└── Makefile
```

## Development

Use Python 3.12, FFmpeg with libx264 and AAC, ffprobe, Node.js 24, npm, and Chromium.
The [production guide](docs/PRODUCTION.md) explains which assets are editable and which
scenes use finished footage.

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
make test

# Build the three full-length films from the source projects.
make deps
make masters

# Render six social videos and regenerate all nine subtitle files.
make social
make test
```

If you already have the three [original MP4s](docs/EDITS.md), put them in `masters/` and
skip `make deps` and `make masters`. Social renders go to `build/`. Set `BROWSER` to the
path of your Chromium executable if it differs from `/usr/bin/chromium`.

## How It Works

1. The [Vite plugin](https://github.com/coinspect/dappfence/tree/main/packages/vite)
   runs after Vite writes the application files. It adds the runtime and signs the manifest.
2. The [manifest tools](https://github.com/coinspect/dappfence/tree/main/packages/manifest-tools)
   let you verify the signature and inspect the signer before deployment.
3. The [browser runtime](https://github.com/coinspect/dappfence/tree/main/packages/dappfence)
   checks protected files against the signed manifest. With blocking enabled, a mismatch
   stops the file and triggers a warning.

The films use [Coinspect’s local example](https://github.com/coinspect/dappfence/tree/main/packages/test-app)
for the warning. The Uniswap recording illustrates a familiar interface. The warning comes
from a separate application.

## Security Considerations

-   **First load.** The initial HTML and JavaScript must come from a trusted source.
-   **Signing keys.** Protect the signing key. Compare the reported signer with the public
    identity your team expects.
-   **Deployment.** Publish the files and manifest as one release. Use HTTPS outside local
    development.
-   **Scope.** A match tells you which frontend bytes the browser received. It cannot establish
    that a contract is safe or that a payment is the one a user intended.

[GitBodda](https://github.com/GitBodda) maintains this companion repository. For the
security software, current release status, and integration documentation, see
[coinspect/dappfence](https://github.com/coinspect/dappfence).

## License

The production code and technical documentation are available under the [MIT License](LICENSE).
See [Notices](NOTICE.md) for recordings, artwork, fonts, and third-party software.
