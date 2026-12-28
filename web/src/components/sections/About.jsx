const facts = [
  ['Degree', 'B.Tech CSE, VIT Chennai, 2026'],
  ['Research', 'VM placement at CeAT'],
  ['Community', 'Grew the DAO Community by 50%'],
  ['Mentoring', '25+ blockchain developers'],
  ['Events', 'Organized five hackathons'],
]

export default function About() {
  return (
    <section className="section wrap" id="about" tabIndex="-1">
      <h2>About me</h2>
      <div className="about">
        <div className="about-text">
          <p>I’m Puneet, a software engineer in India. I finished my B.Tech in Computer Science at VIT Chennai in 2026, and since March that year I’ve been a <strong>Product Developer at Hyr.works</strong>, an AI recruiting platform.</p>
          <p>I built three of its products. <strong>Hyr Agent</strong> finds, contacts and screens candidates. <strong>Hyr Live</strong> is a Chrome extension that helps interviewers during a call by suggesting what to ask next. <strong>Hyr Assessments</strong>, made for McDonald’s India, scores recorded interviews and shows the part of the transcript behind each score.</p>
          <p>Before Hyr I did a few internships: moving Node.js services to Go at Apoliums, researching VM placement at VIT’s CeAT lab, and backend work at Daira Edtech and IIT Bombay.</p>
          <p>In college I was Blockchain Lead at HackClub VIT and ran outreach and web for the DAO Community, organizing hackathons and guiding student teams.</p>
          <p>Away from the keyboard I like science-fiction films, minimalist design and long conversations. I also like cooking and staying fit, and those two don’t always get along.</p>
          <p>If you’re working on something interesting, or just want to say hi, email me at <a href="mailto:puneetchandna@zohomail.in">puneetchandna@zohomail.in</a>.</p>
        </div>
        <dl className="facts">
          {facts.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}
