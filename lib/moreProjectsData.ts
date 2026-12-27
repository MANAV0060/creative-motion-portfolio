export interface ArchiveProject {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  category: 'Hackathon' | 'AI & ML' | 'Full Stack' | 'Systems & Tools';
  badge?: string;
  description: string;
  tech: string[];
  repoUrl: string;
  liveUrl?: string;
  accentColor: string;
}

export const MORE_PROJECTS: ArchiveProject[] = [
  {
    id: 'aeris-twin',
    num: '01',
    title: 'AERIS-TWIN 3.0',
    subtitle: 'AI-Enabled Tactical UAV Digital Twin',
    category: 'Hackathon',
    badge: 'SIH 2026',
    description:
      'Defence & aerospace digital twin prototype built for Smart India Hackathon 2026, synthesizing avionics telemetry with physics-informed models for tactical MALE UAV monitoring.',
    tech: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Python'],
    repoUrl: 'https://github.com/MANAV0060/SIH-PROJECT',
    liveUrl: 'https://sih-project-pied.vercel.app/',
    accentColor: '#f97316',
  },
  {
    id: 'fraudshield-nhcx',
    num: '02',
    title: 'FraudShield-NHCX',
    subtitle: 'Real-Time Health Claim Fraud Intelligence',
    category: 'Hackathon',
    badge: 'SIH 2026',
    description:
      'Explainable real-time fraud detection and decision-support engine for ABDM & NHCX (FHIR R4 compliant) achieving 98.4% Kaggle precision, 0.6% false positives, and 150ms scoring latency.',
    tech: ['Python', 'JavaScript', 'HTML/CSS', 'Docker', 'FHIR R4'],
    repoUrl: 'https://github.com/MANAV0060/Fraudshield',
    accentColor: '#10b981',
  },
  {
    id: 'netsentinel',
    num: '03',
    title: 'NetSentinel',
    subtitle: 'Campus Router Health 360',
    category: 'AI & ML',
    badge: 'Telemetry AI',
    description:
      'Campus-wide network operations command center with a CSV telemetry-to-diagnosis pipeline combining health scoring, peer baselines, temporal trends, deterministic recommendations, and AI diagnosis.',
    tech: ['TypeScript', 'Python', 'HTML/CSS', 'Telemetry'],
    repoUrl: 'https://github.com/MANAV0060/Campus-Router-Health-360-',
    liveUrl: 'https://campus-router-health-360-six.vercel.app/',
    accentColor: '#0ea5e9',
  },
  {
    id: 'cineflow',
    num: '04',
    title: 'Cineflow',
    subtitle: 'Cinematic Web Streaming Platform',
    category: 'Full Stack',
    description:
      'Next-generation web streaming platform pairing a Python 3.11 Flask backend and Dockerized deployment with a Tailwind CSS frontend hosted on Vercel.',
    tech: ['Python 3.11', 'Flask', 'Tailwind CSS', 'Kotlin', 'Docker'],
    repoUrl: 'https://github.com/MANAV0060/Cineflow',
    liveUrl: 'https://cineflow-mocha.vercel.app/',
    accentColor: '#e11d48',
  },
  {
    id: 'clever-speller',
    num: '05',
    title: 'Clever Speller',
    subtitle: 'Gamified AI Spelling Platform',
    category: 'AI & ML',
    description:
      'Gamified spelling learning web app with personalized rule lessons, boss fights, daily quests, dictation practice, Spelling DNA mistake analysis, and Gemini AI coaching.',
    tech: ['TypeScript', 'JavaScript', 'PLpgSQL', 'Gemini AI'],
    repoUrl: 'https://github.com/MANAV0060/clever-speller',
    liveUrl: 'https://clever-speller.vercel.app/',
    accentColor: '#8b5cf6',
  },
  {
    id: 'keychron-dial',
    num: '06',
    title: 'Keychron Radial Dial HUD',
    subtitle: 'Surface Dial-Style On-Screen HUD',
    category: 'Systems & Tools',
    description:
      'Transforms any mechanical keyboard rotary encoder knob into a fluid circular Windows HUD built in PyQt6 with < 2.8 MB idle RAM and 0.0% idle CPU footprint.',
    tech: ['Python 3.10+', 'PyQt6', 'Windows API', 'Batch'],
    repoUrl: 'https://github.com/MANAV0060/Keychron',
    accentColor: '#2563eb',
  },
  {
    id: 'needle-art',
    num: '07',
    title: 'Needle Art Generator',
    subtitle: 'Perforation Template Studio',
    category: 'Systems & Tools',
    description:
      'High-precision browser studio converting portraits, photos, and vector artwork into printable paper prick and perforation templates with multi-mode outline tracing.',
    tech: ['Vite 6', 'JavaScript (ES6+)', 'HTML/CSS', 'Canvas'],
    repoUrl: 'https://github.com/MANAV0060/needle-art',
    accentColor: '#ec4899',
  },
  {
    id: 'ai-resume-analyzer',
    num: '08',
    title: 'AI Resume Analyzer',
    subtitle: 'Full-Stack React Router Application',
    category: 'Full Stack',
    description:
      'Full-stack resume analysis application built on React Router with SSR, TypeScript, Tailwind CSS, asset bundling, and Dockerized deployment.',
    tech: ['React Router', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Docker'],
    repoUrl: 'https://github.com/MANAV0060/Ai--Resume-analyzer',
    accentColor: '#6366f1',
  },
];
