const facts = [
  ['Degree', 'B.Tech CSE, VIT Chennai, 2026'],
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
          <p>I’m Puneet, a software engineer in India. I finished my B.Tech in Computer Science at VIT Chennai in 2026, and I’ve been a <strong>Product Developer at Hyr.works</strong>, an AI recruiting platform, since March 2026.</p>
          <p>I build and run Hyr’s main hiring tools: an assistant that finds and screens candidates, a browser extension that helps interviewers during a call, and interview scoring you can trace back to the transcript.</p>
          <p>Before that, internships took me through Go backends, cloud research, and full-stack web work.</p>
          <p>In college, I was Blockchain Lead at HackClub VIT and ran outreach and web for the DAO Community, organizing hackathons and guiding student teams.</p>
          <p>Away from the keyboard, I’m into science-fiction films, minimalist design, and long conversations. I also cook and try to stay fit, and those two don’t always get along.</p>
          <p>If you’re working on something interesting or just want to say hi, email me at <a href="mailto:puneetchandna@zohomail.in">puneetchandna@zohomail.in</a>.</p>
        </div>
        <dl className="facts">
          {facts.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}
