import Navbar from './components/ui/Navbar'
import Hero from './components/sections/Hero'
import About from './components/sections/About'
import Experience from './components/sections/Experience'
import Projects from './components/sections/Projects'
import Skills from './components/sections/Skills'
import Certifications from './components/sections/Certifications'
import Contact from './components/sections/Contact'
import './styles/index.css'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar />
      <main id="main-content" tabIndex="-1">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Certifications />
        <Contact />
      </main>
      <footer className="footer wrap">
        <p>© {new Date().getFullYear()} Puneet Chandna</p>
        <a href="https://github.com/puneet-chandna/puneet-portfolio" target="_blank" rel="noopener noreferrer">Source on GitHub</a>
      </footer>
    </>
  )
}
