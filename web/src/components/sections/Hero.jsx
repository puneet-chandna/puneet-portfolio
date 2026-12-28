import { useState } from 'react'
import GlyphPortrait from '../ui/GlyphPortrait'
import CopyCommand from '../ui/CopyCommand'
import Phosphor from '../ui/Phosphor'
import { DEFAULT_CHARS } from '../../lib/glyphScene'

export default function Hero() {
  const [chars, setChars] = useState(DEFAULT_CHARS)
  return (
    <section className="hero" id="home" tabIndex="-1">
      <GlyphPortrait chars={chars} shiftX={0.4} shiftY={0.17} scrollAway />
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1>Puneet Chandna</h1>
          <p className="tagline">I build AI products, backends, and the occasional thing that runs in a terminal.</p>
          <div className="actions">
            <a href="#projects" className="button primary">View projects</a>
            <a href="/Puneet-Chandna-Resume.pdf" target="_blank" rel="noopener noreferrer" className="button">Resume</a>
            <CopyCommand />
          </div>
        </div>
        <div className="hero-controls">
          <div className="redraw">
            <label htmlFor="glyphs">Type to redraw me</label>
            <input id="glyphs" value={chars} maxLength={48} spellCheck="false" autoComplete="off" autoCapitalize="off"
              onChange={event => setChars(event.target.value)} onFocus={event => event.target.select()}
              onBlur={() => { if (!chars.trim()) setChars(DEFAULT_CHARS) }} />
          </div>
          <Phosphor />
        </div>
      </div>
    </section>
  )
}
