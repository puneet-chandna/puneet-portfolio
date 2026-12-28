import { skills } from '../../data/portfolio'

export default function Skills() {
  return (
    <section className="section wrap" id="skills" tabIndex="-1">
      <h2>Skills</h2>
      <dl className="skills">
        {skills.map(({ group, items }) => (
          <div key={group}>
            <dt>{group}</dt>
            <dd><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
