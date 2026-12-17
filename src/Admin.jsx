import { useCallback, useEffect, useRef, useState } from 'react'
import './admin.css'
import { configured, fetchContent, refreshSession, saveContent, signIn, signOut } from './api.js'
import { DEFAULTS, KEYS, cleanUrl, merge } from './content.jsx'

/* ============ field schemas: what each editor shows ============ */
const CATS = ['Web', 'Games', 'WebGL', 'AI']
const SCHEMAS = {
  profile: {
    label: 'Profile and links',
    kind: 'object',
    fields: [
      ['name', 'Name', 'text', 80],
      ['role', 'Role', 'text', 80],
      ['tagline', 'Tagline', 'text', 140],
      ['intro', 'Intro', 'textarea', 400],
      ['email', 'Public email', 'text', 120],
      ['location', 'Location', 'text', 60],
      ['roles', 'Hero roles (one per line)', 'lines', 60],
      ['links.github', 'GitHub URL', 'url'],
      ['links.linkedin', 'LinkedIn URL', 'url'],
      ['links.x', 'X URL', 'url'],
      ['links.instagramDev', 'Instagram (Dev) URL', 'url'],
      ['links.instagramGames', 'Instagram (Games) URL', 'url'],
      ['links.youtube', 'YouTube URL', 'url'],
      ['handles.discord', 'Discord username', 'text', 60],
      ['handles.slack', 'Slack username', 'text', 60],
    ],
  },
  about: {
    label: 'About',
    kind: 'object',
    fields: [
      ['lead', 'Big sentence (plain part)', 'textarea', 240],
      ['mark', 'Big sentence (gradient ending)', 'text', 120],
      ['para', 'Paragraph', 'textarea', 900],
    ],
  },
  projects: {
    label: 'Projects',
    kind: 'list',
    title: 'title',
    blank: { title: 'New project', kind: '', cat: 'Web', blurb: '', stack: [], href: '', live: '' },
    fields: [
      ['title', 'Title', 'text', 80],
      ['kind', 'Kind (shown on the left)', 'text', 60],
      ['cat', 'Category', 'select', CATS],
      ['blurb', 'Description', 'textarea', 320],
      ['stack', 'Stack (comma separated)', 'csv', 12],
      ['href', 'Repository URL', 'url'],
      ['live', 'Live URL', 'url'],
    ],
  },
  hackathons: {
    label: 'Hackathons',
    kind: 'list',
    title: 'title',
    blank: { title: 'New hackathon', event: '', date: '', solo: false, blurb: '', note: '', stack: [], href: '', live: '' },
    fields: [
      ['title', 'Project title', 'text', 80],
      ['event', 'Hackathon name', 'text', 80],
      ['date', 'Date (e.g. Nov 2026)', 'text', 30],
      ['solo', 'Built solo', 'check'],
      ['blurb', 'Description', 'textarea', 320],
      ['note', 'Small note (optional)', 'text', 80],
      ['stack', 'Stack (comma separated)', 'csv', 12],
      ['href', 'Repository URL', 'url'],
      ['live', 'Live URL', 'url'],
    ],
  },
  openSource: {
    label: 'Open source',
    kind: 'list',
    title: 'title',
    blank: { title: 'New open source project', year: String(new Date().getFullYear()), status: '', blurb: '', tags: [], href: '', live: '' },
    fields: [
      ['title', 'Title', 'text', 80],
      ['year', 'Year', 'text', 10],
      ['status', 'Status line (optional, e.g. Going public soon)', 'text', 60],
      ['blurb', 'Description', 'textarea', 420],
      ['tags', 'Tags (comma separated)', 'csv', 12],
      ['href', 'Repository URL', 'url'],
      ['live', 'Live URL', 'url'],
    ],
  },
  theses: {
    label: 'Thesis',
    kind: 'list',
    title: 'title',
    blank: { title: 'New thesis', slug: 'new-thesis', status: 'Ongoing', date: '', degree: '', summary: '', tags: [], href: '', note: '', body: '## In short\nWrite here.' },
    fields: [
      ['title', 'Title', 'text', 160],
      ['slug', 'URL name (a-z, 0-9, dashes only)', 'text', 60],
      ['status', 'Status (e.g. Ongoing, Completed)', 'text', 30],
      ['date', 'Date (e.g. Nov 2026)', 'text', 30],
      ['degree', 'Degree and university', 'text', 120],
      ['summary', 'Short summary (shown in the list)', 'textarea', 400],
      ['tags', 'Tags (comma separated)', 'csv', 10],
      ['href', 'Repository URL (leave empty while the code is private)', 'url'],
      ['note', 'Closing note (optional, e.g. code is private for now)', 'text', 160],
      ['body', 'Article. Use "## Heading", "- bullet", "| table | rows |" and blank lines between paragraphs', 'article', 20000],
    ],
  },
  skills: {
    label: 'Skills',
    kind: 'list',
    title: 'group',
    blank: { group: 'New group', items: [] },
    fields: [
      ['group', 'Group name', 'text', 40],
      ['items', 'Items (comma separated)', 'csv', 20],
    ],
  },
}

