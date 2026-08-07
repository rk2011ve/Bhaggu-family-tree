import { supabase } from '../lib/supabase'
import { mapDbMember, toDbPayload } from '../lib/family'

function requireClient() {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

export async function requestEmailLogin(email) {
  const { error } = await requireClient().auth.signInWithOtp({ email })
  if (error) throw error
}

export async function verifyEmailOtp(email, token) {
  const client = requireClient()
  const { error: verifyError } = await client.auth.verifyOtp({ email, token, type: 'email' })
  if (verifyError) throw verifyError
  const { data, error: accessError } = await client.rpc('claim_family_access')
  if (accessError) {
    await client.auth.signOut()
    throw accessError
  }
  return data
}

export async function loadPublicFamily(slug = 'bhaggu-family-tree') {
  const { data, error } = await requireClient().rpc('get_public_family_tree', { family_slug: slug })
  if (error) throw error
  return data.map(mapDbMember)
}

export async function loginWithInvite(code) {
  const client = requireClient()
  const { data: sessionData, error: authError } = await client.auth.signInAnonymously()
  if (authError) throw authError
  const { data, error } = await client.rpc('redeem_invitation', { invitation_code: code })
  if (error) {
    await client.auth.signOut()
    throw error
  }
  return { user: sessionData.user, profile: data }
}

export async function loadFamily() {
  const client = requireClient()
  const [{ data: profile, error: profileError }, { data: members, error: membersError }] = await Promise.all([
    client.from('profiles').select('family_id, role, display_name').single(),
    client.from('family_members').select('*').eq('is_visible', true).order('birth_date')
  ])
  if (profileError) throw profileError
  if (membersError) throw membersError
  const mapped = await Promise.all(members.map(async (row) => {
    const member = mapDbMember(row)
    if (!row.photo_url) return member
    const { data } = await client.storage.from('family-photos').createSignedUrl(row.photo_url, 3600)
    return { ...member, photoUrl: data?.signedUrl || '' }
  }))
  return { profile, members: mapped }
}

export async function submitChange(member, changeType = 'add') {
  const { error } = await requireClient().from('change_requests').insert({
    member_id: changeType === 'edit' ? member.id : null,
    change_type: changeType,
    payload: toDbPayload(member)
  })
  if (error) throw error
}

export async function loadPendingChanges() {
  const { data, error } = await requireClient().from('change_requests').select('*').eq('status', 'pending').order('created_at')
  if (error) throw error
  return data
}

export async function reviewChange(requestId, approve) {
  const { error } = approve
    ? await requireClient().rpc('approve_change_request', { request_id: requestId })
    : await requireClient().rpc('reject_change_request', { request_id: requestId })
  if (error) throw error
}

export async function adminUpdateMember(memberId, changes) {
  const { error } = await requireClient().rpc('admin_update_member', { member_id: memberId, member_changes: changes })
  if (error) throw error
}

export async function adminDeleteMember(memberId) {
  const { error } = await requireClient().rpc('admin_delete_member', { member_id: memberId })
  if (error) throw error
}

export async function submitImport(members) {
  const { error } = await requireClient().from('change_requests').insert({ change_type: 'import', payload: { members: members.map(toDbPayload) } })
  if (error) throw error
}

export async function uploadPhoto(file, memberId) {
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const client = requireClient()
  const { data: profile, error: profileError } = await client.from('profiles').select('family_id').single()
  if (profileError) throw profileError
  const path = `${profile.family_id}/${memberId}/${crypto.randomUUID()}.${extension}`
  const { error } = await client.storage.from('family-photos').upload(path, file, { upsert: false })
  if (error) throw error
  const { data, error: signError } = await client.storage.from('family-photos').createSignedUrl(path, 3600)
  if (signError) throw signError
  return { photoPath: path, photoUrl: data.signedUrl }
}
