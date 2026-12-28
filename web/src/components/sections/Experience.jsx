import { useState } from 'react'
import { experience } from '../../data/portfolio'

function Highlights({ id, items }) {
  const [open, setOpen] = useState(false)
  const toggle = event => {
    // Collapsing removes the text above the button, so go back to where the job starts.
    if (open) event.currentTarget.closest('.job').scrollIntoView()
    setOpen(!open)
  }
  return (
    <>
      <div id={id} className={open ? 'highlights open' : 'highlights'}>
        {items.map(({ name, summary, details }) => (
          <p key={name} className={summary ? undefined : 'more'}>
            <strong>{name}.</strong> {summary}{summary && ' '}<span className="more">{details}</span>
          </p>
        ))}
      </div>
      <button type="button" className="read-more text-link" aria-expanded={open} aria-controls={id} onClick={toggle}>
        {open ? 'Show less' : 'Read more'}
      </button>
    </>
  )
}

export default function Experience() {
  return (
    <section className="section wrap" id="experience" tabIndex="-1">
      <h2>Experience</h2>
      <ol className="jobs">
        {experience.map(job => (
          <li key={job.id} className="job">
            <div className="job-head">
              <h3>{job.title}</h3>
              <p>{job.company}</p>
              <p className="date">{job.date}</p>
            </div>
            <div className="job-body">
              {job.description.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              {job.highlights && <Highlights id={`job-${job.id}`} items={job.highlights} />}
              <ul className="stack" aria-label="Tools used">
                {job.stack.map(tech => <li key={tech}>{tech}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
