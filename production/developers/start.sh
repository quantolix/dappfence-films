set -e
mkdir -p "$1"
cp app/{main.js,index.html,style.css,Bricolage.ttf} "$1/"
cp initial.json "$1/package.json"
cp initial-lock.json "$1/package-lock.json"
cat > "$1/vite.config.js" <<'JS'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
  ]
})
JS
cd "$1"
npm ci --no-audit --no-fund --loglevel=error
