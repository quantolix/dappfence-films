import { EditorView, lineNumbers, highlightActiveLine, keymap } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { syntaxHighlighting, HighlightStyle } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
const $ = (id) => document.getElementById(id)
const api = async (task, data = {}) => {
  const r = await fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task, ...data }),
  })
  return r.json()
}
let editor,
  name = 'main.js',
  menu = 'files',
  info,
  check = 0
const style = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [t.keyword, t.operator, t.modifier], color: '#7952b3' },
    { tag: [t.propertyName, t.tagName, t.attributeName], color: '#075796' },
    { tag: [t.string, t.attributeValue], color: '#00806b' },
    { tag: [t.number, t.bool, t.atom], color: '#ac5b1d' },
    { tag: t.comment, color: '#476e7f' },
  ]),
)
function showActive(n) {
  for (let b of $('list').querySelectorAll('button'))
    b.classList.toggle('on', b.dataset.id === String(n))
}
async function openFile(n) {
  name = n
  showActive(n)
  let { text } = await api('file', { name: n })
  if (editor) editor.destroy()
  $('path').textContent = 'harbor / ' + n.replaceAll('/', ' / ')
  $('dirty').textContent = n.startsWith('dist/') ? 'Build output' : ''
  const lang = n.endsWith('html')
    ? html
    : n.endsWith('json')
      ? json
      : n.endsWith('css')
        ? css
        : javascript
  editor = new EditorView({
    parent: $('edit'),
    doc: text,
    extensions: [
      lineNumbers(),
      history(),
      highlightActiveLine(),
      lang(),
      style,
      EditorView.lineWrapping,
      EditorState.readOnly.of(n !== 'vite.config.js'),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) $('dirty').textContent = 'Unsaved'
      }),
      keymap.of([
        {
          key: 'Mod-s',
          run: () => {
            save()
            return true
          },
        },
        ...historyKeymap,
        ...defaultKeymap,
      ]),
    ],
  })
}
async function save() {
  if (name === 'vite.config.js')
    $('dirty').textContent = (await api('save', { text: editor.state.doc.toString() })).result
}
function selectCheck(i) {
  check = i
  showActive(i)
  $('path').textContent = 'Harbor / ' + info.checks[i][0]
  $('dirty').textContent = 'Live browser session'
  $('expression').textContent = info.checks[i][1]
  $('output').textContent = ''
  $('light').textContent = 'Browser response'
}
$('execute').onclick = async () => {
  let r = await api('exec', { check })
  $('output').textContent = JSON.stringify(r, null, 2)
  $('inspector').scrollTop = 0
}
async function open(m) {
  menu = m
  for (let tab of ['files', 'terminal', 'inspect']) $(tab).classList.toggle('on', tab === m)
  $('app').hidden = m === 'terminal'
  $('term').hidden = m !== 'terminal'
  $('edit').hidden = m !== 'files'
  $('inspector').hidden = m !== 'inspect'
  if (m === 'terminal') {
    $('command').focus()
    return
  }
  info = await api('list')
  $('list').innerHTML = m === 'files' ? '<p>Project</p>' : '<p>Read-only checks</p>'
  function button(label, id, icon, cb) {
    let b = document.createElement('button')
    b.dataset.id = id
    b.innerHTML = '<span>' + icon + '</span>'
    b.append(label)
    b.onclick = cb
    $('list').append(b)
  }
  if (m === 'inspect') {
    info.checks.forEach(([label], i) => button(label, i, '0' + (i + 1), () => selectCheck(i)))
    selectCheck(check)
    return
  }
  for (let f of info.names) {
    if (f === 'dist/index.html')
      $('list').insertAdjacentHTML('beforeend', '<div class="head">dist /</div>')
    let label = f.replace(/^dist\//, '')
    button(
      label,
      f,
      f.endsWith('html') ? '&lt;&gt;' : f.endsWith('json') ? '{}' : f.endsWith('css') ? '#' : 'JS',
      () => openFile(f),
    )
  }
  await openFile(name)
}
for (let tab of ['files', 'terminal', 'inspect']) $(tab).onclick = () => open(tab)
$('launch').onclick = () => api('launch')
$('clear').onclick = () => {
  $('history').innerHTML = ''
  $('command').focus()
}
function scroll() {
  $('shell').scrollTop = $('shell').scrollHeight
}
$('command').onkeydown = async (e) => {
  if (e.key !== 'Enter') return
  let cmd = e.target.value
  e.target.value = ''
  e.target.disabled = true
  let h = document.createElement('div')
  h.className = 'cmd'
  h.innerHTML = '<b>$</b>'
  h.append(cmd)
  $('history').append(h)
  scroll()
  let { lines } = await api('run', { cmd })
  for (let s of lines) {
    let d = document.createElement('div')
    d.className = s.match(/^DappFence|^✓|^added/) ? 'ok' : 'out'
    d.textContent = s || ' '
    $('history').append(d)
    scroll()
  }
  e.target.disabled = false
  e.target.focus()
  scroll()
}
$('term').onclick = (e) => {
  if (e.target === $('term')) $('command').focus()
}
open(menu)
