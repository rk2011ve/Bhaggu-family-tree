import { readFile } from 'node:fs/promises'
import { JSDOM, VirtualConsole } from 'jsdom'

const html = await readFile(new URL('../Bhaggu-Family-Tree.html', import.meta.url), 'utf8')
const checks = {
  doctype: html.startsWith('<!doctype html>'),
  embeddedMemberReferences: (html.match(/00000000-0000-4000-8000-/g) || []).length,
  hasExternalAssets: /<(script|link)[^>]+(src|href)=["']https?:/i.test(html),
  hasLoginScreen: /Welcome to Kinfolk|Family invitation code/.test(html),
  bytes: Buffer.byteLength(html)
}

const browserErrors = []
const virtualConsole = new VirtualConsole()
virtualConsole.on('jsdomError', (error) => browserErrors.push(error.message))
const dom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole, url: 'https://family.local/' })
const search = dom.window.document.getElementById('search')
checks.initialTreeCards = dom.window.document.querySelectorAll('[data-person]').length
search.value = 'Guddu'
search.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
checks.aliasSearchResult = dom.window.document.querySelector('.result strong')?.textContent || ''
checks.browserErrors = browserErrors

console.log(checks)

if (!checks.doctype || checks.embeddedMemberReferences < 92 || !html.includes('92 people') || !html.includes('7 generations') || checks.hasExternalAssets || checks.hasLoginScreen || checks.initialTreeCards !== 4 || !checks.aliasSearchResult.includes('Guddu') || checks.browserErrors.length) {
  throw new Error('Standalone family HTML validation failed')
}

dom.window.close()
