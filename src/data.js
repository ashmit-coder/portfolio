// All site content lives here — edit this file to update the page.

export const CONTACT_EMAIL = "ashmitjagtap2209.work@gmail.com";

export const links = {
  resume:
    "https://drive.google.com/file/d/1gJG4tdB8m9aDtxlYfDt7EKk_WswNaTXs/view?usp=sharing",
  github: "https://github.com/ashmit-coder",
  linkedin: "https://www.linkedin.com/in/ashmit-jagtap",
  strava: "https://strava.app.link/syVz6EPsr8b",
};

export const experience = [
  {
    org: "Even Healthcare",
    url: "https://www.linkedin.com/company/even-healthcare/",
    role: "Software Engineer",
    period: "2025 — now",
    points: [
      "Lead finance integrations, including payouts for visiting consultant doctors.",
      "Own the reliability of the company-wide invoicing pipeline.",
      "Built a service that replicates Firestore into typed PostgreSQL tables.",
      "Moved company email from Mailgun to Amazon SES behind a vendor-agnostic layer.",
    ],
  },
  {
    org: "GoQuant",
    url: "https://www.linkedin.com/company/goquant/",
    role: "Backend Intern",
    period: "2025",
    points: [
      "Worked on a low-latency C++ order execution system for crypto exchanges.",
    ],
  },
  {
    org: "Google Summer of Code · AsyncAPI",
    url: "https://summerofcode.withgoogle.com/archive/2024/projects/ss5N4XGF",
    role: "Open Source Contributor",
    period: "2024",
    points: [
      "Led development of the AsyncAPI Conf on Tour 2024 website.",
    ],
  },
  {
    org: "Moneyhealth.ai",
    role: "Backend Intern",
    period: "2024",
    points: ["Built the backend for Artha, a personal finance chatbot."],
  },
];

export const projects = [
  {
    name: "CollabLab",
    stack: "TypeScript · Socket.io · Redis · PostgreSQL",
    blurb: "A real-time collaborative whiteboard.",
    code: "https://github.com/ashmit-coder/CollabLab",
    live: "https://collab-lab-rho.vercel.app",
  },
  {
    name: "ToneCraft",
    stack: "NLP · Amazon Polly · Solidity",
    blurb: "Written work turned into narrated audiobooks, sold as NFTs.",
    code: "https://github.com/ashmit-coder/ToneCraft_final",
    live: "https://tone-craft-frontend.vercel.app",
  },
  {
    name: "Interview.io",
    stack: "Next.js · Flask · WebRTC",
    blurb: "AI interviews with tailored questions, live video and transcription.",
    code: "https://github.com/ashmit-coder/Interview.io",
  },
];

// Covers live in public/books/ (from Open Library).
export const books = [
  { title: "Meditations", author: "Marcus Aurelius", cover: "/books/meditations.jpg" },
  { title: "Can't Hurt Me", author: "David Goggins", cover: "/books/cant-hurt-me.jpg" },
  { title: "Shoe Dog", author: "Phil Knight", cover: "/books/shoe-dog.jpg" },
  { title: "Dune", author: "Frank Herbert", cover: "/books/dune.jpg" },
  { title: "Steve Jobs", author: "Walter Isaacson", cover: "/books/steve-jobs.jpg" },
  { title: "The Metamorphosis", author: "Franz Kafka", cover: "/books/metamorphosis.jpg" },
  { title: "Kitchen Confidential", author: "Anthony Bourdain", cover: "/books/kitchen-confidential.jpg" },
  { title: "The Subtle Art of Not Giving a F*ck", author: "Mark Manson", cover: "/books/subtle-art.jpg" },
];

export const also = [
  "Maintainer and Technical Steering Committee member, AsyncAPI Initiative.",
  "B.Tech, Computer Science — IIIT Pune, 2026.",
  "Go, TypeScript, C++, Python. GCP, PostgreSQL, Redis, Docker.",
];
