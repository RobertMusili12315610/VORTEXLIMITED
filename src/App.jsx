import { useEffect, useRef, useState } from 'react'
import { MenuIcon, CloseIcon, TikTokIcon, TwitterIcon } from './icons/icons'

const FORM_ENDPOINT = 'https://formspree.io/f/mbdpqkao'
const SECTIONS = ['Home', 'About', 'Skills', 'Work', 'Contact']

// TODO: put the real client site URLs here
const WORK = [
  { img: '/images/work1.webp', w: 700, h: 161, alt: 'Portfolio website preview', title: 'PORTFOLIO', url: '#', cta: 'CLICK THIS CARD TO VIEW THE PORTFOLIO' },
  { img: '/images/work7.webp', w: 700, h: 318, alt: 'Hospital management system preview', title: 'HOSPITAL MANAGEMENT SYSTEM', url: '#', cta: 'CLICK THIS CARD TO VIEW THE HOSPITAL MANAGEMENT SYSTEM' },
]

const SKILLS = [
  { title: 'SEMANTIC HTML ARCHITECTURE', text: 'Clean, structured markup built for accessibility, SEO, and maintainability.', level: 'CORE' },
  { title: 'STRUCTURED CSS & RESPONSIVE DESIGN', text: 'Layout systems engineered for responsiveness across all devices.', level: 'CORE' },
  { title: 'JAVASCRIPT & REACT INTERACTIVITY', text: 'Modern technologies like React for dynamic behavior, async processes, and real-time interaction handling.', level: 'ADVANCED' },
  { title: 'BACKEND SYSTEMS (PHP)', text: 'Server-side logic, API development, and stable data-driven systems.', level: 'ADVANCED' },
  { title: 'UI/UX SYSTEMS DESIGN', text: 'Interfaces built for clarity, usability, and consistent user experience.', level: 'INTEGRATED' },
]

