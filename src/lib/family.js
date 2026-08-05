export function getRelations(person, members) {
  if (!person) return { spouse: null, parents: [], children: [] }
  return {
    spouse: members.find((item) => item.id === person.spouseId) || null,
    parents: [person.fatherId, person.motherId].map((id) => members.find((item) => item.id === id)).filter(Boolean),
    children: members.filter((item) => item.fatherId === person.id || item.motherId === person.id)
  }
}

export function buildTree(members) {
  if (!members.length) return { name: 'Your family', attributes: {}, children: [] }
  const childIds = new Set(members.flatMap((person) => [person.fatherId, person.motherId]).filter(Boolean))
  const roots = members.filter((person) => !person.fatherId && !person.motherId && childIds.has(person.id))
  const primaryRoots = roots.filter((person) => !person.spouseId || person.id < person.spouseId)
  const makeNode = (person, visited = new Set()) => {
    if (visited.has(person.id)) return null
    const nextVisited = new Set(visited).add(person.id)
    const children = members
      .filter((child) => child.fatherId === person.id || child.motherId === person.id)
      .filter((child) => !child.spouseId || child.id < child.spouseId || !members.some((candidate) => candidate.id === child.spouseId && (candidate.fatherId === person.id || candidate.motherId === person.id)))
      .map((child) => makeNode(child, nextVisited)).filter(Boolean)
    return { name: person.name, memberId: person.id, branch: person.branch, spouse: members.find((item) => item.id === person.spouseId)?.name || '', children }
  }
  const nodes = primaryRoots.map((person) => makeNode(person)).filter(Boolean)
  return nodes.length === 1 ? nodes[0] : { name: 'Rahman Family', memberId: null, branch: '', spouse: '', children: nodes }
}

export function mapDbMember(row) {
  return {
    id: row.id, name: row.name, birthDate: row.birth_date || '', branch: row.branch || '', phone: row.phone || '',
    location: row.location || '', notes: row.notes || '', photoUrl: row.photo_url || '', photoPath: row.photo_url || '', spouseId: row.spouse_id,
    fatherId: row.father_id, motherId: row.mother_id
  }
}

export function toDbPayload(member) {
  return {
    id: member.id, name: member.name, birth_date: member.birthDate || null, branch: member.branch || null,
    phone: member.phone || null, location: member.location || null, notes: member.notes || null,
    photo_url: member.photoPath || (member.photoUrl?.startsWith('blob:') ? null : member.photoUrl) || null, spouse_id: member.spouseId || null, father_id: member.fatherId || null,
    mother_id: member.motherId || null
  }
}
