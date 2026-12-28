export const projects = [
  {
    id: 7,
    name: "0DTE Dealer Gamma Exposure Monitor",
    description: "A live dashboard for S&P 500 options that expire the same day. It estimates how much dealers will have to buy or sell as the index moves, and the price where that pressure flips direction. You can also replay past sessions and backtest against them.",
    stack: ["FastAPI", "Next.js", "PostgreSQL", "WebSocket"],
    year: 2026,
    url: "https://github.com/puneet-chandna/0DTE-dealer-gamma",
    figure: "gammaExposure",
    figureLabel: "Bar chart of gamma exposure by strike, with a moving spot price and the zero gamma strike marked"
  },
  {
    id: 8,
    name: "Lattora",
    description: "A terminal app for running VM placement experiments: which virtual machine should go on which server? Compare four algorithms, watch a run as it happens, and come back to the inputs and results later. Works offline on Linux and Apple Silicon Macs.",
    stack: ["Python", "Textual", "Java 21", "CloudSim Plus"],
    year: 2026,
    url: "https://github.com/puneet-chandna/Lattora",
    figure: "vmPlacement",
    figureLabel: "The same virtual machines placed on servers by first fit and by best fit, side by side"
  },
  {
    id: 10,
    name: "ARGUS",
    description: "Reads a motor insurance policy PDF, works out the broker’s commission from the insurer’s rate card, and shows the exact cell it came from. If the evidence isn’t there, it says so instead of guessing. Built for Vaatun’s Insurance Rater Agent Challenge.",
    stack: ["Next.js", "TypeScript", "Supabase", "OCR"],
    year: 2026,
    url: "https://github.com/puneet-chandna/ARGUS",
    figure: "rateCard",
    figureLabel: "A policy’s fuel and zone being looked up in a rate card until one cell is selected"
  },
  {
    id: 9,
    name: "Requests Native",
    description: "An unofficial Rust rewrite of Python’s Requests library that keeps the same API, right down to sessions, streaming, errors and custom adapters. You can also skip Python and use the HTTP engine directly from Rust.",
    stack: ["Rust", "Python", "PyO3", "Tokio"],
    year: 2026,
    url: "https://github.com/puneet-chandna/requests-native",
    figure: "httpEngine",
    figureLabel: "Python and Rust callers sharing one HTTP engine, with responses streaming back in chunks"
  },
  {
    id: 1,
    name: "ASCII Video Insanity",
    description: "What if I could watch Shrek in my terminal? This plays any video as full-color text. You can switch character sets and trade detail for smoother playback.",
    stack: ["Python", "OpenCV", "NumPy", "ANSI"],
    year: 2025,
    url: "https://github.com/puneet-chandna/ascii-video-insanity",
    figure: "asciiVideo",
    figureLabel: "A rotating ring rendered in text characters"
  },
  {
    id: 3,
    name: "Emotion-Aware Movie Recommender",
    description: "A research notebook that reads plot descriptions and labels movies by mood, including mixed ones, then charts how they group together.",
    stack: ["Python", "Sentence-BERT", "spaCy", "Jupyter"],
    year: 2025,
    url: "https://github.com/puneet-chandna/Emotion-Aware-Movie-Recommendation-System-Using-Hybrid-Emotional-States",
    figure: "movieMoods",
    figureLabel: "Films drifting into clusters for joy, fear and sadness, with mixed moods in between"
  },
  {
    id: 4,
    name: "Crop Stress Detection Model",
    description: "Spots salt stress in paddy and okra from lab measurements of the plants. It combines an attention LSTM with XGBoost and reads eight days of data at a time. It got 97% accuracy on 12 plants it had never seen.",
    stack: ["Python", "LSTM", "XGBoost", "Scikit-learn", "Attention"],
    year: 2025,
    url: "https://github.com/puneet-chandna/Crop-Stress-Detection-Model",
    figure: "cropStress",
    figureLabel: "An eight-day window sliding over two plants’ readings and labelling each one healthy or stressed"
  },
  {
    id: 5,
    name: "Water Brakes",
    description: "Give it survey data for a piece of land and it maps where water could collect or drain. It groups the land by slope and elevation, suggests where to dig swales and trenches, and lets you download the data and a report.",
    stack: ["Streamlit", "Python", "Plotly"],
    year: 2024,
    url: "https://water-brakes.streamlit.app/",
    figure: "waterMap",
    figureLabel: "Water drops running down a contour map and collecting in low ground"
  }
];

