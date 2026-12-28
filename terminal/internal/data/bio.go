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

  I build and run its main hiring tools: an assistant that finds and screens candidates, a browser extension that helps interviewers during a call, and interview scoring you can trace back to the transcript.

TECH ARSENAL:
  Python     Rust        Go
  TypeScript JavaScript  Java
  C++        Node.js     React
  Next.js    FastAPI     MongoDB
  PostgreSQL Supabase    AWS/GCP
  Docker     Linux/Git   TensorFlow
  LLMs       AI Agents
  Machine Learning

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
  I built three of the platform's products and help keep the whole thing running.

  Hyr Agent: A recruiting assistant you can chat with. It finds candidates, reaches out, screens them over voice, and schedules interviews, with a person approving the steps that need it.

  Hyr Live: A Chrome extension that helps interviewers during a call. It shows the candidate's background and suggests questions and follow-ups, using the job description, the resume, and what's being said.

  Hyr Assessments: Interview scoring for McDonald's India, which I built on my own, from the database through to production. It records, transcribes, and translates interviews, then scores both the candidate and the interviewer against set criteria. Every score comes with the part of the transcript behind it, so reviewers can check it.

  Custom interviews: I helped build multi-stage AI interviews that can be set up differently for each role.

  Reliability and security: I locked down access so customers can't see each other's data, and set up monitoring and alerts across five services. I also rebuilt interview recording to save in two-minute chunks, so a dropped connection doesn't cost you the whole interview.

  Website: I designed and built the company's site.

  Stack: Next.js, Java, Python, PostgreSQL, Supabase, FFmpeg, Grafana, Sentry

• Backend Engineering Intern @ Apoliums Infotech India Pvt. Ltd.
  Dec 2025 - Jan 2026
  I moved older Node.js services to Go, reworked the MySQL schemas behind them to bring API latency down, and deployed the new APIs on Google Cloud.

  Stack: Go, Gin, MySQL, Google Cloud

• Research Intern @ CeAT, VIT Chennai
  May 2025 - Jul 2025
  I worked on VM placement: deciding which physical server each virtual machine should run on. I built a simulation framework to test the Hippopotamus Optimization algorithm (yes, that's its real name) across different data center setups, with reproducible experiments.

  Stack: Java, CloudSim Plus

• Full Stack Developer Intern @ Daira Edtech
  Dec 2024 - Feb 2025
  I built an activity management system for faculty and external reviewers, each with their own level of access. I also cleaned up the student progress code and added server-side tests to catch API errors.

  Stack: Node.js, MongoDB, JWT

• Web Development Intern @ IIT Bombay
  Sep 2024 - Oct 2024
  I cut data payloads by 90% for people on slow connections, sped up database queries, and added input validation.

  Stack: Node.js, Joi
`
}
