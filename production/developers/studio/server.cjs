const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  cp = require('child_process'),
  { once } = require('events')
const host = 'http://127.0.0.1:4554',
  wd = process.cwd() + '/harbor',
  files = [
    'index.html',
    'main.js',
    'style.css',
    'package.json',
    'vite.config.js',
    'dist/index.html',
    'dist/dappfence.js',
    'dist/integrity-manifest.json',
  ]
const cmds = [
  'node -v',
  'npm ls vite --depth=0',
  'npm install --save-exact @dappfence/vite@0.1.3 @dappfence/core@0.1.4',
  'npm ls --depth=0',
  'export DAPPFENCE_SECRET_KEY=$(openssl rand -hex 32)',
  'npm run build',
  'ls dist',
  'ls dist/assets',
  'npx dappfence-manifest verify dist/integrity-manifest.json',
  'wc -c dist/dappfence.js dist/integrity-manifest.json',
  'mkdir -p releases',
  'cp -R dist releases/001',
  'ls releases/001',
  'npm run preview -- --outDir releases/001',
  'git diff --stat -- main.js',
  'sha256sum main.js',
  'npm ls @dappfence/core @dappfence/vite --depth=0',
]
const checks = [
  [
    'Worker state',
    `const sw = navigator.serviceWorker
const reg = await sw.getRegistration()
return {
  active: reg.active?.state,
  controlling: !!sw.controller,
  script: new URL(sw.controller.scriptURL).pathname
}`,
  ],
  [
    'File counts',
    `const response = await fetch('/sw-api/status')
const report = await response.json()
return {
  status: response.status,
  ...report.stats
}`,
  ],
  [
    'Asset results',
    `const response = await fetch('/sw-api/status')
const report = await response.json()
return report.verificationResults.map(
  r => r.status + '   ' + r.fileKey
)`,
  ],
  [
    'Script hashes',
    `const response = await fetch('/sw-api/status')
const report = await response.json()
return report.verificationResults.find(
  r => r.fileKey.endsWith('.js')
    && r.fileKey.startsWith('/assets/')
)`,
  ],
]
module.exports = async function start(browser) {
  let view, serverChild, key, stub
  const env = {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    LANG: 'C.UTF-8',
    npm_config_color: 'false',
    npm_config_fund: 'false',
    npm_config_audit: 'false',
    npm_config_prefer_offline: 'true',
    npm_config_loglevel: 'error',
    npm_config_update_notifier: 'false',
  }
  const serve = http.createServer(async (req, res) => {
    const send = (x) => {
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify(x))
    }
    try {
      if (req.headers.host !== '127.0.0.1:4554') throw Error('host')
      const stat = {
        '/': 'studio/index.html',
        '/bundle.js': 'studio/bundle.js',
        '/mono.woff2': 'public/mono.woff2',
        '/Bricolage.ttf': 'public/Bricolage.ttf',
      }
      if (Object.hasOwn(stat, req.url)) {
        res.setHeader(
          'content-type',
          req.url === '/'
            ? 'text/html'
            : req.url === '/bundle.js'
              ? 'text/javascript'
              : 'application/octet-stream',
        )
        res.end(fs.readFileSync(stat[req.url]))
        return
      }
      if (req.url !== '/api' || req.method !== 'POST' || req.headers.origin !== host)
        throw Error('origin')
      let s = ''
      for await (const b of req) s += b
      const { name, task, text, cmd, check } = JSON.parse(s)
      if (task === 'list')
        return send({ names: files.filter((n) => fs.existsSync(wd + '/' + n)), checks })
      if (task === 'file' && files.includes(name))
        return send({ text: fs.readFileSync(wd + '/' + name, 'utf8') })
      if (task === 'save' && text.trim() === fs.readFileSync('complete.js', 'utf8').trim()) {
        fs.writeFileSync(wd + '/vite.config.js', text)
        return send({ result: 'Saved' })
      }
      if (task === 'launch') {
        await stub()
        return send({})
      }
      if (task === 'exec' && Number.isInteger(check)) {
        let result = await view.evaluate('(async()=>{' + checks[check][1] + '})()')
        console.log('CHECK', check, JSON.stringify(result))
        return send(result)
      }
      if (task === 'run' && cmds.includes(cmd)) {
        let out = ''
        if (cmd.startsWith('export ')) {
          key = cp.execFileSync('bash', ['-c', cmd + ' && printf %s "$DAPPFENCE_SECRET_KEY"'], {
            cwd: wd,
            env,
            encoding: 'utf8',
          })
          if (!/^[a-f0-9]{64}$/.test(key)) throw Error('key')
          return send({ lines: [] })
        }
        const child = cp.spawn('bash', ['-c', cmd], {
          cwd: wd,
          env: { ...env, ...(key && cmd === 'npm run build' ? { DAPPFENCE_SECRET_KEY: key } : {}) },
          detached: true,
        })
        child.stdout.on('data', (b) => (out += b))
        child.stderr.on('data', (b) => (out += b))
        if (cmd.startsWith('npm run preview')) {
          serverChild = child
          for (let j = 0; j < 95 && !out.includes('Local:'); j++)
            await new Promise((r) => setTimeout(r, 80))
          if (!out.includes('Local:')) throw Error('preview failed')
          out = out.split('➜')[0].trim()
        } else {
          let [rc] = await once(child, 'exit')
          console.log('shell', cmd, rc)
          if (rc) console.log(out)
        }
        const lines = out.replace(wd, '').trim().split('\n')
        console.log('OUTPUT', lines)
        return send({ lines })
      }
      throw Error('unrecognized input')
    } catch (e) {
      console.error(e.message)
      res.statusCode = 400
      send({ result: 'Check input', lines: [e.message] })
    }
  })
  serve.listen(4554, '127.0.0.1')
  await once(serve, 'listening')
  return {
    host,
    cmds,
    attach: (fn) => {
      stub = fn
    },
    target: (p) => (view = p),
    stop() {
      serve.close()
      if (serverChild)
        try {
          process.kill(-serverChild.pid, 'SIGTERM')
        } catch {}
    },
  }
}
