PYTHON ?= python3
BROWSER ?= /usr/bin/chromium
.PHONY: social captions test audio x tiktok deps masters users developers
social: captions x tiktok
captions:
	$(PYTHON) social/captions.py
audio:
	$(PYTHON) social/prepare.py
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
