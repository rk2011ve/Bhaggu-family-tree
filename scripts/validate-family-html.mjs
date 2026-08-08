import { readFile } from 'node:fs/promises'
import { JSDOM, VirtualConsole } from 'jsdom'

const html = await readFile(new URL('../Bhaggu-Family-Tree.html', import.meta.url), 'utf8')
const checks = {
  doctype: html.startsWith('<!doctype html>'),
  embeddedMemberReferences: (html.match(/00000000-0000-4000-8000-/g) || []).length,
  hasExternalAssets: /<(script|link)[^>]+(src|href)=["']https?:/i.test(html),
  hasLoginScreen: /Welcome to Kinfolk|Family invitation code/.test(html),
  stickyHeader: html.includes('.top{position:sticky;top:0;z-index:50}') && html.includes('.tools{top:52px}'),
  profileBelowHeader: html.includes('.overlay{top:52px}.sheet{height:calc(100dvh - 52px)}'),
  bytes: Buffer.byteLength(html)
}

const browserErrors = []
const virtualConsole = new VirtualConsole()
virtualConsole.on('jsdomError', (error) => browserErrors.push(error.message))
const dom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole, url: 'https://family.local/' })
const publishedDom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole, url: 'https://rk2011ve.github.io/Bhaggu-family-tree/' })
checks.publishedPreviewControlsHidden = publishedDom.window.document.getElementById('open-login').hidden
  && publishedDom.window.document.getElementById('open-suggest').hidden
  && publishedDom.window.document.getElementById('open-review').hidden
const search = dom.window.document.getElementById('search')
checks.initialTreeCards = dom.window.document.querySelectorAll('[data-person]').length
checks.compactHeader = dom.window.document.querySelector('header .brand')?.textContent.includes('Bhaggu Family') || false
checks.initialGenerationSummary = dom.window.document.getElementById('generation-summary')?.getAttribute('aria-label') || ''
search.value = 'Guddu'
search.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
checks.aliasSearchResult = dom.window.document.querySelector('.result strong')?.textContent || ''
checks.graphHiddenDuringSearch = dom.window.document.getElementById('open-graph').hidden
dom.window.document.getElementById('home').click()
checks.homeConfirmationVisible = dom.window.document.getElementById('home-confirm').classList.contains('show')
dom.window.document.getElementById('stay-here').click()
checks.homeStayKeepsSearch = search.value === 'Guddu' && !dom.window.document.getElementById('home-confirm').classList.contains('show')
dom.window.document.getElementById('home').click()
dom.window.document.getElementById('confirm-home').click()
checks.homeReset = search.value === '' && dom.window.document.getElementById('view-title')?.textContent === 'Bhaggu branch'
checks.graphEntryHomeVisible = !dom.window.document.getElementById('open-graph').hidden
dom.window.document.getElementById('open-graph').click()
const allGraphNodes = dom.window.document.querySelectorAll('#graph-stage .graph-node').length
checks.graphViewWorking = dom.window.document.getElementById('graph-overlay').classList.contains('show') && allGraphNodes === 4
checks.graphBackgroundLocked = dom.window.document.body.classList.contains('page-locked')
checks.graphCardPanEnabled = !html.includes("if(e.target.closest('[data-person]'))return")
checks.graphTouchFallbackEnabled = html.includes("addEventListener('touchmove',graphTouchMove,{passive:false})")
checks.graphRootPinned = Boolean(dom.window.document.getElementById('graph-root-node')) && dom.window.document.querySelectorAll('.graph-root-link').length === 3
dom.window.document.querySelector('[data-graph-toggle="00000000-0000-4000-8000-000000000004"]')?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }))
const expandedGraphNodes = dom.window.document.querySelectorAll('#graph-stage .graph-node').length
checks.graphToggleWorking = expandedGraphNodes > allGraphNodes
dom.window.document.querySelector('[data-graph-branch="Ramphal"]')?.click()
const branchGraphNodes = dom.window.document.querySelectorAll('#graph-stage .graph-node').length
checks.graphBranchWorking = branchGraphNodes > 1 && branchGraphNodes < expandedGraphNodes
dom.window.document.getElementById('reset-graph').click()
checks.graphResetWorking = dom.window.document.querySelectorAll('#graph-stage .graph-node').length === allGraphNodes
  && dom.window.document.querySelector('[data-graph-branch="All"]')?.classList.contains('active')
