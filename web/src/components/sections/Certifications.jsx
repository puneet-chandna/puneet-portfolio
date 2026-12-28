import { featuredCert, courseCerts, credlyProfile } from '../../data/portfolio'

export default function Certifications() {
  return (
    <section className="section wrap" id="certifications" tabIndex="-1">
      <h2>Certifications</h2>
      <div className="certs">
        <a href={featuredCert.url} target="_blank" rel="noopener noreferrer" className="cert">
          <img src={featuredCert.badge} alt="" width="176" height="176" loading="lazy" decoding="async" />
          <span>
            <strong>{featuredCert.name}</strong>
            {featuredCert.issuer}
          </span>
        </a>
        <div>
          <h3>Courses</h3>
          <ul className="courses">
            {courseCerts.map(({ name, issuer }) => <li key={name}><span>{name}</span><span>{issuer}</span></li>)}
          </ul>
          <a className="text-link" href={credlyProfile} target="_blank" rel="noopener noreferrer">All credentials on Credly ↗</a>
        </div>
      </div>
    </section>
  )
}
