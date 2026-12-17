import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { ContentProvider, useContent } from './content.jsx'

const Admin = lazy(() => import('./Admin.jsx'))

/* Every external link opens in a new tab (safely). Links inside the site stay in the same tab. */
const isExt = (h) => /^https?:\/\//i.test(h || '')
function A({ href, children, ...p }) {
  return isExt(href)
    ? <a href={href} target="_blank" rel="noopener noreferrer" {...p}>{children}</a>
    : <a href={href} {...p}>{children}</a>
}

const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || 'https://formspree.io/f/xanawnwy'

/* Always start at the top on load/reload */
if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  if (/^#\/about/.test(window.location.hash)) window.history.replaceState(null, '', window.location.pathname + '#/')
  window.scrollTo(0, 0)
}

/* ---------- tiny hash router (works on any static host) ---------- */
function useRoute() {
  const get = () => (window.location.hash.replace(/^#/, '') || '/').split('?')[0]
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const on = () => setRoute(get())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

/* ---------- buttery wheel scrolling (eased, no library) + a --sy var for hero parallax ---------- */
function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    let target = window.scrollY, current = window.scrollY, raf = 0, running = false
    const max = () => root.scrollHeight - window.innerHeight
    const setSy = (y) => root.style.setProperty('--sy', Math.min(y, 1400).toFixed(1))
    const tick = () => {
      current += (target - current) * 0.11
      if (Math.abs(target - current) < 0.4) { current = target; running = false }
      window.scrollTo({ top: current, behavior: 'instant' })
      setSy(current)
      if (running) raf = requestAnimationFrame(tick)
    }
    const onWheel = (e) => {
      if (e.ctrlKey || e.defaultPrevented || e.target.closest?.('textarea,input')) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      e.preventDefault()
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY
      target = Math.max(0, Math.min(max(), (running ? target : window.scrollY) + dy))
      if (!running) { current = window.scrollY; running = true; raf = requestAnimationFrame(tick) }
    }
    const onScroll = () => {
      const y = window.scrollY
      if (running && Math.abs(y - current) > 80) { running = false; cancelAnimationFrame(raf) } // jumped (nav click, route change)
      if (!running) { target = current = y; setSy(y) }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    setSy(window.scrollY)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
}

/* ---------- smooth scroll-reveal ---------- */
function useReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('[data-r]:not(.in)')
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) } })
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [dep])
}
const R = (i = 0) => ({ 'data-r': '', style: { '--d': `${i * 90}ms` } })

function Progress() {
  const ref = useRef(null)
  useEffect(() => {
    let raf
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const h = document.documentElement
        const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)
        if (ref.current) ref.current.style.transform = `scaleX(${p})`
      })
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return <div className="progress" ref={ref} />
}

