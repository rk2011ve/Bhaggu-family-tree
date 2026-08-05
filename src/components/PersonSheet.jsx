import { CalendarDays, MapPin, Phone, Users, X, Pencil } from 'lucide-react'
import { getRelations } from '../lib/family'

function Avatar({ person, large = false }) {
  const initials = person.name.split(' ').map((part) => part[0]).slice(0, 2).join('')
  return person.photoUrl
    ? <img className={`avatar ${large ? 'large' : ''}`} src={person.photoUrl} alt={person.name} />
    : <div className={`avatar avatar-fallback ${large ? 'large' : ''}`}>{initials}</div>
}

export default function PersonSheet({ person, members, onClose, onEdit, onSelect }) {
  if (!person) return null
  const { spouse, parents, children } = getRelations(person, members)
  const birthday = person.birthDate ? new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(person.birthDate)) : 'Not added'
  const relationRows = [
    ['Spouse', spouse ? [spouse] : []],
    ['Parents', parents],
    ['Children', children]
  ]
  return (
    <div className="sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="person-sheet" role="dialog" aria-modal="true" aria-label={`${person.name} profile`}>
        <div className="sheet-handle" />
        <button className="sheet-close" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <div className="profile-header">
          <Avatar person={person} large />
          <div><span className="branch-pill">{person.branch} branch</span><h2>{person.name}</h2>{person.alternateName && <p className="alternate-name">Also known as {person.alternateName}</p>}<p>{person.location}</p></div>
        </div>
        <div className="detail-grid">
          <div><CalendarDays size={18} /><span><small>Date of birth</small>{birthday}</span></div>
          <div><Phone size={18} /><span><small>Phone</small>{person.phone || 'Not added'}</span></div>
          <div><MapPin size={18} /><span><small>Location</small>{person.location || 'Not added'}</span></div>
        </div>
        <div className="relations">
          <h3><Users size={18} /> Family</h3>
          {relationRows.map(([label, people]) => (
            <div className="relation-row" key={label}><span>{label}</span><div>{people.length ? people.map((related) => <button key={related.id} onClick={() => onSelect(related.id)}>{related.name}</button>) : <em>Not added</em>}</div></div>
          ))}
        </div>
        {person.notes && <div className="notes"><h3>About {person.name.split(' ')[0]}</h3><p>{person.notes}</p></div>}
        <button className="button secondary full" onClick={() => onEdit(person)}><Pencil size={17} /> Suggest an edit</button>
      </aside>
    </div>
  )
}
