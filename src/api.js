// Tiny Supabase client (REST + Auth over fetch, no SDK, no dependencies).
// The anon key is meant to be public. What protects the data is Row Level Security (see supabase/schema.sql).
const URL_ = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const configured = Boolean(URL_ && KEY)

const json = { 'Content-Type': 'application/json', apikey: KEY }

async function check(r) {
  if (r.ok) return r
  let msg = `Request failed (${r.status})`
  try { const b = await r.json(); msg = b.error_description || b.msg || b.message || msg } catch { /* ignore */ }
  const e = new Error(msg); e.status = r.status; throw e
}

/** Public read of all content rows -> { profile, projects, ... } */
export async function fetchContent() {
  const r = await check(await fetch(`${URL_}/rest/v1/site_content?select=id,data`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }))
  const rows = await r.json()
  return Object.fromEntries(rows.map((x) => [x.id, x.data]))
}

const toSession = (b) => ({
  access_token: b.access_token,
  refresh_token: b.refresh_token,
  expires_at: Date.now() + (b.expires_in || 3600) * 1000,
  email: b.user?.email || '',
})

export async function signIn(email, password) {
  const r = await check(await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: json, body: JSON.stringify({ email, password }) }))
  return toSession(await r.json())
}

export async function refreshSession(refresh_token) {
  const r = await check(await fetch(`${URL_}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: json, body: JSON.stringify({ refresh_token }) }))
  return toSession(await r.json())
}

export async function signOut(token) {
  try { await fetch(`${URL_}/auth/v1/logout`, { method: 'POST', headers: { ...json, Authorization: `Bearer ${token}` } }) } catch { /* ignore */ }
}

/** Insert or update one content row. Needs an admin session (RLS rejects anyone else). */
export async function saveContent(id, data, token) {
  await check(await fetch(`${URL_}/rest/v1/site_content?on_conflict=id`, {
    method: 'POST',
    headers: { ...json, Authorization: `Bearer ${token}`, Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id, data, updated_at: new Date().toISOString() }),
  }))
}
