import { projects } from '../../data/portfolio'
import Figure from '../ui/Figure'

export default function Projects() {
  return (
    <section className="section wrap" id="projects" tabIndex="-1">
      <h2>Projects</h2>
      <p className="lead">The pictures are small simulations of what each project does, running in your browser. They aren’t screenshots, and their numbers are made up.</p>
      <div className="projects">
        {projects.map((project, index) => (
          <article key={project.id} className={index < 4 ? 'project large' : 'project'}>
            <Figure name={project.figure} label={project.figureLabel} />
            <div className="project-text">
              <h3>
                <a href={project.url} target="_blank" rel="noopener noreferrer"
                  aria-label={`${project.name}, ${project.url.includes('github.com') ? 'on GitHub' : 'live app'}`}>{project.name}</a>
              </h3>
              <p>{project.description}</p>
              <ul className="stack" aria-label="Built with">
                {project.stack.map(tech => <li key={tech}>{tech}</li>)}
              </ul>
              <p className="project-link" aria-hidden="true">{project.url.includes('github.com') ? 'GitHub' : 'Live app'} ↗ <span className="date">{project.year}</span></p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
