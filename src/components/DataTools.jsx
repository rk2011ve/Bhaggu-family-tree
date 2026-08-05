import { Download, FileJson, Upload } from 'lucide-react'

export default function DataTools({ members, isAdmin, onImport }) {
  function exportData() {
    const content = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), members }, null, 2)
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `kinfolk-family-${new Date().toISOString().slice(0, 10)}.json`; anchor.click(); URL.revokeObjectURL(url)
  }
  async function importFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const parsed = JSON.parse(await file.text())
    if (!Array.isArray(parsed.members) || parsed.members.some((person) => !person.id || !person.name)) throw new Error('This is not a valid Kinfolk family export.')
    await onImport(parsed.members)
    event.target.value = ''
  }
  return (
    <section className="data-page">
      <div className="section-heading"><div><p className="eyebrow">Keep a copy</p><h2>Family data</h2></div><FileJson size={27} /></div>
      <p className="page-copy">Export a complete backup of names, relationships, and details. Photos remain in secure storage and their links are included.</p>
      <div className="data-actions">
        <article><div className="tool-icon"><Download size={22} /></div><div><h3>Export JSON</h3><p>Download all {members.length} family records in one portable file.</p></div><button className="button secondary" onClick={exportData}>Download backup</button></article>
        <article className={!isAdmin ? 'disabled-card' : ''}><div className="tool-icon"><Upload size={22} /></div><div><h3>Import JSON</h3><p>{isAdmin ? 'Upload a Kinfolk backup. It will enter the approval queue.' : 'Only family admins can import a complete backup.'}</p></div><label className={`button secondary ${!isAdmin ? 'disabled' : ''}`}>Choose file<input type="file" accept="application/json,.json" disabled={!isAdmin} onChange={(event) => importFile(event).catch((error) => window.alert(error.message))} /></label></article>
      </div>
    </section>
  )
}