export const experience = [
  {
    id: 4,
    title: "Product Developer",
    company: "Hyr.works (Zofa AI Solutions Pvt. Ltd.)",
    date: "Mar 2026 – Present",
    description: [
      "I built Hyr Agent, a recruiting assistant you can chat with. It finds candidates, reaches out, screens them over voice and schedules interviews, with a person approving the steps that need it.",
      "Hyr Live is mine as well, a Chrome extension for interviewers. During a call it shows the candidate’s background and suggests questions and follow-ups, using the job description, the resume and what’s being said.",
      "Then there’s Hyr Assessments for McDonald’s India, which I built on my own, from the database through to production. It records interviews, transcribes and translates them, and scores both the candidate and the interviewer against set criteria. Every score comes with the part of the transcript behind it, so reviewers can check it.",
      "I also helped the team build multi-stage AI interviews that can be customized for each role.",
      "A good part of the job is keeping all of this running. I’ve fixed 100+ bugs I found myself and 20+ that clients reported, locked down access so customers can’t see each other’s data, and set up monitoring and alerts across five services. I also rebuilt interview recording to save in two-minute chunks, so a dropped connection doesn’t cost you the whole interview.",
      "The hyr.works website is mine too. I went through 16+ prototypes before settling on one."
    ],
    stack: ["Next.js", "Java", "Python", "PostgreSQL", "Supabase", "FFmpeg", "Grafana", "Sentry"]
  },
  {
    id: 0,
    title: "Backend Engineering Intern",
    company: "Apoliums Infotech India Pvt. Ltd.",
    date: "Dec 2025 – Jan 2026",
    description: [
      "I moved older Node.js services to Go, reworked the MySQL schemas behind them to bring API latency down, and deployed the new APIs on Google Cloud."
    ],
    stack: ["Go", "Gin", "MySQL", "Google Cloud"]
  },
  {
    id: 1,
    title: "Research Intern",
    company: "Centre for e-Automation Technologies (CeAT), VIT Chennai",
    date: "May 2025 – Jul 2025",
    description: [
      "I worked on VM placement: deciding which physical server each virtual machine should run on. I built a simulation framework to test the Hippopotamus Optimization algorithm (yes, that’s its real name) across different data center setups, with experiments that can be re-run and checked."
    ],
    stack: ["Java", "CloudSim Plus"]
  },
  {
    id: 2,
    title: "Full Stack Developer Intern",
    company: "Daira Edtech Pvt Limited",
    date: "Dec 2024 – Feb 2025",
    description: [
      "I built an activity management system for faculty and external reviewers, each with their own level of access. I also cleaned up the student progress code and added server-side tests to deal with API errors."
    ],
    stack: ["Node.js", "MongoDB", "JWT"]
  },
  {
    id: 3,
    title: "Web Development Intern",
    company: "Indian Institute of Technology Bombay (IIT Bombay)",
    date: "Sept 2024 – Oct 2024",
    description: [
      "I cut data payloads by 90% for people on slow connections, sped up database queries and added input validation."
    ],
    stack: ["Node.js", "Joi"]
  }
];

export const skills = [
  { group: "Languages", items: ["Python", "Rust", "TypeScript", "JavaScript", "Go", "C++"] },
  { group: "Web and backend", items: ["React", "Next.js", "Node.js", "FastAPI"] },
  { group: "Data", items: ["PostgreSQL", "MongoDB", "Supabase"] },
  { group: "Cloud and tools", items: ["AWS", "Google Cloud", "Docker", "Linux", "Git"] },
  { group: "AI", items: ["Applied AI", "AI agents", "Machine learning", "PyTorch"] }
];

export const featuredCert = {
  name: "Professional Cloud Architect",
  issuer: "Google Cloud",
  type: "Certification",
  badge: "/professional-cloud-architect-certification.png",
  url: "https://www.credly.com/badges/5be24c81-d882-476b-bd82-0504a3ab46f3/public_url"
};

export const courseCerts = [
  { name: "Introduction to Cybersecurity", issuer: "Cisco" },
  { name: "Introduction to Packet Tracer", issuer: "Cisco" },
  { name: "Load Balancing on Compute Engine", issuer: "Google Cloud" },
  { name: "C++ Intermediate", issuer: "Sololearn" },
  { name: "HTML and CSS in Depth", issuer: "Coursera" },
  { name: "Programming with JavaScript", issuer: "Coursera" },
  { name: "React Basics", issuer: "Coursera" },
  { name: "SQL Course", issuer: "Coursera" }
];

export const credlyProfile = "https://www.credly.com/users/puneet-chandna.ea5ad5b2";

export const socialLinks = {
  github: "https://github.com/puneet-chandna",
  linkedin: "https://www.linkedin.com/in/puneet-chandna",
  email: "puneetchandna@zohomail.in",
  website: "https://puneetchandna.com"
};
