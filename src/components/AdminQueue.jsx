import { Check, Clock3, X } from 'lucide-react'

export default function AdminQueue({ requests, onReview }) {
  return (
    <section className="admin-page">
      <div className="section-heading"><div><p className="eyebrow">Admin review</p><h2>Pending changes</h2></div><span className="count-badge">{requests.length}</span></div>
      {!requests.length && <div className="empty-state"><Check size={30} /><h3>Everything is up to date</h3><p>New suggestions will appear here for approval.</p></div>}
      <div className="request-list">{requests.map((request) => {
        const payload = request.payload || request.member
        return <article className="request-card" key={request.id}><div className="request-top"><span className="request-type"><Clock3 size={15} /> {request.changeType || request.change_type}</span><small>{request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'Today'}</small></div><h3>{payload?.name || (request.changeType === 'import' || request.change_type === 'import' ? 'Full family import' : 'Family update')}</h3><p>{payload?.branch ? `${payload.branch} branch · ` : ''}Submitted by {request.submittedBy || 'a family member'}</p><div className="review-actions"><button className="button danger-ghost" onClick={() => onReview(request.id, false)}><X size={17} /> Reject</button><button className="button primary" onClick={() => onReview(request.id, true)}><Check size={17} /> Approve</button></div></article>
      })}</div>
    </section>
  )
}
