import { featuredCert, credlyProfile } from '../../data/portfolio'

export default function Certifications() {
  return (
    <section className="section wrap" id="certifications" tabIndex="-1">
      <h2>Certifications</h2>
      <div className="certs">
        <img src={featuredCert.badge} alt="" width="176" height="176" loading="lazy" decoding="async" />
        <div>
          <a href={featuredCert.url} target="_blank" rel="noopener noreferrer" className="cert">
            <strong>{featuredCert.name}</strong>
            {featuredCert.issuer}
          </a>
          <a className="text-link" href={credlyProfile} target="_blank" rel="noopener noreferrer">All credentials on Credly ↗</a>
        </div>
      </div>
    </section>
  )
}