/* ============ small helpers ============ */
const getIn = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o)
function setIn(o, path, val) {
  const [k, ...rest] = path.split('.')
  return { ...o, [k]: rest.length ? setIn(o?.[k] || {}, rest.join('.'), val) : val }
}

function validate(id, data) {
  const sch = SCHEMAS[id]
  const rows = sch.kind === 'list' ? data : [data]
  const urlFields = sch.fields.filter((f) => f[2] === 'url').map((f) => f[0])
  for (const [i, row] of rows.entries()) {
    for (const p of urlFields) {
      const v = getIn(row, p)
      if (v && !cleanUrl(v)) return `${sch.kind === 'list' ? `Item ${i + 1}: ` : ''}"${p}" must start with https://, http://, mailto: or #`
    }
    if (sch.kind === 'list' && !String(row[sch.title] || '').trim()) return `Item ${i + 1} needs a ${sch.title}`
    if (id === 'theses' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug || '')) return `Item ${i + 1}: the URL name may only use a-z, 0-9 and single dashes`
  }
  return ''
}

/* ============ inputs ============ */
function CsvInput({ value, onChange, max }) {
  const [text, setText] = useState((value || []).join(', '))
  return (
    <input
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean).slice(0, max || 20))
      }}
    />
  )
}

function Field({ spec, value, onChange }) {
  const [, label, type, extra] = spec
  const id = useRef(`f${Math.random().toString(36).slice(2)}`).current
  if (type === 'check') {
    return (
      <label className="adm-check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {label}
      </label>
    )
  }
  let input
  if (type === 'article') input = <textarea id={id} rows="18" className="adm-article" maxLength={extra} value={value || ''} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'textarea') input = <textarea id={id} rows="3" maxLength={extra} value={value || ''} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'select') input = <select id={id} value={value || extra[0]} onChange={(e) => onChange(e.target.value)}>{extra.map((o) => <option key={o}>{o}</option>)}</select>
  else if (type === 'csv') input = <CsvInput value={value} max={extra} onChange={onChange} />
  else if (type === 'lines') input = <textarea id={id} rows="4" value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n').map((s) => s.slice(0, extra)).slice(0, 12))} />
  else input = <input id={id} maxLength={type === 'url' ? 300 : extra} value={value || ''} placeholder={type === 'url' ? 'https://' : ''} onChange={(e) => onChange(e.target.value)} />
  return (
    <div className="adm-field">
      <label htmlFor={id}>{label}</label>
      {input}
    </div>
  )
}

function Fields({ fields, value, onChange }) {
  return fields.map((f) => <Field key={f[0]} spec={f} value={getIn(value, f[0])} onChange={(v) => onChange(setIn(value, f[0], v))} />)
}