/* ---------- loading animation ---------- */
const RING = Array.from({ length: 12 }, (_, i) => i)
const PAL = ['#e0584f', '#f2b632', '#4fb3bf']
function Intro({ onDone }) {
  const { profile } = useContent()
  useEffect(() => {
    const t = setTimeout(onDone, 3400)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div className="intro" aria-hidden="true">
      <p className="intro-top">Designing &amp; building<br />software, in the open</p>
      <div className="ring">{RING.map((i) => <span key={i} style={{ '--a': `${i * 30}deg`, '--c1': PAL[i % 3], '--c2': PAL[(i + 1) % 3] }} />)}</div>
      <h1 className="intro-name">{profile.name.toUpperCase()} <small>2026</small></h1>
    </div>
  )
}

/* ---------- nav ---------- */
function goSection(id) {
  const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  if ((window.location.hash.replace(/^#/, '') || '/') === '/') scroll()
  else { window.location.hash = '/'; setTimeout(scroll, 120) }
}
const secClick = (id, close) => (e) => { e.preventDefault(); close?.(); goSection(id) }

function Nav({ route }) {
  const { socials } = useContent()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const close = () => setOpen(false)

  // close on outside click, Escape, and route change
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (box.current && !box.current.contains(e.target)) close() }
    const onKey = (e) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])
  useEffect(() => { close() }, [route])

  const items = [
    { label: 'Home', href: '#/', active: route === '/', onClick: (e) => { e.preventDefault(); close(); window.location.hash === '#/' || window.location.hash === '' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : (window.location.hash = '/') } },
    { label: 'Projects', href: '#/projects', active: route === '/projects' },
    { label: 'Hackathons', href: '#/hackathons', active: route === '/hackathons' },
    { label: 'Thesis', href: '#/thesis', active: route.startsWith('/thesis') },
    { label: 'Open source', href: '#/open-source', active: route === '/open-source' },
    { label: 'About', href: '#/', onClick: secClick('about', close) },
  ]
  return (
    <header className={`nav ${open ? 'open' : ''}`}>
      <div className="scrim" onClick={close} />
      <div className="pill" ref={box}>
        <div className="pill-row">
          <button className="menu-btn" aria-expanded={open} aria-controls="menu-panel" onClick={() => setOpen(!open)}>
            <span className="bars" aria-hidden="true"><i /><i /></span>
            <span>Menu</span>
          </button>
          <a className="join" href="#/contact" onClick={close}>Contact</a>
        </div>
        <div className="panel" id="menu-panel" aria-hidden={!open}>
          <div className="panel-in">
            <p className="panel-label">MENU</p>
            <ul>
              {items.map((it, i) => (
                <li key={it.label} style={{ '--i': i }}>
                  <a href={it.href} tabIndex={open ? 0 : -1} className={it.active ? 'on' : ''} onClick={it.onClick || close}>{it.label}</a>
                </li>
              ))}
            </ul>
            <div className="panel-social" style={{ '--i': items.length }}>
              {socials.map((s) => <A key={s.label} href={s.href} tabIndex={open ? 0 : -1}>{s.label}</A>)}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  const { profile, socials } = useContent()
  return (
    <div className="foot">
      <span>© 2026 {profile.name}</span>
      <span className="social">
        {socials.map((s) => <A key={s.label} href={s.href}>{s.label}</A>)}
      </span>
    </div>
  )
}

function Head({ title, cta, href, onClick }) {
  return (
    <div className="head" {...R()}>
      <h2>{title}</h2>
      {cta && <A className="btn ghost sm" href={href} onClick={onClick}>{cta}</A>}
    </div>
  )
}

/* ---------- hover table (used for projects and open source) ---------- */
function Table({ items, kind, reveal = true, noTop = false }) {
  const isProject = kind === 'project'
  const isHack = kind === 'hack'
  const isThesis = kind === 'thesis'
  const explicit = isHack || kind === 'os' || isThesis
  return (
    <ul className={`table ${noTop ? 'notop' : ''}`}>
      {items.map((r, i) => {
        const primary = isThesis ? `#/thesis/${r.slug}` : isProject ? r.live || r.href : r.href
        const second = isProject ? (r.live && r.href ? { href: r.href, label: 'Source' } : null) : r.live ? { href: r.live, label: 'Live' } : null
        const cols = isThesis ? [r.date, (r.tags || []).join(' · ')] : isProject ? [r.kind, r.stack.join(' · ')] : isHack ? [r.date, r.stack.join(' · ')] : [r.year, r.tags.join(' · ')]
        return (
          <li key={r.title} {...(reveal ? R(i % 4) : {})}>
            <div className="trow">
              <span className="yr">{cols[0]}</span>
              <A className="nm stretch" href={primary}>{r.title}</A>
              <span className="ds">
                {isHack && <b className="ev">{r.event}{r.solo ? ' · Solo' : ''}</b>}
                {kind === 'os' && r.status && <b className="ev">{r.status}</b>}
                {isThesis && <b className="ev">{r.status}{r.degree ? ` · ${r.degree}` : ''}</b>}
                {isThesis ? r.summary : r.blurb}{isHack && r.note ? ` (${r.note})` : ''}
              </span>
              <span className="tg">{cols[1]}</span>
              <span className="lk">
                {explicit ? (
                  <>
                    {r.href && <A className="sec show" href={r.href}>Repo ↗</A>}
                    {r.live && <A className="sec show" href={r.live}>Live ↗</A>}
                  </>
                ) : (
                  second && <A className="sec" href={second.href}>{second.label} ↗</A>
                )}
                {!explicit && <i className="ar">↗</i>}
                {isThesis && <i className="ar">→</i>}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/* ---------- hero: <builder> ---------- */
function Rotator({ words }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % words.length), 2400)
    return () => clearInterval(t)
  }, [words.length])
  return <span className="rot"><span key={i}>{words[i]}</span></span>
}

const CODE = [
  ['npm run dev', 0], ['git clone', 3], ['class="open"', 1], ['git checkout -b feature', 4], ['npm test', 2],
  ['const app = express()', 0], ['renderer.render(scene, camera)', 3], ['git commit -m "ship it"', 1],
  ['docker compose up', 4], ['gl.drawArrays(gl.TRIANGLES, 0, 3)', 2], ['uvicorn app.main:app --reload', 0],
  ['Unity → Build WebGL', 3], ['export default App', 1], ['git push origin main', 4],
  ['useFrame((s, dt) => spin(dt))', 2], ['pnpm build', 0], ['fork()', 3],
]

function Hero() {
  const { profile } = useContent()
  const roles = profile.roles
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  return (
    <div className="hero-band dark">
      <section className="hero" id="top" onMouseMove={move}>
        <div className="code" aria-hidden="true">
          {CODE.map(([t, ind], i) => <span key={t} style={{ '--i': i, '--ind': ind }}>{t}</span>)}
        </div>
        <div className="hero-in">
          <p className="mono">... /software engineer ...</p>
          <h1><i>&lt;</i><mark>builder</mark><i>&gt;</i></h1>
          <p className="lead">
            I’m {profile.name}, a <Rotator words={roles} /> who builds web apps, games and real-time 3D, ships them in the open,
            and open-sources the work so you can build it with me.
          </p>
          <div className="ctas">
            <a className="btn dark" href="#/" onClick={secClick('projects')}>See my projects</a>
            <a className="btn ghost" href="#/open-source">Open source →</a>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------- home sections ---------- */
function Projects() {
  const { projects } = useContent()
  return (
    <section id="projects">
      <Head title="Projects" />
      <Table items={projects.slice(0, 3)} kind="project" />
      <div className="viewall" {...R()}>
        <a className="btn ghost" href="#/projects">View all {projects.length} projects →</a>
      </div>
    </section>
  )
}

function OsPreview() {
  const { openSource } = useContent()
  return (
    <section id="open-source-preview">
      <Head title="Open source" />
      <p className="lead" {...R()}>Open source projects you can work on with me. This is what’s open right now, with more on the way.</p>
      <Table items={openSource.slice(0, 1)} kind="os" />
      <div className="viewall" {...R()}>
        <a className="btn ghost" href="#/open-source">View all open source projects →</a>
      </div>
    </section>
  )
}

function About() {
  const { skills, about } = useContent()
  return (
    <section id="about">
      <Head title="About me" />
      <div className="about">
        <div>
          <p className="big" {...R()}>{about.lead} <mark>{about.mark}</mark></p>
          <p className="para" {...R(1)}>{about.para}</p>
        </div>
        <div className="boxes">
          {skills.map((s, i) => <div key={s.group} className="box" {...R(i)}><h4>{s.group}</h4><p>{s.items.join(' / ')}</p></div>)}
        </div>
      </div>
    </section>
  )
}

function Home() {
  return (
    <>
      <Hero />
      <div className="band"><Projects /></div>
      <div className="band dark"><OsPreview /></div>
      <div className="band soft"><About /></div>
      <div className="band dark">
        <section className="cta-sec">
          <h2 className="cta-h" {...R()}>Let’s build something <mark>together.</mark></h2>
          <a className="btn dark lg" href="#/contact" {...R(1)}>Get in touch →</a>
          <Footer />
        </section>
      </div>
    </>
  )
}

/* ---------- open source page ---------- */
function OpenSourcePage() {
  const { openSource, profile } = useContent()
  return (
    <div className="band dark page-band">
      <section className="page">
        <p className="mono">... /open source ...</p>
        <h1 className="page-h">Open source,<br /><mark>build it together.</mark></h1>
        <p className="lead">Fork them, learn from them, send a pull request. I’ll add more as I open-source them.</p>
        <Table items={openSource} kind="os" />
        <p className="note">{openSource.length} open source {openSource.length === 1 ? 'project' : 'projects'} · all on <A href={profile.links.github}>GitHub</A></p>
        <div className="work-with" {...R()}>
          <p>Want to contribute, or build something on top of these?</p>
          <a className="btn dark lg" href="#/contact?cat=open-source">Work with me on open source →</a>
        </div>
        <Footer />
      </section>
    </div>
  )
}

/* ---------- projects page ---------- */
function ProjectsPage() {
  const { projects, profile } = useContent()
  const cats = ['All', ...new Set(projects.map((p) => p.cat))]
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const list = projects.filter(
    (p) => (cat === 'All' || p.cat === cat) && (p.title + p.blurb + p.stack.join(' ')).toLowerCase().includes(q.toLowerCase()),
  )
  return (
    <section className="page">
      <p className="mono">... /projects ...</p>
      <h1 className="page-h">Projects,<br /><mark>shipped for real.</mark></h1>
      <p className="lead">Web apps, games, real-time 3D and AI. Hover a row to open it.</p>
      <div className="filters">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects…" aria-label="Search projects" />
        <div className="chips">
          {cats.map((c) => <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      </div>
      {list.length ? <Table items={list} kind="project" /> : <p className="note">No projects match that yet.</p>}
      <p className="note">{list.length} of {projects.length} projects · all on <A href={profile.links.github}>GitHub</A></p>
      <Footer />
    </section>
  )
}

/* ---------- hackathons page ---------- */
function HackathonsPage() {
  const { hackathons, profile } = useContent()
  return (
    <section className="page">
      <p className="mono">... /hackathons ...</p>
      <h1 className="page-h">Hackathons,<br /><mark>built fast.</mark></h1>
      <p className="lead">Every hackathon I’ve built for, newest first, with the repository for each one.</p>
      <Table items={hackathons} kind="hack" />
      <p className="note">{hackathons.length} hackathons · all repos on <A href={profile.links.github}>GitHub</A></p>
      <Footer />
    </section>
  )
}

/* ---------- thesis: list page + blog-style detail page ---------- */
function inline(t) {
  return t.split(/(`[^`]+`)/g).map((p, i) => (p.length > 2 && p.startsWith('`') && p.endsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p))
}
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Tiny, safe article format: "## Heading", "- bullet", "| table | rows |", plain paragraphs. Everything is rendered as text by React.
function parseArticle(body = '') {
  const lines = body.replace(/\r/g, '').split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const l = lines[i]
    if (!l.trim()) { i++; continue }
    if (l.startsWith('## ')) { out.push({ t: 'h', x: l.slice(3).trim() }); i++; continue }
    if (l.startsWith('- ')) {
      const items = []
      while (i < lines.length && lines[i].startsWith('- ')) { items.push(lines[i].slice(2)); i++ }
      out.push({ t: 'ul', items }); continue
    }
    if (l.startsWith('|')) {
      const rows = []
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!/^\|[\s|:-]+\|?$/.test(lines[i])) rows.push(lines[i].replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
        i++
      }
      out.push({ t: 'table', rows }); continue
    }
    const para = []
    while (i < lines.length && lines[i].trim() && !/^(## |- |\|)/.test(lines[i])) { para.push(lines[i]); i++ }
    out.push({ t: 'p', x: para.join(' ') })
  }
  return out
}

function ThesisPage() {
  const { theses } = useContent()
  return (
    <section className="page">
      <p className="mono">... /thesis ...</p>
      <h1 className="page-h">Thesis,<br /><mark>research in progress.</mark></h1>
      <p className="lead">The research I’m working on. Open one to read it like an article.</p>
      <Table items={theses} kind="thesis" />
      <p className="note">{theses.length} {theses.length === 1 ? 'thesis' : 'theses'}</p>
      <Footer />
    </section>
  )
}

function ThesisDetail({ slug }) {
  const { theses } = useContent()
  const t = theses.find((x) => x.slug === slug)
  if (!t) {
    return (
      <section className="page post">
        <a href="#/thesis" className="back"><span aria-hidden="true">←</span>All thesis</a>
        <h1 className="page-h">Not found.</h1>
        <p className="lead">That thesis doesn’t exist (yet).</p>
        <Footer />
      </section>
    )
  }
  const blocks = parseArticle(t.body)
  const heads = blocks.filter((b) => b.t === 'h')
  const minutes = Math.max(1, Math.round(t.body.split(/\s+/).length / 200))
  const jump = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  return (
    <article className="page post">
      <a href="#/thesis" className="back"><span aria-hidden="true">←</span>All thesis</a>
      <p className="mono">... /thesis ...</p>
      <h1 className="post-h">{t.title}</h1>
      <div className="post-meta">
        {t.status && <span className="status-chip">{t.status}</span>}
        {t.date && <span>{t.date}</span>}
        <span>{minutes} min read</span>
      </div>
      {t.degree && <p className="post-degree">{t.degree}</p>}
      <div className="chips-static">{(t.tags || []).map((g) => <i key={g}>{g}</i>)}</div>
      {t.summary && <p className="post-lead">{t.summary}</p>}
      {heads.length > 1 && (
        <nav className="toc" aria-label="Contents">
          <p className="mono">In this thesis</p>
          <ol>{heads.map((h) => <li key={h.x}><a href={`#${slugify(h.x)}`} onClick={jump(slugify(h.x))}>{h.x}</a></li>)}</ol>
        </nav>
      )}
      <div className="prose">
        {blocks.map((b, i) => {
          if (b.t === 'h') return <h2 key={i} id={slugify(b.x)} {...R()}>{b.x}</h2>
          if (b.t === 'ul') return <ul key={i} {...R()}>{b.items.map((x, k) => <li key={k}>{inline(x)}</li>)}</ul>
          if (b.t === 'table') {
            const [head, ...rows] = b.rows
            return (
              <div className="tbl" key={i} {...R()}>
                <table>
                  <thead><tr>{head.map((c, k) => <th key={k}>{inline(c)}</th>)}</tr></thead>
                  <tbody>{rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )
          }
          return <p key={i} {...R()}>{inline(b.x)}</p>
        })}
      </div>
      <aside className="post-cta" {...R()}>
        <div>
          <h3>Questions about this thesis?</h3>
          <p>{t.note || 'Happy to talk about the research, the results or what comes next.'}</p>
        </div>
        <div className="post-cta-btns">
          <a className="btn ghost" href="#/contact?cat=thesis">Ask about this thesis</a>
        </div>
      </aside>
      <Footer />
    </article>
  )
}

/* ---------- contact page (Formspree) ---------- */
function SentTick() {
  return (
    <div className="sent" role="status" aria-live="polite">
      <svg className="tick" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e0584f" /><stop offset=".5" stopColor="#f2b632" /><stop offset="1" stopColor="#4fb3bf" />
          </linearGradient>
        </defs>
        <circle className="tick-ring" cx="60" cy="60" r="52" />
        <circle className="tick-pulse" cx="60" cy="60" r="52" />
        <path className="tick-mark" d="M36 62 L53 79 L85 44" />
      </svg>
      <h3>Your message has been sent</h3>
      <p>Thanks for reaching out. I’ll get back to you soon.</p>
    </div>
  )
}

const CATS = [
  { id: 'open-source', label: 'Open source', hint: 'Contribute to or build on my open source projects' },
  { id: 'service', label: 'Service request', hint: 'Hire me to build something' },
  { id: 'collaboration', label: 'Collaboration', hint: 'Let’s build something together' },
  { id: 'thesis', label: 'Thesis and research', hint: 'Questions about my thesis or research' },
  { id: 'other', label: 'Other', hint: 'Anything else' },
]
const catFromHash = () => {
  const id = new URLSearchParams(window.location.hash.split('?')[1] || '').get('cat')
  return CATS.some((c) => c.id === id) ? id : ''
}

function CategorySelect({ value, onChange, invalid }) {
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const box = useRef(null)
  const sel = CATS.find((c) => c.id === value)
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])
  const pick = (id) => { onChange(id); setOpen(false) }
  const onKey = (e) => {
    if (e.key === 'Escape') { setOpen(false); return }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) { setHi(Math.max(0, CATS.findIndex((c) => c.id === value))); setOpen(true); return }
      setHi((h) => (h + (e.key === 'ArrowDown' ? 1 : CATS.length - 1)) % CATS.length)
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault(); pick(CATS[hi].id)
    } else if (e.key === 'Tab') setOpen(false)
  }
  return (
    <div className={`cselect ${open ? 'open' : ''} ${invalid ? 'invalid' : ''}`} ref={box}>
      <span className="cs-label" id="cat-label">Category</span>
      <button
        type="button" className="cs-btn" aria-haspopup="listbox" aria-expanded={open} aria-labelledby="cat-label"
        onClick={() => { setHi(Math.max(0, CATS.findIndex((c) => c.id === value))); setOpen(!open) }} onKeyDown={onKey}
      >
        <span className={sel ? '' : 'ph'}>{sel ? sel.label : 'Choose a category'}</span>
        <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" /></svg>
      </button>
      <ul className="cs-list" role="listbox" aria-labelledby="cat-label" tabIndex={-1}>
        {CATS.map((c, i) => (
          <li
            key={c.id} role="option" aria-selected={c.id === value}
            className={`${c.id === value ? 'sel' : ''} ${i === hi ? 'hi' : ''}`}
            style={{ '--i': i }} onMouseEnter={() => setHi(i)} onClick={() => pick(c.id)}
          >
            <span className="cs-dot" />
            <span><b>{c.label}</b><small>{c.hint}</small></span>
            <svg className="cs-check" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5.2 5 9 13 1" /></svg>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Handle({ label, value }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    let ok = false
    try { await navigator.clipboard.writeText(value); ok = true } catch { /* fall back below */ }
    if (!ok) {
      // Older browsers, or pages where the clipboard API is blocked.
      const ta = document.createElement('textarea')
      ta.value = value
      ta.setAttribute('readonly', '')
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'
      document.body.appendChild(ta)
      ta.select()
      try { ok = document.execCommand('copy') } catch { ok = false }
      ta.remove()
    }
    if (!ok) return
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <li className="handle">
      <span className="h-label">{label}</span>
      <code>{value}</code>
      <button type="button" onClick={copy} aria-label={`Copy my ${label} username`} className={copied ? 'ok' : ''}>{copied ? 'Copied' : 'Copy'}</button>
    </li>
  )
}

function ContactPage() {
  const { profile, socials } = useContent()
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [cat, setCat] = useState(catFromHash)
  const [catErr, setCatErr] = useState(false)
  useEffect(() => {
    const on = () => { const c = catFromHash(); if (c) setCat(c) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    if (f.get('_gotcha')) { setState('sent'); return } // bots fill the hidden field: pretend it worked
    if (!cat) { setCatErr(true); return }
    const label = CATS.find((c) => c.id === cat).label
    f.set('category', label)
    f.set('_subject', `Portfolio message: ${label}`)
    const last = Number(localStorage.getItem('pf-last-sent') || 0)
    if (Date.now() - last < 30000) { setErr('Please wait a few seconds before sending another message.'); setState('error'); return }
    setState('sending'); setErr('')
    try {
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: f, headers: { Accept: 'application/json' } })
      if (!r.ok) throw new Error('bad status')
      try { localStorage.setItem('pf-last-sent', String(Date.now())) } catch { /* ignore */ }
      form.reset()
      setState('sent')
    } catch {
      setErr(`Couldn’t send your message. Please try again, or email ${profile.email}.`)
      setState('error')
    }
  }
  return (
    <section className="page">
      <p className="mono">... /contact ...</p>
      <h1 className="page-h">Let’s connect <mark>&amp;&nbsp;talk.</mark></h1>
      <div className="contact-grid">
        <div>
          <p className="lead">Have a project, a question, or want to contribute to something I’ve open-sourced? Write to me.</p>
          <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <ul className="links">
            {socials.map((s) => <li key={s.label}><A href={s.href}>{s.label} ↗</A></li>)}
          </ul>
          {(profile.handles?.discord || profile.handles?.slack) && (
            <ul className="handles" aria-label="Usernames">
              {profile.handles.discord && <Handle label="Discord" value={profile.handles.discord} />}
              {profile.handles.slack && <Handle label="Slack" value={profile.handles.slack} />}
            </ul>
          )}
        </div>
        <div className="formbox">
          {state === 'sent' ? (
            <div>
              <SentTick />
              <button className="btn ghost sm again" onClick={() => setState('idle')}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate={false}>
              <CategorySelect value={cat} onChange={(v) => { setCat(v); setCatErr(false) }} invalid={catErr} />
              {catErr && <p className="form-err" role="alert">Please choose a category.</p>}
              <label>Name<input name="name" required maxLength="80" autoComplete="name" placeholder="Your name" /></label>
              <label>Email<input name="email" type="email" required maxLength="120" autoComplete="email" placeholder="you@example.com" /></label>
              <label>Message<textarea name="message" required minLength="5" maxLength="3000" rows="5" placeholder="What are you working on?" /></label>
              <input className="hp" name="_gotcha" tabIndex="-1" autoComplete="off" aria-hidden="true" />
              <button className="btn dark" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message →'}</button>
              {state === 'error' && <p className="form-err" role="alert">{err}</p>}
            </form>
          )}
        </div>
      </div>
      <Footer />
    </section>
  )
}

const PAGES = ['/open-source', '/contact', '/hackathons', '/projects', '/thesis']
const isPage = (r) => PAGES.includes(r) || r.startsWith('/thesis/')

const isAdminHost = typeof window !== 'undefined' && /^admin\./i.test(window.location.hostname)

function Site() {
  const route = useRoute()
  const [intro, setIntro] = useState(true)
  useSmoothScroll()
  useReveal(route + intro)
  useEffect(() => {
    if (isPage(route)) window.scrollTo(0, 0)
  }, [route])
  useEffect(() => { document.body.style.overflow = intro ? 'hidden' : '' }, [intro])
  let page
  if (route === '/open-source') page = <OpenSourcePage />
  else if (route.startsWith('/thesis/')) page = <ThesisDetail slug={route.slice(8)} />
  else if (route === '/thesis') page = <ThesisPage />
  else if (route === '/projects') page = <ProjectsPage />
  else if (route === '/hackathons') page = <HackathonsPage />
  else if (route === '/contact') page = <ContactPage />
  else page = <Home />
  return (
    <div className={intro ? 'app' : 'app ready'}>
      {intro && <Intro onDone={() => setIntro(false)} />}
      <Progress />
      <Nav route={route} />
      <main key={isPage(route) ? route : 'home'} className="view">{page}</main>
    </div>
  )
}

export default function App() {
  const route = useRoute()
  // The admin panel only exists on admin.<your-domain>. In local dev it is also reachable at /#/admin.
  const showAdmin = isAdminHost || (import.meta.env.DEV && route === '/admin')
  if (showAdmin) {
    return (
      <Suspense fallback={<div className="adm-loading">Loading…</div>}>
        <Admin />
      </Suspense>
    )
  }
  return (
    <ContentProvider>
      <Site />
    </ContentProvider>
  )
}
