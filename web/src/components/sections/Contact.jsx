import { useState } from 'react'
import { socialLinks } from '../../data/portfolio'
import GlyphPortrait from '../ui/GlyphPortrait'
import CopyCommand from '../ui/CopyCommand'

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    if (!WEB3FORMS_KEY) { setStatus('error'); return }
    setStatus('sending')

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          ...formData,
          subject: 'New message from Portfolio Website'
        })
      })

      const result = await response.json()
      if (response.ok && result.success === true) {
        setStatus('success')
        setFormData({ name: '', email: '', message: '' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  const field = name => ({
    id: name,
    name,
    value: formData[name],
    onChange: event => setFormData({ ...formData, [name]: event.target.value }),
    onFocus: () => { if (status === 'success') setStatus('') },
    required: true
  })

  return (
    <section className="section wrap" id="contact" tabIndex="-1">
      <h2>Get in touch</h2>
      <div className="contact">
        <div>
          <p className="lead">Have a project to discuss? Send a message or email me at{' '}
            <a className="text-link" href={`mailto:${socialLinks.email}`}>{socialLinks.email}</a>.
          </p>
          <form className="form" onSubmit={handleSubmit} aria-busy={status === 'sending'}>
            <div>
              <label htmlFor="name">Name</label>
              <input type="text" autoComplete="name" {...field('name')} />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input type="email" autoComplete="email" {...field('email')} />
            </div>
            <div className="form-message">
              <label htmlFor="message">Message</label>
              <textarea rows="5" {...field('message')} />
            </div>
            <button type="submit" className="button primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending' : 'Send message'}
            </button>
            <div role="status" aria-live="polite" aria-atomic="true">
              {status === 'success' && <p>Message sent. Thanks!</p>}
              {status === 'error' && <p className="error">Couldn’t confirm delivery. Try again, or use the email link above.</p>}
            </div>
          </form>
          <div className="elsewhere">
            <a className="text-link" href={socialLinks.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className="text-link" href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>
        <div className="contact-portrait">
          <GlyphPortrait rows={92} chars={formData.message.slice(-160)} sent={status === 'success'} />
          <div className="ssh">
            <h3>There’s a terminal version too</h3>
            <p>Same portfolio, no browser. Run this:</p>
            <CopyCommand />
          </div>
        </div>
      </div>
    </section>
  )
}
