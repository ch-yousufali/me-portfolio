import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as d from './data.js'
import { configured, fetchContent } from './api.js'

export const DEFAULTS = {
  profile: { ...d.profile, roles: d.roles },
  about: d.about,
  projects: d.projects,
  hackathons: d.hackathons,
  openSource: d.openSource,
  theses: d.theses,
  skills: d.skills,
}
export const KEYS = Object.keys(DEFAULTS)

// Only these link schemes are allowed from the database (blocks javascript: and data: links).
const OK = /^(https?:\/\/|mailto:|#)/i
export const cleanUrl = (u) => (typeof u === 'string' && OK.test(u.trim()) ? u.trim() : '')

const arr = (v) => (Array.isArray(v) ? v : [])
const str = (v) => (typeof v === 'string' ? v : '')

function sanitize(c) {
  const links = (a) => arr(a).map((x) => ({ ...x, href: cleanUrl(x.href) || undefined, live: cleanUrl(x.live) || undefined, stack: arr(x.stack).map(str), tags: arr(x.tags).map(str) }))
  const l = c.profile.links || {}
  return {
    ...c,
    profile: { ...c.profile, handles: Object.fromEntries(Object.entries(c.profile.handles || {}).map(([k, v]) => [k, str(v).slice(0, 60)])), roles: arr(c.profile.roles).map(str).filter(Boolean), links: Object.fromEntries(Object.entries(l).map(([k, v]) => [k, cleanUrl(v)])) },
    projects: links(c.projects),
    hackathons: links(c.hackathons),
    openSource: links(c.openSource),
    theses: links(c.theses).map((t) => ({ ...t, slug: str(t.slug), body: str(t.body), summary: str(t.summary), note: str(t.note) })),
    skills: arr(c.skills).map((s) => ({ group: str(s.group), items: arr(s.items).map(str) })),
  }
}

export function merge(rows = {}) {
  const out = { ...DEFAULTS }
  for (const k of KEYS) if (rows[k] != null) out[k] = rows[k]
  if (rows.profile) out.profile = { ...DEFAULTS.profile, ...rows.profile, links: { ...DEFAULTS.profile.links, ...(rows.profile.links || {}) }, handles: { ...DEFAULTS.profile.handles, ...(rows.profile.handles || {}) } }
  if (rows.about) out.about = { ...DEFAULTS.about, ...rows.about }
  return sanitize(out)
}

export function socialsOf(p) {
  const l = p.links || {}
  return [['GitHub', l.github], ['LinkedIn', l.linkedin], ['X', l.x], ['Instagram (Dev)', l.instagramDev], ['Instagram (Games)', l.instagramGames], ['YouTube', l.youtube]]
    .filter(([, h]) => h)
    .map(([label, href]) => ({ label, href }))
}

const CACHE = 'pf-content-v1'
const Ctx = createContext(null)

export function ContentProvider({ children }) {
  const [rows, setRows] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CACHE) || '{}') } catch { return {} }
  })
  const reload = useCallback(async () => {
    if (!configured) return
    try {
      const fresh = await fetchContent()
      setRows(fresh)
      try { localStorage.setItem(CACHE, JSON.stringify(fresh)) } catch { /* private mode */ }
    } catch { /* offline: keep what we have */ }
  }, [])
  useEffect(() => { reload() }, [reload])
  const value = useMemo(() => {
    const c = merge(rows)
    return { ...c, socials: socialsOf(c.profile), reload }
  }, [rows, reload])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useContent = () => useContext(Ctx)
