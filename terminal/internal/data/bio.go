package data

// GetBio returns a simplified about me section
func GetBio() string {
	return `> STATUS: ONLINE
> ROLE: PRODUCT DEVELOPER @ HYR.WORKS
> EDUCATION: B.Tech CSE, VIT Chennai
> GRADUATION: 2026 (COMPLETED)

I build AI products, backends, and the occasional thing that runs in a terminal.

CURRENT WORK:
  I've been at Hyr.works, an AI recruiting platform, since March 2026.

  I built three of its products. Hyr Agent finds, contacts and screens candidates. Hyr Live is a Chrome extension that helps interviewers during a call by suggesting what to ask next. Hyr Assessments, made for McDonald's India, scores recorded interviews and shows the part of the transcript behind each score.

TECH ARSENAL:
  Python     Rust        Go
  TypeScript JavaScript  C++
  Node.js    React       Next.js
  FastAPI    MongoDB     PostgreSQL
  Supabase   AWS/GCP     Docker
  Linux/Git  Applied AI  AI Agents
  Machine Learning      PyTorch

ALSO WORKED WITH:
  • Cryptography (AES/SHA-512)
  • Parallel processing
  • Cloud simulation

CERTIFICATION:
  Google Cloud Professional Cloud Architect
`
}

// GetExperience returns work experience/mission log
func GetExperience() string {
	return `MISSION LOG:

• Product Developer @ Hyr.works (Zofa AI Solutions Pvt. Ltd.)
  Mar 2026 - Present
  I built Hyr Agent, a recruiting assistant you can chat with. It finds candidates, reaches out, screens them over voice and schedules interviews, with a person approving the steps that need it.

  Hyr Live is mine as well, a Chrome extension for interviewers. During a call it shows the candidate's background and suggests questions and follow-ups, using the job description, the resume and what's being said.

  Then there's Hyr Assessments for McDonald's India, which I built on my own, from the database through to production. It records interviews, transcribes and translates them, and scores both the candidate and the interviewer against set criteria. Every score comes with the part of the transcript behind it, so reviewers can check it.

  I also helped the team build multi-stage AI interviews that can be customized for each role.

  A good part of the job is keeping all of this running. I've fixed 100+ bugs I found myself and 20+ that clients reported, locked down access so customers can't see each other's data, and set up monitoring and alerts across five services. I also rebuilt interview recording to save in two-minute chunks, so a dropped connection doesn't cost you the whole interview.

  The hyr.works website is mine too. I went through 16+ prototypes before settling on one.

  Stack: Next.js, Java, Python, PostgreSQL, Supabase, FFmpeg, Grafana, Sentry

• Backend Engineering Intern @ Apoliums Infotech India Pvt. Ltd.
  Dec 2025 - Jan 2026
  I moved older Node.js services to Go, reworked the MySQL schemas behind them to bring API latency down, and deployed the new APIs on Google Cloud.

  Stack: Go, Gin, MySQL, Google Cloud

• Research Intern @ CeAT, VIT Chennai
  May 2025 - Jul 2025
  I worked on VM placement: deciding which physical server each virtual machine should run on. I built a simulation framework to test the Hippopotamus Optimization algorithm (yes, that's its real name) across different data center setups, with experiments that can be re-run and checked.

  Stack: Java, CloudSim Plus

• Full Stack Developer Intern @ Daira Edtech
  Dec 2024 - Feb 2025
  I built an activity management system for faculty and external reviewers, each with their own level of access. I also cleaned up the student progress code and added server-side tests to deal with API errors.

  Stack: Node.js, MongoDB, JWT

• Web Development Intern @ IIT Bombay
  Sept 2024 - Oct 2024
  I cut data payloads by 90% for people on slow connections, sped up database queries and added input validation.

  Stack: Node.js, Joi
`
}
