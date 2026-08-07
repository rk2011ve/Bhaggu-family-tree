import { useEffect, useState } from 'react'
import { Camera, Check, X } from 'lucide-react'

const emptyMember = { name: '', alternateName: '', birthDate: '', branch: '', phone: '', location: '', notes: '', photoUrl: '', spouseId: '', fatherId: '', motherId: '' }

export default function MemberForm({ member, members, onCancel, onSubmit }) {
  const [form, setForm] = useState(emptyMember)
  const [photoFile, setPhotoFile] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => setForm(member ? { ...emptyMember, ...member } : emptyMember), [member])
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))
  const choices = members.filter((item) => item.id !== member?.id)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try { await onSubmit({ ...form, id: member?.id || crypto.randomUUID() }, photoFile) } finally { setBusy(false) }
  }

  return (
    <section className="form-page">
      <div className="page-title"><div><p className="eyebrow">{member ? 'Suggest a correction' : 'Grow the tree'}</p><h2>{member ? `Edit ${member.name}` : 'Add family member'}</h2></div><button className="icon-button" onClick={onCancel} aria-label="Cancel"><X size={20} /></button></div>
      <div className="approval-callout"><Check size={19} /><p><strong>Reviewed before publishing</strong><br />An admin will check this change before the family sees it.</p></div>
      <form className="member-form" onSubmit={submit}>
        <label className="photo-picker">
          {form.photoUrl ? <img src={form.photoUrl} alt="Preview" /> : <span><Camera size={24} /> Add photo</span>}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (file) { setPhotoFile(file); setForm((current) => ({ ...current, photoUrl: URL.createObjectURL(file) })) } }} />
        </label>
        <div className="field-row"><label>Full name *<input required value={form.name} onChange={set('name')} placeholder="e.g. Rajesh" /></label><label>Optional / familiar name<input value={form.alternateName} onChange={set('alternateName')} placeholder="e.g. Guddu" /></label></div>
        <div className="field-row"><label>Date of birth<input type="date" value={form.birthDate} onChange={set('birthDate')} /></label><label>Family branch *<input required value={form.branch} onChange={set('branch')} placeholder="e.g. Ramdeen" /></label></div>
        <label>Location<input value={form.location} onChange={set('location')} placeholder="City, country" /></label>
        <label>Phone<input type="tel" value={form.phone} onChange={set('phone')} placeholder="+974 5550 0000" /></label>
        <div className="field-row">
          <label>Spouse<select value={form.spouseId || ''} onChange={set('spouseId')}><option value="">Not selected</option>{choices.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Father<select value={form.fatherId || ''} onChange={set('fatherId')}><option value="">Not selected</option>{choices.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        </div>
        <label>Mother<select value={form.motherId || ''} onChange={set('motherId')}><option value="">Not selected</option>{choices.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label>Short notes<textarea rows="4" value={form.notes} onChange={set('notes')} placeholder="A short memory, occupation, or detail…" maxLength="500" /><small>{form.notes.length}/500</small></label>
        <div className="form-actions"><button type="button" className="button ghost" onClick={onCancel}>Cancel</button><button className="button primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit for approval'}</button></div>
      </form>
    </section>
  )
}
