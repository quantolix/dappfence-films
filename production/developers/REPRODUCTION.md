# Reproduce the recorded integration

This is the Harbor transfer builder created for these films. It validates a whole USDC amount and encodes an ERC-20 transfer for review using sample addresses and six decimals. The fixture only constructs calldata. It never connects to a wallet or broadcasts. The app is ordinary HTML, CSS and JavaScript with a static Vite build. The original and integrated main.js have the same SHA-256 value of 0bb43ec6f24cd4b94ef2b2e0c579e1ec73c34f27b3887430cf31333413577f41.

Project source was inspected at https://github.com/coinspect/dappfence/tree/34f3f6ad819354bb84ca0ea0ab91a4b86784293d. The film executes npm releases @dappfence/vite 0.1.3, @dappfence/core 0.1.4 and @dappfence/manifest-tools 0.1.3 with Vite 7.3.8. Use Node 24.22.3 and npm 11.19.1. Use a new directory, leaving the recorded harbor archive intact.

```sh
bash start.sh new-harbor
cd new-harbor
node -v
npm ls vite --depth=0
npm install --save-exact @dappfence/vite@0.1.3 @dappfence/core@0.1.4
npm ls --depth=0
cp ../complete.js vite.config.js
export DAPPFENCE_SECRET_KEY=$(openssl rand -hex 32)
npm run build
unset DAPPFENCE_SECRET_KEY
ls dist
ls dist/assets
npx dappfence-manifest verify dist/integrity-manifest.json
wc -c dist/dappfence.js dist/integrity-manifest.json
mkdir -p releases
cp -R dist releases/001
ls releases/001
npm run preview -- --outDir releases/001
```

The edited config imports the plugin default and calls dappfence() last. The generated key is disposable. Avoid shell tracing. Use a protected signing mechanism with an independently trusted public identity for subsequent releases. Rebuilding changes the signer and time. The build injects the runtime, signature scheme, expected identity and manifest path in dist/index.html. Compare the public identity against an independently trusted release key. The CLI verifies a signature and reports its signer. It cannot establish who owns that signer.

Open http://localhost:4173/index.html in a fresh profile. Wait for navigator.serviceWorker.ready and reload once. Use the same explicit path shown here. Inspect the controlling worker, then request /sw-api/status from the controlled tab. The actual async browser queries are in studio/server.cjs. Each body can be evaluated via an async function. Additional requests, navigations, caching and worker restarts can affect counts. The recorded first reload produced five trusted paths, five verifications and zero blocks. The displayed script hash matched its manifest entry. Browser-control checks must precede the file checks.

Capture used a Linux cloud desktop on Debian 13 x86-64, Chromium 156.0.8078.79, Playwright 1.60.0, Xvfb display 95 at 1600 × 1000, XTest pointer input, and FFmpeg 7.1.5 x11grab at 45 fps. There was no physical device recording. A custom CodeMirror workspace serves real files, runs an allowlist of real child processes and evaluates read-only queries in the actual preview target. Shell output arrives in batches. The key stays in the helper process and is passed only to the build. Browser chrome, absolute working directory and preview address are omitted. The selected package, build, signature and status outputs come directly from execution. The capture is scripted and edited for time.

For a repeat recording use a fresh copy with no existing harbor directory and free ports 4173 and 4554. Install the studio dependencies from its lockfile, make Playwright available at the path in base.cjs, and run the following with Xvfb and libXtst installed. The regenerated file hashes can differ if the toolchain or sample changes. Update hash selections in take2 accordingly. Regenerate label artwork and review the results before using the new recording.

```sh
(cd studio && npm ci && node_modules/.bin/esbuild ui.js --bundle --outfile=bundle.js)
Xvfb :95 -screen 0 1600x1000x24 -ac -nolisten tcp &
mkdir -p raw checks
bash start.sh harbor
cat base.cjs take2 > capture.cjs
node capture.cjs >record.log 2>&1
```

The deployment example stages one complete release and serves it privately. There was no public deployment. Use HTTPS on remote hosts, audit service worker registration and CSP, protect the build and the first load, and roll out the matching files as a unit. Browser verification consumes resources. The measured bytes are uncompressed file sizes for this build only. No timing benchmark or guarantee about app logic, contracts or API truthfulness is implied.
