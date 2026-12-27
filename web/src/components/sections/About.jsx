import { motion } from 'framer-motion'
import { createElement } from 'react'
import {
  FaChalkboardTeacher,
  FaChartLine,
  FaFlask,
  FaGraduationCap,
  FaTrophy,
} from 'react-icons/fa'

const quickFacts = [
  { icon: FaGraduationCap, text: 'B.Tech CSE, VIT Chennai (2026)' },
  { icon: FaFlask, text: 'Researched VM placement at CeAT' },
  { icon: FaChartLine, text: 'Grew the DAO Community by 50%' },
  { icon: FaChalkboardTeacher, text: 'Mentored 25+ blockchain developers' },
  { icon: FaTrophy, text: 'Organized five hackathons' },
]

export default function About() {
  return (
    <section className="section" id="about" tabIndex="-1">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <h2 className="section-title">About Me</h2>
        
        <div className="about-content">
          <div className="about-text">
            <p>
              I’m Puneet, a software engineer in India. I finished my B.Tech in Computer Science at VIT Chennai in 2026, and since March that year I’ve been a <span className="highlight">Product Developer at Hyr.works</span>, an AI recruiting platform.
            </p>
            <p>
              I built three of its products. <span className="highlight">Hyr Agent</span> finds, contacts and screens candidates. <span className="highlight">Hyr Live</span> is a Chrome extension that helps interviewers during a call by suggesting what to ask next. <span className="highlight">Hyr Assessments</span>, made for McDonald’s India, scores recorded interviews and shows the part of the transcript behind each score.
            </p>
            <p>
              Before Hyr I did a few internships: moving Node.js services to Go at Apoliums, researching VM placement at VIT’s CeAT lab, and backend work at Daira Edtech and IIT Bombay.
            </p>
            <p>
              In college I was Blockchain Lead at HackClub VIT and ran outreach and web for the DAO Community, organizing hackathons and guiding student teams.
            </p>
            <p>
              Away from the keyboard I like science-fiction films, minimalist design and long conversations. I also like cooking and staying fit, and those two don’t always get along.
            </p>
            <p>
              If you’re working on something interesting, or just want to say hi, email me at <a href="mailto:puneetchandna@zohomail.in" style={{ color: 'var(--primary)', textDecoration: 'none' }}>puneetchandna@zohomail.in</a>.
            </p>
          </div>
          
          <motion.div 
            className="card glow-box"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Quick Facts</h3>
            <ul className="quick-facts-list">
              {quickFacts.map(({ icon, text }) => (
                <li className="quick-fact" key={text}>
                  <span className="quick-fact-icon" aria-hidden="true">
                    {createElement(icon)}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
