# DappFence films

How can someone trust the code behind a familiar interface? This project follows that question from a swap screen to the files a team signs and the checks a browser performs. It contains the English film edits produced for Coinspect Security, the demonstration app and the tools to make new cuts.

| Approved master | Length | Social edit | X + TikTok |
| --- | ---: | --- | ---: |
| [Users Full Promo](scripts/Users.txt) | 1:20 | Users · Spot a changed file and respond to a warning | 1:03 |
| [Developer Walkthrough](scripts/Build.txt) | 5:13 | Build · Follow a Vite release through signing | 1:01 |
| [Developer Quickstart](scripts/Check.txt) | 2:05 | Check · Confirm browser control and a hash match | 0:53 |

**Reading or listening?** Each [English script](scripts/) starts its cues in seconds. [SRTs](subtitles/) and [stereo mixes](audio/) have the same base names as their films. The abbreviated labels Build and Check identify two edits of the same developer integration.

## Make a cut

Use Python 3.12, FFmpeg with libx264 and AAC, ffprobe and GNU Make. The recorded pipeline ran on Debian 13. The source tree includes the camera media. If starting from the two archive sets, extract Editor and Takes into one directory.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
make test
```

If you have the three approved MP4s, copy them into a new masters/ folder with the names below. To generate the pictures from source instead, run **make deps** and **make masters** first with Node 24, npm and Chromium installed. See [Production](docs/PRODUCTION.md) for render settings, the approved Users inserts and how to switch to editable artwork.

```text
masters/DappFence-Users-Full-Promo.mp4
masters/DappFence-Developer-Walkthrough.mp4
masters/DappFence-Developer-Quickstart.mp4
```

```sh
make social
make test
```

The six MP4s appear under build/. To change one shot, edit [the frame ranges](social/cuts.json) and the corresponding [portrait layout](social/portrait.py). Then render just that pair.

```sh
make captions audio
python social/render.py landscape Build
python social/render.py portrait Build
```

## Find the source

- [Visual and audio direction](BRAND.md) covers layout, color, type, camera moves, speech and delivery.
- [Users](production/users/) contains the Remotion scenes, native pointer capture, timing maps and the three approved finishing inserts.
- [Developers](production/developers/) includes the Remotion graphics, original workspace takes, browser queries, frame timelines and [working Harbor project](production/developers/harbor/).
- [Reproduce the integration](production/developers/REPRODUCTION.md) walks through the recorded Vite build, signing and browser session.
- [Production notes](docs/PRODUCTION.md) explain the capture and the edit. [Review](docs/REVIEW.md) records checks, remaining limits and media references.

The project uses finished audio. No speaker model, cloning reference, voice profile or private credentials are included. To revise narration, supply an authorized new performance and update the timing. See [Notices](NOTICE.md) for reuse and dependencies.