const isExternal = (url) => /^https?:\/\//.test(url)

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('Home')
  const [headerHidden, setHeaderHidden] = useState(false)
  const [status, setStatus] = useState({ text: '', error: false })
  const [sending, setSending] = useState(false)

  const formRef = useRef(null)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)

  // Hide header on scroll down, show on scroll up (passive + rAF-throttled, no style mutation)
  useEffect(() => {
    let lastY = 0
    let ticking = false
    const update = () => {
      const y = window.scrollY
      setHeaderHidden(y > lastY && y > 100)
      lastY = y <= 0 ? 0 : y
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Scroll reveal via IntersectionObserver (replaces the ScrollReveal CDN script)
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Highlight the nav link of the section currently in view
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  // Close mobile menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return
    const onClick = (e) => {
      // composedPath() is captured at dispatch time. e.target can be an icon that React has
      // already swapped out of the DOM (Menu -> Close), which made contains() fail and the
      // menu close the instant it opened.
      const path = e.composedPath ? e.composedPath() : []
      if (path.includes(menuRef.current) || path.includes(toggleRef.current)) return
      setMenuOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  // Auto-clear the form status message
  useEffect(() => {
    if (!status.text) return
    const t = setTimeout(() => setStatus({ text: '', error: false }), 3500)
    return () => clearTimeout(t)
  }, [status])

  function handleNavClick(e, section) {
    e.preventDefault()
    setActive(section)
    setMenuOpen(false)
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (sending) return
    setSending(true)
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: new FormData(formRef.current),
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        setStatus({ text: 'Message sent successfully.', error: false })
        formRef.current.reset()
      } else {
        setStatus({ text: 'Something went wrong.', error: true })
      }
    } catch {
      setStatus({ text: 'Network error.', error: true })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <a className="Skip__Link" href="#Home" onClick={(e) => handleNavClick(e, 'Home')}>Skip to content</a>

      <header className={`NavBar__Header ${headerHidden && !menuOpen ? 'Hidden' : ''}`}>
        <nav className="Nav Grid" aria-label="Main">
          <a href="#Home" className="NavBar__Logo" onClick={(e) => handleNavClick(e, 'Home')}>VORTEX LIMITED</a>

          <div className={`NavBar__Menu ${menuOpen ? 'Show' : ''}`} id="NavBar__Menu" ref={menuRef}>
            <ul className="NavBar__List">
              {SECTIONS.map((s) => (
                <li className="NavBar__Item" key={s}>
                  <a
                    className={`NavBar__Link ${active === s ? 'Active' : ''}`}
                    aria-current={active === s ? 'true' : undefined}
                    onClick={(e) => handleNavClick(e, s)}
                    href={`#${s}`}
                  >{s.toUpperCase()}</a>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            className="NavBar__Toggle"
            ref={toggleRef}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="NavBar__Menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="Icon__Menu"><MenuIcon /></span>
            <span className="Icon__Close"><CloseIcon /></span>
          </button>
        </nav>
      </header>

      <main>
        <section className="Home Grid" id="Home">
          <div className="Home__Data">
            <h1 className="Home__Title" data-reveal>
              Hi,
              <br />
              Welcome to
              <span className="home__Title__color"> VORTEX LIMITED </span>
              <br />
              We build
              <br />
              FULL-STACK WEBSITES.
            </h1>
            <a href="#Contact" className="Home__Button__Contact" data-reveal onClick={(e) => handleNavClick(e, 'Contact')}>CONTACT</a>
          </div>
          <div className="Home__img" data-reveal>
            <img src="/images/perfil2.webp" alt="" width="500" height="500" fetchpriority="high" decoding="async" />
          </div>
        </section>

        <section className="About Section" id="About">
          <h2 className="Section__Title">ABOUT</h2>
          <div className="About__Container Grid">
            <div className="About__Image" data-reveal>
              <img src="/images/perfil2.webp" alt="" width="200" height="200" loading="lazy" decoding="async" />
            </div>
            <div data-reveal>
              <h2 className="About__SubTitle"> VORTEX LIMITED </h2>
              <p className="About__Text">A full stack web development company built on a builder’s mindset and a security first instinct. The focus is close to the core of the web engineering solutions with HTML, CSS, JavaScript, and PHP because fundamentals are not optional. They are the foundation of everything that works.</p>
            </div>
          </div>
        </section>

        <section className="Skills Section" id="Skills">
          <h2 className="Section__Title">STACK</h2>
          <h3 className="Skills__Subtitle">ENGINEERING CAPABILITIES</h3>

          <div className="Skills__Grid">
            {SKILLS.map((s) => (
              <article className="Skill__Card" key={s.title}>
                <h4 className="Skill__Title">{s.title}</h4>
                <p className="Skill__Text">{s.text}</p>
                <span className={`Skill__Level ${s.level === 'CORE' ? '' : 'Alt'}`}>{s.level}</span>
              </article>
            ))}
          </div>

          <div className="Skills__Image">
            <img src="/images/work3.webp" alt="Vortex Limited Engineering" width="600" height="600" loading="lazy" decoding="async" />
          </div>
        </section>

        <section className="Work Section" id="Work">
          <h2 className="Section__Title">OUR WORK</h2>
          <p className="Section__Intro">Websites we've crafted for our clients; modern, responsive, and built to perform.</p>
          <div className="Work__Container Grid">
            {WORK.map((w) => (
              <a
                key={w.title}
                href={w.url}
                {...(isExternal(w.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="work-card"
              >
                <img src={w.img} alt={w.alt} width={w.w} height={w.h} loading="lazy" decoding="async" />
                <span className="card-title">{w.title}</span>
                <span className="scroll-text">{w.cta}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="Contact Section" id="Contact">
          <h2 className="Section__Title">CONTACT</h2>
          <p className="Section__Intro">Have a project in mind or a question? Fill out the form below and we'll get back to you promptly.</p>
          <div className="Contact__Container Grid">
            <form id="contact-form" className="Contact__Form" ref={formRef} onSubmit={handleSubmit}>
              <input type="text" name="name" placeholder="Your Full Name" aria-label="Your full name" autoComplete="name" className="Contact__Input" required />
              <input type="tel" name="phone" placeholder="Your Phone Number" aria-label="Your phone number" autoComplete="tel" className="Contact__Input" />
              <input type="email" name="email" placeholder="Your Email" aria-label="Your email" autoComplete="email" className="Contact__Input" required />
              <div className="TextareaWrapper">
                <textarea name="message" rows="10" className="Contact__Input" placeholder="Your Message..." aria-label="Your message" required></textarea>
                <div className={`Form__Status ${status.text ? 'Visible' : ''} ${status.error ? 'error' : ''}`} role="status" aria-live="polite">
                  {status.text}
                </div>
              </div>
              {/* Honeypot: bots fill this, people never see it (Formspree discards the submission) */}
              <input type="text" name="_gotcha" tabIndex="-1" autoComplete="off" className="Honeypot" aria-hidden="true" />
              <button type="submit" className="Contact__Button Button" disabled={sending}>{sending ? 'Sending...' : 'SEND'}</button>
            </form>
          </div>
        </section>
      </main>

      <footer className="Footers">
        <p className="Footer__Title">OUR SOCIAL MEDIA</p>
        <div className="Footer__Social">
          {/* TODO: add real profile URLs */}
          <a href="#" className="Footer__Icon" aria-label="TikTok"><TikTokIcon /></a>
          <a href="#" className="Footer__Icon" aria-label="Twitter"><TwitterIcon /></a>
        </div>
        <p>© 2026 COPYRIGHT ALL RIGHT RESERVED</p>
      </footer>
    </>
  )
}