/* ============ editors ============ */
function ListEditor({ sch, items, onChange }) {
  const [open, setOpen] = useState(0)
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const next = [...items]; [next[i], next[j]] = [next[j], next[i]]
    onChange(next); setOpen(j)
  }
  return (
    <div className="adm-list">
      {items.map((it, i) => (
        <div key={i} className={`adm-item ${open === i ? 'open' : ''}`}>
          <div className="adm-item-head">
            <button className="adm-item-title" onClick={() => setOpen(open === i ? -1 : i)}>
              <span className="adm-n">{String(i + 1).padStart(2, '0')}</span> {it[sch.title] || 'Untitled'}
            </button>
            <div className="adm-item-tools">
              <button title="Move up" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
              <button title="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>↓</button>
              <button title="Delete" className="danger" onClick={() => { if (window.confirm(`Delete "${it[sch.title] || 'this item'}"?`)) { onChange(items.filter((_, k) => k !== i)); setOpen(-1) } }}>Delete</button>
            </div>
          </div>
          {open === i && (
            <div className="adm-item-body">
              <Fields fields={sch.fields} value={it} onChange={(v) => onChange(items.map((x, k) => (k === i ? v : x)))} />
            </div>
          )}
        </div>
      ))}
      <button className="adm-btn ghost" onClick={() => { onChange([...items, structuredClone(sch.blank)]); setOpen(items.length) }}>+ Add {sch.label.toLowerCase().replace(/s$/, '')}</button>
    </div>
  )
}

/* ============ session (kept in sessionStorage: gone when the tab closes) ============ */
const SKEY = 'pf-admin-session'
const IDLE_MS = 15 * 60 * 1000

function useSession() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(SKEY) || 'null') } catch { return null }
  })
  const ref = useRef(session)
  const put = useCallback((s) => {
    ref.current = s; setSession(s)
    try { s ? sessionStorage.setItem(SKEY, JSON.stringify(s)) : sessionStorage.removeItem(SKEY) } catch { /* ignore */ }
  }, [])
  const token = useCallback(async () => {
    let s = ref.current
    if (!s) throw new Error('Not signed in')
    if (s.expires_at - Date.now() < 60000) { s = await refreshSession(s.refresh_token); put(s) }
    return s.access_token
  }, [put])
  const logout = useCallback(async () => {
    const s = ref.current; put(null)
    if (s) await signOut(s.access_token)
  }, [put])
  return { session, put, token, logout }
}

/* ============ login ============ */
function Login({ onSession }) {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [fails, setFails] = useState(() => Number(sessionStorage.getItem('pf-fails') || 0))
  const [lockUntil, setLockUntil] = useState(() => Number(sessionStorage.getItem('pf-lock') || 0))
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t) }, [])
  const left = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000))

  const submit = async (e) => {
    e.preventDefault()
    if (left > 0 || busy) return
    setBusy(true); setErr('')
    try {
      onSession(await signIn(email.trim(), pw))
      sessionStorage.removeItem('pf-fails'); sessionStorage.removeItem('pf-lock')
    } catch {
      const n = fails + 1
      setFails(n); sessionStorage.setItem('pf-fails', String(n))
      if (n >= 5) { const until = Date.now() + 60000 * Math.min(n - 4, 10); setLockUntil(until); sessionStorage.setItem('pf-lock', String(until)) }
      setErr('Wrong email or password.') // same message for every failure on purpose
    } finally { setBusy(false); setPw('') }
  }
  return (
    <form className="adm-login" onSubmit={submit}>
      <p className="adm-eyebrow">... /admin ...</p>
      <h1>Sign in</h1>
      <div className="adm-field"><label htmlFor="e">Email</label><input id="e" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="adm-field"><label htmlFor="p">Password</label><input id="p" type="password" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      <button className="adm-btn" disabled={busy || left > 0}>{busy ? 'Signing in…' : left > 0 ? `Locked, try again in ${left}s` : 'Sign in'}</button>
      {err && <p className="adm-err" role="alert">{err}</p>}
    </form>
  )
}

