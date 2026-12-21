const { chromium } = require('../dappfence/node_modules/playwright'),
  { spawn } = require('child_process'),
  { once } = require('events'),
  fs = require('fs')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const mouse = spawn('python', ['native.py'], { stdio: ['pipe', 'pipe', 'inherit'] })
async function ptr(...args) {
  const done = once(mouse.stdout, 'data')
  mouse.stdin.write(args.join(' ') + '\n')
  await done
}
const start = require('./studio/server.cjs')
const origin = 'http://localhost:4173/index.html'
let ss,
  app,
  ide,
  b,
  record,
  zero,
  clip,
  marks = {}
const sec = () => +(Number(process.hrtime.bigint() - zero) / 1e9).toFixed(3)
const note = (k) => {
  if (record) {
    marks[k] = sec()
    console.log(clip, k, sec())
  }
}
async function go(x, y, t = 0.73, b = 12) {
  await ptr('move', x, y + 87, t, b)
}
async function click() {
  await ptr('click')
}
async function target(l, t = 0.78, f = 0.5) {
  const r = await l.boundingBox()
  if (!r) throw Error('missing')
  await go(r.x + r.width * f, r.y + r.height * 0.5, t, -14)
}
async function hit(l, t = 0.75, f = 0.5) {
  await target(l, t, f)
  await click()
  await sleep(190)
}
const menu = async (id) => hit(ide.locator('#' + id))
const file = async (id) => hit(ide.locator('[data-id="' + id + '"]'))
const check = async (i) => hit(ide.locator('[data-id="' + i + '"]'))
const shot = async (n, p = ide) => p.screenshot({ path: 'checks/' + n + '.png' })
async function run(i, dt = 55) {
  let command = ss.cmds[i]
  note('type' + i)
  await ide.keyboard.type(command, { delay: dt })
  await sleep(310)
  note('run' + i)
  await ide.keyboard.press('Enter')
  await sleep(170)
  await ide.locator('#command:enabled').waitFor({ timeout: 30000 })
  note('out' + i)
  await sleep(290)
}
async function highlight(text, x = 0.15, y = 0.93, d = 0.9) {
  let r = await ide.evaluate((t) => {
    for (const sel of ['.cm-line', '#output', '#expression', '.cmd', '.out', '.ok']) {
      const a = [...document.querySelectorAll(sel)].find(
        (e) => e.offsetWidth > 0 && e.textContent.includes(t),
      )
      if (!a) continue
      let chars = [],
        walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const x = walker.currentNode
        for (let k = 0; k < x.length; k++) chars.push([x, k])
      }
      let start = a.textContent.indexOf(t),
        range = document.createRange()
      range.setStart(...chars[start])
      let [el, i] = chars[start + t.length - 1]
      range.setEnd(el, i + 1)
      let r = range.getBoundingClientRect()
      return [r.x, r.y, r.width, r.height]
    }
  }, text)
  if (!r || r[1] < 75 || r[1] + r[3] > 907) {
    console.log('NO SELECTION', text, r)
    return
  }
  let [left, top, w, h] = r
  await go(left + x * w, top + h * 0.55, 0.68, 18)
  await ptr('down')
  await go(left + y * w, top + h * 0.55, d, 0)
  await ptr('up')
}
async function begin(n) {
  clip = n
  marks = {}
  record = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'x11grab',
      '-framerate',
      '45',
      '-draw_mouse',
      '1',
      '-video_size',
      '1596x900',
      '-i',
      ':95+0,87',
      '-an',
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-crf',
      '9',
      '-threads',
      '3',
      '-pix_fmt',
      'yuv444p',
      'raw/' + n + '.mp4',
    ],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  )
  zero = process.hrtime.bigint()
  await sleep(490)
}
async function end() {
  await sleep(700)
  note('end')
  const r = record
  record = null
  r.kill('SIGINT')
  await once(r, 'exit')
  fs.writeFileSync('raw/' + clip + '.json', JSON.stringify(marks))
  await sleep(120)
}
async function config() {
  await file('vite.config.js')
  await sleep(340)
  let cm = ide.locator('.cm-content')
  await hit(cm.locator('.cm-line').first())
  await ide.keyboard.press('End')
  await ide.keyboard.press('Enter')
  await ide.keyboard.type("import dappfence from '@dappfence/vite'", { delay: 65 })
  note('importDone')
  await sleep(650)
  await hit(cm.locator('.cm-line').filter({ hasText: 'plugins:' }))
  await ide.keyboard.press('End')
  await ide.keyboard.press('Enter')
  await sleep(200)
  await ide.keyboard.type('dappfence()', { delay: 110 })
  note('called')
  await sleep(850)
  await ide.keyboard.press('Control+s')
  await sleep(410)
  await shot('config')
  console.log(
    'config',
    JSON.stringify(await cm.innerText()),
    await ide.locator('#dirty').innerText(),
  )
  if ((await ide.locator('#dirty').innerText()) !== 'Saved') throw Error('configuration')
}
async function boot(job) {
  b = await chromium.launch({
    headless: false,
    executablePath: '/usr/bin/chromium',
    env: { ...process.env, DISPLAY: ':95' },
    args: [
      '--no-sandbox',
      '--window-position=0,0',
      '--window-size=1600,1000',
      '--disable-infobars',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
    ],
  })
  ss = await start(b)
  let ctx = await b.newContext({ viewport: null })
  ide = await ctx.newPage()
  ide.setDefaultTimeout(6400)
  ide.on('pageerror', (e) => console.error(e))
  await ide.goto(ss.host)
  await ide.locator('.cm-content').waitFor()
  await ide.evaluate(() => document.fonts.ready)
  ss.attach(async () => {
    app = await ctx.newPage()
    ss.target(app)
    app.on('response', (r) =>
      console.log('response', new URL(r.url()).pathname, r.status(), r.fromServiceWorker()),
    )
    await app.goto(origin)
    await app.bringToFront()
  })
  try {
    await job()
  } finally {
    if (record) await end()
    ss.stop()
    await b.close()
    mouse.stdin.end()
  }
}
