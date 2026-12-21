# Contributing

For a caption fix, include the film, timestamp and phrase you heard. Edit the original cue
sheet in `scripts/Users.txt`, `scripts/Build.txt` or `scripts/Check.txt`. Run `make captions`
and `make test`. A single line can affect three subtitle files.

For a timing or framing change, include the first affected frame and describe what the viewer
should see while that line plays. Check the corresponding landscape and portrait exports.
Follow [BRAND.md](BRAND.md) for type, spacing, cursor movement and warning colors.

Use sample data in recordings. Keep personal browser profiles, signing keys, voice references,
models, and private project correspondence out of commits. Only include media you can share.

Film corrections belong here. For changes to the security software itself, see
[coinspect/dappfence](https://github.com/coinspect/dappfence).
