import { useEffect, useMemo, useState } from 'react'
import { Check, CircleUserRound, Download, GitFork, Leaf, LogOut, Menu, Plus, Search, ShieldCheck, X } from 'lucide-react'
import AuthScreen from './components/AuthScreen'
import TreeView from './components/TreeView'
import SearchView from './components/SearchView'
import PersonSheet from './components/PersonSheet'
import MemberForm from './components/MemberForm'
import AdminQueue from './components/AdminQueue'
import DataTools from './components/DataTools'
import { DEMO_ADMIN_CODE, DEMO_INVITE_CODE, SAMPLE_FAMILY } from './data/sampleFamily'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import * as api from './services/familyService'

const demoRequests = []

export default function App() {
  const [user, setUser] = useState(() => isSupabaseConfigured ? null : { id: 'local-family', name: 'Family viewer', role: 'admin' })
  const [members, setMembers] = useState(SAMPLE_FAMILY)
  const [requests, setRequests] = useState(demoRequests)
  const [view, setView] = useState('tree')
  const [selectedId, setSelectedId] = useState(null)
  const [editing, setEditing] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const selected = useMemo(() => members.find((person) => person.id === selectedId) || null, [members, selectedId])
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) await hydrateRemote(data.session.user)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { if (!session) setUser(null) })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = setTimeout(() => setToast(''), 3600)
    return () => clearTimeout(timeout)
  }, [toast])

  async function hydrateRemote(authUser) {
    try {
      const result = await api.loadFamily()
      setUser({ id: authUser.id, name: result.profile.display_name || authUser.email || 'Family member', role: result.profile.role })
      setMembers(result.members)
      if (result.profile.role === 'admin') setRequests(await api.loadPendingChanges())
    } catch (error) { setToast(error.message) }
  }

  async function handleEmail(email) {
    if (!isSupabaseConfigured) { setUser({ id: 'demo-email', name: email.split('@')[0], role: 'member' }); return }
    await api.requestEmailLogin(email)
    return { message: 'Check your email for a secure sign-in link.' }
  }

  async function handleInvite(code) {
    if (!isSupabaseConfigured) {
      const normalized = code.toUpperCase()
      if (![DEMO_INVITE_CODE, DEMO_ADMIN_CODE].includes(normalized)) throw new Error('That invitation code was not recognized.')
      setUser({ id: 'demo-invite', name: normalized === DEMO_ADMIN_CODE ? 'Family Admin' : 'Family Guest', role: normalized === DEMO_ADMIN_CODE ? 'admin' : 'member' })
      return
    }
    const result = await api.loginWithInvite(code)
    await hydrateRemote(result.user)
  }

  function selectPerson(id) { setSelectedId(id) }

  async function submitMember(member, photoFile) {
    let proposed = member
    if (isSupabaseConfigured && photoFile) proposed = { ...member, ...(await api.uploadPhoto(photoFile, member.id)) }
    if (isSupabaseConfigured) await api.submitChange(proposed, editing ? 'edit' : 'add')
    else setRequests((current) => [...current, { id: crypto.randomUUID(), changeType: editing ? 'edit' : 'add', memberId: editing?.id, payload: proposed, submittedBy: user.name, createdAt: new Date().toISOString() }])
    setEditing(null); setView('tree'); setToast('Change submitted for admin approval.')
  }

  async function review(id, approve) {
    if (isSupabaseConfigured) {
      await api.reviewChange(id, approve)
      const fresh = await api.loadFamily(); setMembers(fresh.members); setRequests(await api.loadPendingChanges())
    } else {
      const request = requests.find((item) => item.id === id)
      if (approve && request?.changeType === 'add') setMembers((current) => [...current, request.payload])
      if (approve && request?.changeType === 'edit') setMembers((current) => current.map((person) => person.id === request.memberId ? request.payload : person))
      if (approve && request?.changeType === 'import') setMembers(request.payload.members)
      setRequests((current) => current.filter((item) => item.id !== id))
    }
    setToast(approve ? 'Change approved and published.' : 'Change rejected.')
  }

  async function importMembers(imported) {
    if (isSupabaseConfigured) await api.submitImport(imported)
    else setRequests((current) => [...current, { id: crypto.randomUUID(), changeType: 'import', payload: { members: imported }, submittedBy: user.name, createdAt: new Date().toISOString() }])
    setToast('Import submitted for approval.')
  }

  async function logout() { if (isSupabaseConfigured) await supabase.auth.signOut(); setUser(null); setView('tree'); setMenuOpen(false) }

  if (!user) return <AuthScreen configured={isSupabaseConfigured} onEmail={handleEmail} onInvite={handleInvite} />

  const nav = [
    { id: 'tree', label: 'Tree', icon: GitFork },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'add', label: 'Add', icon: Plus },
    ...(isAdmin ? [{ id: 'admin', label: 'Review', icon: ShieldCheck, count: requests.length }] : []),
    { id: 'data', label: 'Data', icon: Download }
  ]

  return (
    <div className="app-shell">
      <header className="app-header">
        <button className="brand" onClick={() => setView('tree')}><span className="brand-mark small"><Leaf size={19} /></span><span>Kinfolk</span></button>
        <nav className="desktop-nav">{nav.map(({ id, label, icon: Icon, count }) => <button key={id} className={view === id ? 'active' : ''} onClick={() => { setEditing(null); setView(id) }}><Icon size={17} />{label}{count > 0 && <span className="nav-count">{count}</span>}</button>)}</nav>
        <div className="user-menu-wrap"><button className="user-button" onClick={() => setMenuOpen((open) => !open)}><CircleUserRound size={20} /><span>{user.name}</span><Menu size={18} /></button>{menuOpen && <div className="user-menu"><p><strong>{user.name}</strong><small>{isAdmin ? 'Family admin' : 'Family member'}</small></p><button onClick={logout}><LogOut size={16} /> Sign out</button></div>}</div>
      </header>

      <main className="app-main">
        {view === 'tree' && <TreeView members={members} onSelect={selectPerson} />}
        {view === 'search' && <SearchView members={members} onSelect={selectPerson} />}
        {view === 'add' && <MemberForm member={editing} members={members} onCancel={() => { setEditing(null); setView('tree') }} onSubmit={submitMember} />}
        {view === 'admin' && isAdmin && <AdminQueue requests={requests} onReview={review} />}
        {view === 'data' && <DataTools members={members} isAdmin={isAdmin} onImport={importMembers} />}
      </main>

      <nav className="mobile-nav" aria-label="Main navigation">{nav.map(({ id, label, icon: Icon, count }) => <button key={id} className={view === id ? 'active' : ''} onClick={() => { setEditing(null); setView(id) }}><span><Icon size={21} />{count > 0 && <i>{count}</i>}</span><small>{label}</small></button>)}</nav>
      <PersonSheet person={selected} members={members} onClose={() => setSelectedId(null)} onSelect={selectPerson} onEdit={(person) => { setEditing(person); setSelectedId(null); setView('add') }} />
      {toast && <div className="toast" role="status"><Check size={18} />{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={16} /></button></div>}
    </div>
  )
}
