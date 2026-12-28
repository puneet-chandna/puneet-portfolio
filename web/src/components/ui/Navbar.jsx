import { useEffect, useRef, useState } from 'react'

const navItems = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#certifications', label: 'Certifications' },
  { href: '/blogs', label: 'Blogs' },
  { href: '#contact', label: 'Contact' },
]

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const photoRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    // A section is current while it crosses the line a third of the way down the screen.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setCurrent(`#${entry.target.id}`)
      }
    }, { rootMargin: '-33% 0px -66% 0px' })
    document.querySelectorAll('main > section').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const closeOnEscape = event => {
      if (event.key !== 'Escape') return
      setMobileMenuOpen(false)
      menuRef.current?.focus()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenuOpen])

  const links = onClick => navItems.map(({ href, label }) => (
    <a key={href} href={href} onClick={onClick} aria-current={current === href ? 'location' : undefined}>{label}</a>
  ))

  return (
    <header className="topbar">
      <div className="wrap topbar-row">
        <div className="identity">
          <button type="button" className="avatar" aria-label="View photo of Puneet Chandna" onClick={() => photoRef.current.showModal()}>
            <img src="/puneet-192.png" alt="" width="36" height="36" />
          </button>
          <a href="#home">Puneet Chandna</a>
        </div>
        <nav className="nav-links" aria-label="Main navigation">{links()}</nav>
        <button ref={menuRef} type="button" className="menu-toggle" aria-controls="mobile-menu" aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(open => !open)}>
          {mobileMenuOpen ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav id="mobile-menu" className="mobile-menu wrap" aria-label="Mobile navigation" hidden={!mobileMenuOpen}>
        {links(() => setMobileMenuOpen(false))}
      </nav>
      <dialog ref={photoRef} className="photo-dialog" aria-label="Photo of Puneet Chandna"
        onClick={event => { if (event.target === event.currentTarget) photoRef.current.close() }}>
        <img src="/puneet.webp" alt="Puneet Chandna" width="640" height="640" loading="lazy" />
        <button type="button" className="button" autoFocus aria-label="Close photo preview" onClick={() => photoRef.current.close()}>Close</button>
      </dialog>
    </header>
  )
}