dom.window.document.getElementById('fit-graph').click()
dom.window.document.getElementById('close-graph').click()
checks.graphReturnWorking = !dom.window.document.getElementById('graph-overlay').classList.contains('show') && dom.window.document.getElementById('view-title')?.textContent === 'Bhaggu branch'
checks.graphBackgroundUnlocked = !dom.window.document.body.classList.contains('page-locked')
dom.window.document.querySelector('[aria-label="View Bhaggu details"]')?.click()
checks.profileOwnsScroll = dom.window.document.getElementById('overlay').classList.contains('show') && dom.window.document.body.classList.contains('page-locked')
dom.window.document.getElementById('close').click()
checks.profileBackgroundUnlocked = !dom.window.document.body.classList.contains('page-locked')
checks.publicAccessWorking = !dom.window.document.getElementById('open-login').hidden && dom.window.document.getElementById('open-suggest').hidden && dom.window.document.getElementById('open-review').hidden
dom.window.document.getElementById('open-login').click()
dom.window.document.getElementById('login-email').value = 'member@example.com'
dom.window.document.getElementById('email-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
dom.window.document.getElementById('login-otp').value = '111111'
dom.window.document.getElementById('otp-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
checks.memberAccessWorking = !dom.window.document.getElementById('open-suggest').hidden && dom.window.document.getElementById('open-review').hidden && dom.window.document.getElementById('open-account').textContent === 'Member'
dom.window.document.getElementById('open-review').click()
checks.memberReviewBlocked = !dom.window.document.getElementById('review-overlay').classList.contains('show') && dom.window.document.getElementById('auth-overlay').classList.contains('show')
dom.window.document.getElementById('close-auth').click()
dom.window.document.getElementById('open-account').click()
dom.window.document.getElementById('sign-out').click()
dom.window.document.getElementById('open-login').click()
dom.window.document.getElementById('login-email').value = 'admin@example.com'
dom.window.document.getElementById('email-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
dom.window.document.getElementById('login-otp').value = '999999'
dom.window.document.getElementById('otp-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
checks.adminAccessWorking = !dom.window.document.getElementById('open-suggest').hidden && !dom.window.document.getElementById('open-review').hidden && dom.window.document.getElementById('open-account').textContent === 'Admin'
dom.window.document.getElementById('open-account').click()
dom.window.document.getElementById('home').click()
checks.accountHomeWorking = !dom.window.document.getElementById('auth-overlay').classList.contains('show') && dom.window.document.getElementById('view-title')?.textContent === 'Bhaggu branch'
dom.window.document.getElementById('open-suggest').click()
dom.window.document.getElementById('suggest-name').value = 'pENDING tEST cHILD'
dom.window.document.getElementById('suggest-phone').value = '+974 5550 0000'
dom.window.document.getElementById('suggest-email').value = 'pending@example.com'
dom.window.document.getElementById('suggestion-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
checks.submissionConfirmationVisible = dom.window.document.getElementById('submission-confirm').classList.contains('show')
checks.notSavedBeforeConfirmation = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-pending-suggestions') || '[]').length === 0
dom.window.document.getElementById('confirm-submission').click()
const pendingSuggestions = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-pending-suggestions') || '[]')
checks.pendingSuggestionSaved = pendingSuggestions.length === 1 && pendingSuggestions[0].status === 'pending' && pendingSuggestions[0].name === 'Pending Test Child'
checks.pendingSuggestionHidden = dom.window.document.querySelectorAll('#content [data-person]').length === 4 && !dom.window.document.getElementById('content').textContent.includes('Pending Test Child')
checks.pendingStatusVisible = dom.window.document.getElementById('suggest-status').classList.contains('show') && dom.window.getComputedStyle(dom.window.document.getElementById('suggest-status')).color === 'rgb(161, 63, 50)'
dom.window.document.getElementById('close-suggest').click()
dom.window.document.getElementById('open-suggest').click()
dom.window.document.getElementById('suggest-name').value = 'PENDING TEST CHILD'
dom.window.document.getElementById('suggest-phone').value = '+974 5550 0000'
dom.window.document.getElementById('suggest-email').value = 'pending@example.com'
dom.window.document.getElementById('suggestion-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
checks.duplicateBlocked = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-pending-suggestions') || '[]').length === 1 && !dom.window.document.getElementById('submission-confirm').classList.contains('show') && /already Pending/.test(dom.window.document.getElementById('suggest-status').textContent)
const suggestionType = dom.window.document.getElementById('suggest-type')
suggestionType.value = 'update_person'
suggestionType.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
checks.updateModeWorking = dom.window.document.getElementById('related-label').textContent === 'Family member' && dom.window.document.getElementById('name-label').textContent === 'Corrected full name (optional)' && !dom.window.document.getElementById('suggest-name').required
dom.window.document.getElementById('open-review').click()
checks.reviewPageVisible = dom.window.document.getElementById('review-overlay').classList.contains('show') && dom.window.document.getElementById('review-count').textContent === '1'
dom.window.document.querySelector('[data-modify]')?.click()
dom.window.document.getElementById('suggest-name').value = 'modified TEST child'
dom.window.document.getElementById('suggestion-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
dom.window.document.getElementById('confirm-submission').click()
const modifiedPending = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-pending-suggestions') || '[]')
checks.pendingModifyWorking = modifiedPending.length === 1 && modifiedPending[0].name === 'Modified Test Child'
dom.window.document.getElementById('open-review').click()
dom.window.document.querySelector('[data-approve]')?.click()
let approvedState = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-approved-state') || '{}')
const approvedChild = (approvedState.addedMembers || []).find((person) => person.name === 'Modified Test Child')
checks.approvalWorking = Boolean(approvedChild) && dom.window.document.getElementById('content').textContent.includes('Modified Test Child') && dom.window.document.getElementById('review-count').textContent === '0'
dom.window.document.getElementById('manage-person').value = approvedChild?.id || ''
dom.window.document.getElementById('edit-member').click()
dom.window.document.getElementById('manage-name').value = 'ADMIN modified CHILD'
dom.window.document.getElementById('manage-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
approvedState = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-approved-state') || '{}')
checks.adminModifyWorking = approvedState.updates?.[approvedChild?.id]?.name === 'Admin Modified Child' && dom.window.document.getElementById('content').textContent.includes('Admin Modified Child')
dom.window.document.getElementById('manage-person').value = approvedChild?.id || ''
dom.window.document.getElementById('delete-member').click()
checks.deleteConfirmationVisible = dom.window.document.getElementById('delete-confirm').classList.contains('show')
dom.window.document.getElementById('continue-delete').click()
checks.doubleDeleteConfirmationWorking = !dom.window.document.getElementById('delete-confirm').classList.contains('show') && dom.window.document.getElementById('delete-final-confirm').classList.contains('show') && dom.window.document.getElementById('delete-confirm').classList.contains('delete-warning') && dom.window.document.getElementById('delete-final-confirm').classList.contains('delete-danger')
dom.window.document.getElementById('confirm-delete').click()
approvedState = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-approved-state') || '{}')
checks.adminDeleteWorking = !(approvedState.addedMembers || []).some((person) => person.id === approvedChild?.id) && !dom.window.document.getElementById('content').textContent.includes('Admin Modified Child')
dom.window.document.getElementById('manage-person').value = '00000000-0000-4000-8000-000000000001'
dom.window.document.getElementById('delete-member').click()
checks.protectedDeleteWorking = !dom.window.document.getElementById('delete-confirm').classList.contains('show') && /founder cannot be deleted/.test(dom.window.document.getElementById('manage-status').textContent)
const generationSevenOption = [...dom.window.document.getElementById('manage-person').options].find((option) => option.textContent.startsWith('Rudra Verma ·'))
checks.generationShownInAdmin = generationSevenOption?.textContent.includes('Generation 7') || false
dom.window.document.getElementById('manage-person').value = generationSevenOption?.value || ''
dom.window.document.getElementById('delete-member').click()
dom.window.document.getElementById('continue-delete').click()
dom.window.document.getElementById('confirm-delete').click()
approvedState = JSON.parse(dom.window.localStorage.getItem('bhaggu-family-approved-state') || '{}')
checks.generationSevenDeleteWorking = (approvedState.deletedIds || []).includes(generationSevenOption?.value)
dom.window.document.getElementById('close-review').click()
dom.window.document.getElementById('open-suggest').click()
suggestionType.value = 'add_child'
suggestionType.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
dom.window.document.getElementById('suggest-name').value = 'Rejected Test Child'
dom.window.document.getElementById('suggestion-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
dom.window.document.getElementById('confirm-submission').click()
dom.window.document.getElementById('open-review').click()
dom.window.document.querySelector('[data-reject]')?.click()
checks.rejectionWorking = dom.window.document.getElementById('review-count').textContent === '0' && !dom.window.document.getElementById('content').textContent.includes('Rejected Test Child') && !(approvedState.addedMembers || []).some((person) => person.name === 'Rejected Test Child')
checks.browserErrors = browserErrors

console.log(checks)

if (!checks.doctype || checks.embeddedMemberReferences < 95 || !checks.compactHeader || !checks.stickyHeader || !checks.profileBelowHeader || !/^Generation 1 · 1 person family-wide$/.test(checks.initialGenerationSummary) || checks.hasExternalAssets || checks.hasLoginScreen || checks.initialTreeCards !== 4 || !checks.aliasSearchResult.includes('Guddu') || !checks.graphHiddenDuringSearch || !checks.homeConfirmationVisible || !checks.homeStayKeepsSearch || !checks.homeReset || !checks.graphEntryHomeVisible || !checks.graphViewWorking || !checks.graphBackgroundLocked || !checks.graphCardPanEnabled || !checks.graphTouchFallbackEnabled || !checks.graphRootPinned || !checks.graphToggleWorking || !checks.graphBranchWorking || !checks.graphReturnWorking || !checks.graphBackgroundUnlocked || !checks.profileOwnsScroll || !checks.profileBackgroundUnlocked || !checks.publicAccessWorking || !checks.memberAccessWorking || !checks.memberReviewBlocked || !checks.adminAccessWorking || !checks.accountHomeWorking || !checks.submissionConfirmationVisible || !checks.notSavedBeforeConfirmation || !checks.pendingSuggestionSaved || !checks.pendingSuggestionHidden || !checks.pendingStatusVisible || !checks.duplicateBlocked || !checks.updateModeWorking || !checks.reviewPageVisible || !checks.pendingModifyWorking || !checks.approvalWorking || !checks.adminModifyWorking || !checks.deleteConfirmationVisible || !checks.doubleDeleteConfirmationWorking || !checks.adminDeleteWorking || !checks.protectedDeleteWorking || !checks.generationShownInAdmin || !checks.generationSevenDeleteWorking || !checks.rejectionWorking || checks.browserErrors.length) {
  throw new Error('Standalone family HTML validation failed')
}

dom.window.close()
