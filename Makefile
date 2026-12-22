PYTHON ?= python3
BROWSER ?= /usr/bin/chromium
.DEFAULT_GOAL := help
.PHONY: help
help:
	@printf '%s\n' 'make preview   Render the fingerprint scene with FFmpeg' \
		'make test      Check all nine scripts, audio mixes and captions' \
		'make stems     Recut dialogue and music for X and TikTok' \
		'make deps      Install the two Remotion packages with npm ci' \
		'make masters   Rebuild the three source films in masters/' \
		'make social    Create all six short edits from masters/'

.PHONY: social captions test audio stems x tiktok deps masters users developers
social: captions x tiktok
captions:
	$(PYTHON) social/captions.py
audio:
	$(PYTHON) social/prepare.py
stems:
	$(PYTHON) social/prepare.py --stems
x: audio
	$(PYTHON) social/render.py landscape
tiktok: audio
	$(PYTHON) social/render.py portrait
test:
	$(PYTHON) tests/check.py
deps:
	cd production/users && npm ci
	cd production/developers && npm ci
users:
	mkdir -p masters
	cp audio/DappFence-Users-Full-Promo.m4a production/users/public/program.m4a
	cd production/users && node_modules/.bin/remotion render index.tsx Users ../../masters/DappFence-Users-Full-Promo.mp4 --browser-executable=$(BROWSER) --concurrency=3 --crf=15 --audio-bitrate=224k --jpeg-quality=96 --overwrite
developers:
	mkdir -p masters
	cd production/developers && BROWSER=$(BROWSER) bash render.sh art 0-2841
	cd production/developers && $(PYTHON) play.py long && $(PYTHON) play.py short
masters: users developers

.PHONY: preview
preview:
	mkdir -p build
	ffmpeg -v error -y -ss 0.50 -i production/users/public/comparison.mp4 \
		-ss 50.20 -i audio/DappFence-Users-Full-Promo.m4a \
		-map 0:v:0 -map 1:a:0 -t 10.30 -vf scale=1280:720 \
		-c:v libx264 -threads 3 -preset veryfast -crf 18 -pix_fmt yuv420p \
		-c:a aac -b:a 192k -movflags +faststart build/fingerprints.mp4
