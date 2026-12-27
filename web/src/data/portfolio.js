import { 
  SiPython, SiRust, SiTypescript, SiJavascript, SiGo, SiCplusplus, SiReact,
  SiNodedotjs, SiNextdotjs, SiMongodb, SiPostgresql, 
  SiDocker, SiLinux, SiGit,
  SiPytorch, SiGooglecloud, SiFastapi, SiSupabase
} from 'react-icons/si'
import { FaAws, FaBrain, FaRobot } from 'react-icons/fa'

export const projects = [
  {
    id: 7,
    name: "0DTE Dealer Gamma Exposure Monitor",
    description: "A live dashboard for S&P 500 options that expire the same day. It estimates how much dealers will have to buy or sell as the index moves, and the price where that pressure flips direction. You can also replay past sessions and backtest against them.",
    stack: ["FastAPI", "Next.js", "PostgreSQL", "WebSocket"],
    year: 2026,
    status: "Live",
    url: "https://github.com/puneet-chandna/0DTE-dealer-gamma",
    image: "/projects/gex.webp"
  },
  {
    id: 8,
    name: "Lattora",
    description: "A terminal app for running VM placement experiments: which virtual machine should go on which server? Compare four algorithms, watch a run as it happens, and come back to the inputs and results later. Works offline on Linux and Apple Silicon Macs.",
    stack: ["Python", "Textual", "Java 21", "CloudSim Plus"],
    year: 2026,
    status: "Live",
    url: "https://github.com/puneet-chandna/Lattora",
    image: "/projects/lattora.png",
    imageFit: "contain"
  },
  {
    id: 10,
    name: "ARGUS",
    description: "Reads a motor insurance policy PDF, works out the broker’s commission from the insurer’s rate card, and shows the exact cell it came from. If the evidence isn’t there, it says so instead of guessing. Built for Vaatun’s Insurance Rater Agent Challenge.",
    stack: ["Next.js", "TypeScript", "Supabase", "OCR"],
    year: 2026,
    status: "Live",
    url: "https://github.com/puneet-chandna/ARGUS",
    image: "/projects/argus.webp",
    imageFit: "contain"
  },
  {
    id: 9,
    name: "Requests Native",
    description: "An unofficial Rust rewrite of Python’s Requests library that keeps the same API, right down to sessions, streaming, errors and custom adapters. You can also skip Python and use the HTTP engine directly from Rust.",
    stack: ["Rust", "Python", "PyO3", "Tokio"],
    year: 2026,
    status: "Live",
    url: "https://github.com/puneet-chandna/requests-native",
    image: "/projects/requests-native.png"
  },
  {
    id: 1,
    name: "ASCII Video Insanity",
    description: "What if I could watch Shrek in my terminal? This plays any video as full-color text. You can switch character sets and trade detail for smoother playback.",
    stack: ["Python", "OpenCV", "NumPy", "ANSI"],
    year: 2025,
    status: "Live",
    url: "https://github.com/puneet-chandna/ascii-video-insanity",
    image: "/projects/ascii.webp"
  },
  {
    id: 3,
    name: "Emotion-Aware Movie Recommender",
    description: "A research notebook that reads plot descriptions and labels movies by mood, including mixed ones, then charts how they group together.",
    stack: ["Python", "Sentence-BERT", "spaCy", "Jupyter"],
    year: 2025,
    status: "Live",
    url: "https://github.com/puneet-chandna/Emotion-Aware-Movie-Recommendation-System-Using-Hybrid-Emotional-States",
    image: "/projects/movie.webp"
  },
  {
    id: 4,
    name: "Crop Stress Detection Model",
    description: "Spots salt stress in paddy and okra from lab measurements of the plants. It combines an attention LSTM with XGBoost and reads eight days of data at a time. It got 97% accuracy on 12 plants it had never seen.",
    stack: ["Python", "LSTM", "XGBoost", "Scikit-learn", "Attention"],
    year: 2025,
    status: "Live",
    url: "https://github.com/puneet-chandna/Crop-Stress-Detection-Model",
    image: "/projects/crop.webp"
  },
  {
    id: 5,
    name: "Water Brakes",
    description: "Give it survey data for a piece of land and it maps where water could collect or drain. It groups the land by slope and elevation, suggests where to dig swales and trenches, and lets you download the data and a report.",
    stack: ["Streamlit", "Python", "Plotly"],
    year: 2024,
    status: "Live",
    url: "https://water-brakes.streamlit.app/",
    image: "/projects/water.webp"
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
  { name: "Python", icon: SiPython, color: "#3776AB" },
  { name: "Rust", icon: SiRust, color: "#DEA584" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
  { name: "Go", icon: SiGo, color: "#00ADD8" },
  { name: "C++", icon: SiCplusplus, color: "#00599C" },
  { name: "React", icon: SiReact, color: "#61DAFB" },
  { name: "Node.js", icon: SiNodedotjs, color: "#339933" },
  { name: "Next.js", icon: SiNextdotjs, color: "#FFFFFF" },
  { name: "FastAPI", icon: SiFastapi, color: "#009688" },
  { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1" },
  { name: "Supabase", icon: SiSupabase, color: "#3ECF8E" },
  { name: "AWS", icon: FaAws, color: "#FF9900" },
  { name: "Google Cloud", icon: SiGooglecloud, color: "#4285F4" },
  { name: "Docker", icon: SiDocker, color: "#2496ED" },
  { name: "Linux", icon: SiLinux, color: "#FCC624" },
  { name: "Git", icon: SiGit, color: "#F05032" },
  { name: "Applied AI", icon: FaBrain, color: "#C084FC" },
  { name: "AI Agents", icon: FaRobot, color: "#61DAFB" },
  { name: "ML/PyTorch", icon: SiPytorch, color: "#EE4C2C" }
];

export const featuredCert = {
  name: "Professional Cloud Architect",
  issuer: "Google Cloud",
  type: "Certification",
  badge: "/professional-cloud-architect-certification.png",
  url: "https://www.credly.com/badges/5be24c81-d882-476b-bd82-0504a3ab46f3/public_url"
};

export const courseCerts = [
  { name: "Introduction to Cybersecurity", issuer: "Cisco", color: "#049fd9" },
  { name: "Introduction to Packet Tracer", issuer: "Cisco", color: "#049fd9" },
  { name: "Load Balancing on Compute Engine", issuer: "Google Cloud", color: "#4285F4" },
  { name: "C++ Intermediate", issuer: "Sololearn", color: "#41c473" },
  { name: "HTML and CSS in Depth", issuer: "Coursera", color: "#0056d2" },
  { name: "Programming with JavaScript", issuer: "Coursera", color: "#0056d2" },
  { name: "React Basics", issuer: "Coursera", color: "#0056d2" },
  { name: "SQL Course", issuer: "Coursera", color: "#0056d2" }
];

export const credlyProfile = "https://www.credly.com/users/puneet-chandna.ea5ad5b2";

export const socialLinks = {
  github: "https://github.com/puneet-chandna",
  linkedin: "https://www.linkedin.com/in/puneet-chandna",
  email: "puneetchandna@zohomail.in",
  website: "https://puneetchandna.com"
};
