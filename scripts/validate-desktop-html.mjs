import { readFile } from 'node:fs/promises'
import { JSDOM, VirtualConsole } from 'jsdom'

const html = await readFile(new URL('../desktop-web/index.html', import.meta.url), 'utf8')
const browserErrors = []
const virtualConsole = new VirtualConsole()
virtualConsole.on('jsdomError', (error) => browserErrors.push(error.message))

const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  virtualConsole,
  url: 'https://desktop-family.local/',
  beforeParse(window) {
    window.requestAnimationFrame = (callback) => callback()
  },
})

const { document, Event, MouseEvent } = dom.window
const checks = {
  doctype: html.startsWith('<!doctype html>'),
  embeddedPeople: (html.match(/00000000-0000-4000-8000-/g) || []).length,
  externalAssets: /<(script|link)[^>]+(src|href)=["']https?:/i.test(html),
  initialNodes: document.querySelectorAll('.node').length,
  initialToggles: document.querySelectorAll('.toggle').length,
}

const branch = document.getElementById('branch')
branch.value = 'Ramdeen'
branch.dispatchEvent(new Event('change', { bubbles: true }))
checks.ramDeenNodes = document.querySelectorAll('.node').length

const search = document.getElementById('search')
search.value = 'Guddu'
search.dispatchEvent(new Event('input', { bubbles: true }))
checks.aliasResult = document.querySelector('[data-result] strong')?.textContent || ''
document.querySelector('[data-result]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
checks.profileName = document.querySelector('.profile h2')?.textContent || ''
checks.profileChildren = [...document.querySelectorAll('.family [data-related]')].map((node) => node.textContent)
document.getElementById('suggest')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
checks.editPanelVisible = document.getElementById('edit-panel')?.classList.contains('show') || false
checks.browserErrors = browserErrors

console.log(checks)

if (
  !checks.doctype ||
  checks.embeddedPeople < 95 ||
  !html.includes('95 people, 7 generations') ||
  checks.externalAssets ||
  checks.initialNodes !== 4 ||
  checks.initialToggles !== 4 ||
  checks.ramDeenNodes < 7 ||
  !checks.aliasResult.includes('Guddu') ||
  checks.profileName !== 'Rajesh' ||
  !checks.profileChildren.includes('Rudra Verma') ||
  !checks.profileChildren.includes('Vivaan Verma') ||
  !checks.editPanelVisible ||
  checks.browserErrors.length
) {
  throw new Error('Desktop family tree validation failed')
}

dom.window.close()