/* ============ dashboard ============ */
function Dashboard({ auth }) {
  const { session, token, logout } = auth
  const [data, setData] = useState(null)
  const [saved, setSaved] = useState({}) // which ids exist in the database
  const [tab, setTab] = useState('projects')
  const [dirty, setDirty] = useState({})
  const [status, setStatus] = useState({ type: '', text: '' })

  // load current content (database rows over defaults)
  useEffect(() => {
    let live = true
    fetchContent().then((rows) => {
      if (!live) return
      setSaved(Object.fromEntries(Object.keys(rows).map((k) => [k, true])))
      setData(Object.fromEntries(KEYS.map((k) => [k, rows[k] != null ? merge({ [k]: rows[k] })[k] : DEFAULTS[k]])))
    }).catch(() => { if (live) setData({ ...DEFAULTS }) })
    return () => { live = false }
  }, [])

  // sign out after 15 minutes without activity
  useEffect(() => {
    let last = Date.now()
    const bump = () => { last = Date.now() }
    const ev = ['pointerdown', 'keydown', 'mousemove']
    ev.forEach((e) => window.addEventListener(e, bump, { passive: true }))
    const t = setInterval(() => { if (Date.now() - last > IDLE_MS) logout() }, 20000)
    return () => { ev.forEach((e) => window.removeEventListener(e, bump)); clearInterval(t) }
  }, [logout])

  // warn before closing with unsaved changes
  useEffect(() => {
    const on = (e) => { if (Object.values(dirty).some(Boolean)) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', on)
    return () => window.removeEventListener('beforeunload', on)
  }, [dirty])

  if (!data) return <div className="adm-loading">Loading content…</div>
  const sch = SCHEMAS[tab]
  const change = (v) => { setData({ ...data, [tab]: v }); setDirty({ ...dirty, [tab]: true }); setStatus({ type: '', text: '' }) }

  const save = async () => {
    const problem = validate(tab, data[tab])
    if (problem) { setStatus({ type: 'err', text: problem }); return }
    setStatus({ type: 'busy', text: 'Saving…' })
    try {
      await saveContent(tab, data[tab], await token())
      setSaved({ ...saved, [tab]: true }); setDirty({ ...dirty, [tab]: false })
      setStatus({ type: 'ok', text: 'Saved. The live site shows it right away.' })
    } catch (e) {
      setStatus({ type: 'err', text: e.status === 401 || e.status === 403 ? 'Not allowed. Sign in again with the admin account.' : e.message })
    }
  }
  const backup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <div className="adm-wrap">
      <header className="adm-top">
        <div>
          <p className="adm-eyebrow">... /admin ...</p>
          <h1>Dashboard</h1>
        </div>
        <div className="adm-top-right">
          <span className="adm-user">{session.email}</span>
          <button className="adm-btn ghost" onClick={backup}>Download backup</button>
          <button className="adm-btn ghost" onClick={logout}>Sign out</button>
        </div>
      </header>

      <nav className="adm-tabs" aria-label="Content sections">
        {Object.entries(SCHEMAS).map(([id, s]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => { setTab(id); setStatus({ type: '', text: '' }) }}>
            {s.label}{dirty[id] && <i className="adm-dot" title="Unsaved changes" />}
          </button>
        ))}
      </nav>

      <section className="adm-panel">
        <p className="adm-note">
          {saved[tab] ? 'This section is saved in the database.' : 'This section is still showing the built-in defaults. Save it once to start managing it here.'}
        </p>
        {sch.kind === 'list'
          ? <ListEditor key={tab} sch={sch} items={data[tab]} onChange={change} />
          : <div className="adm-item-body flat"><Fields fields={sch.fields} value={data[tab]} onChange={change} /></div>}
      </section>

      <div className="adm-savebar">
        <span className={`adm-status ${status.type}`}>{status.text || (dirty[tab] ? 'Unsaved changes' : '')}</span>
        <button className="adm-btn" onClick={save} disabled={status.type === 'busy'}>Save {sch.label.toLowerCase()}</button>
      </div>
    </div>
  )
}

/* ============ entry ============ */
export default function Admin() {
  const auth = useSession()
  // never let search engines index the admin
  useEffect(() => {
    document.title = 'Admin'
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex, nofollow, noarchive'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])
  if (!configured) {
    return (
      <div className="adm-login">
        <p className="adm-eyebrow">... /admin ...</p>
        <h1>Almost there</h1>
        <p className="adm-note">The admin needs Supabase. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your environment, run <code>supabase/schema.sql</code>, then reload. Full steps are in the README.</p>
      </div>
    )
  }
  return auth.session ? <Dashboard auth={auth} /> : <Login onSession={auth.put} />
}
