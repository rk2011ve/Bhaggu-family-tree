import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'

function Initials({ name }) { return <div className="avatar avatar-fallback">{name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div> }

export default function SearchView({ members, onSelect }) {
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const queryDigits = normalizedQuery.replace(/\D/g, '')
    return members.filter((person) => {
      const searchable = `${person.name} ${person.alternateName || ''} ${person.phone || ''} ${person.email || ''} ${person.branch}`.toLowerCase()
      const phoneDigits = String(person.phone || '').replace(/\D/g, '')
      return searchable.includes(normalizedQuery) || Boolean(queryDigits && phoneDigits.includes(queryDigits))
    })
  }, [members, query])
  const branches = [...new Set(members.map((person) => person.branch))].sort()
  return (
    <section className="search-page">
      <div className="section-heading"><div><p className="eyebrow">Find someone</p><h2>Family directory</h2></div><p>{members.length} members</p></div>
      <label className="search-box"><Search size={19} /><input autoFocus aria-label="Search family" placeholder="Search by name, mobile number, or email" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <div className="branch-chips"><button className={!query ? 'active' : ''} onClick={() => setQuery('')}>All</button>{branches.map((branch) => <button key={branch} onClick={() => setQuery(branch)}>{branch}</button>)}</div>
      <div className="member-list">
        {results.map((person) => <button className="member-row" key={person.id} onClick={() => onSelect(person.id)}><Initials name={person.name} /><span><strong>{person.name}{person.alternateName && <em> · {person.alternateName}</em>}</strong><small>{person.branch} branch · {person.location || 'Location not added'}</small></span><span aria-hidden="true">›</span></button>)}
        {!results.length && <div className="empty-state"><Search size={28} /><h3>No family members found</h3><p>Try a different name, mobile number, or email address.</p></div>}
      </div>
    </section>
  )
}
