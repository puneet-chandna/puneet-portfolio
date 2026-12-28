import { experience } from '../../data/portfolio'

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
