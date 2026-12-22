# Release review

Three approved English masters were matched to the delivery copies by MD5. Only the six platform cuts were edited. The table gives decoded frame counts and integrated stereo loudness for the social programs.

| Source | X / TikTok frames | Level | English cues per cut |
| --- | ---: | ---: | ---: |
| Users | 1,885 | −19.1 LUFS | 24 |
| Developer Walkthrough | 1,841 | −19.3 LUFS | 21 |
| Developer Quickstart | 1,597 | −19.0 LUFS | 17 |

Both versions of each cut use identical AAC audio. All six files passed a full FFmpeg decode, 30 fps and A/V duration checks. No black section of 100 ms, continuous one-second freeze or silence of one second below −45 dB was detected. Visual review sampled the actual exports, including title changes, workspace crops, closing cards and the Safe post. Listening checks sampled name pronunciation, edit points and technical language. Platform transcodes and overlays have not been tested on physical devices.

All nine SRTs have sequential cues, no overlap, at most two lines per cue and matching English script text. The full films use 29, 91 and 38 cues. Remotion stills tested both source projects. The platform renders used the approved masters. Rebuilding the original films from the separate source branch may change antialiasing, encoding and transitions. Only the supplied masters are the exact approved versions.

## Audio and editing handoff

All twelve FLACs decoded at 48 kHz. Each mono dialogue and stereo music pair spans
exactly 1,600 samples per picture frame. Six pairs cover nine edits. The stereo program
WAVs from `make audio` matched their earlier checksums after the stem export was added.
Spot listening covered the Users name edits and developer dialogue. See the
[restoration notes](../VOICE.md) for differences from the released sound.

The [handoff tool](../tools/handoff.py) ran on all nine MP4s. Each picture stream matched
the input video stream by SHA-256. Both WAV lengths and each SRT were checked. Import
inside Adobe Premiere Pro remains untested.

## Sources

- [DappFence](https://github.com/coinspect/dappfence) and the official local warning example
- [Uniswap](https://app.uniswap.org/swap)
- [FBI advisory on the Bybit theft](https://www.ic3.gov/PSA/2025/PSA250226)
- [Sygnia incident analysis](https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/)
- [Safe statement, February 26, 2025](https://x.com/safe/status/1894768522720350673)

The Safe shot is the existing approved film excerpt. It was not re-recorded for the platform cuts. The comparison illustrates the effect of changed frontend code. DappFence checks file integrity, not the intended destination of a payment.
