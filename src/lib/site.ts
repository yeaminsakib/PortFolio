/**
 * Static profile content. Projects, posts and inbox live in the database;
 * everything that rarely changes (bio, education, experience) lives here.
 */

export const site = {
  name: "Md. Yeamin Islam Sakib",
  shortName: "Yeamin Sakib",
  initials: "YS",
  headline: "Cyber Security Researcher & Web Security Engineer",
  tagline:
    "M.Sc. Cyber Security candidate at BUP and IT engineer at Independent Television. I research threats, assess vulnerabilities and build secure, fast websites for clients.",
  researchTarget: "Funded graduate research in Cyber Security — threat intelligence, phishing & digital forensics",
  location: "Gazipur, Bangladesh",
  timezone: "Asia/Dhaka",
  email: "yeaminsakib@gmail.com",
  availability: "Open for Freelance Projects & Research Collaborations",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  cv: {
    academic: "/cv/academic-cv.pdf",
    professional: "/cv/professional-resume.pdf",
  },
  links: {
    github: "https://github.com/yeaminsakib",
    linkedin: "https://www.linkedin.com/in/yeaminsakib",
    tryhackme: "https://tryhackme.com/p/Mr.Caraxes",
    credly: "https://www.credly.com/badges/21a2bc4c-8b3d-46e3-b0ae-9c8683b427ce/linked_in_profile",
  },
} as const;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/professional", label: "Professional" },
  { href: "/academic", label: "Academic" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const;

export const stats = [
  { value: "M.Sc.", label: "Cyber Security · BUP (ongoing)" },
  { value: "3.4", label: "CGPA · B.Sc. in CSE, BAUST" },
  { value: "24/7", label: "Broadcast IT operations at ITV" },
  { value: "15+", label: "Security tools in daily practice" },
] as const;

export const skillGroups = [
  { title: "Vulnerability Assessment & Pentesting", items: ["Burp Suite", "Metasploit", "Nmap", "Nessus", "Acunetix", "WPScan"] },
  { title: "Security Monitoring & Compliance", items: ["Wazuh", "SIEM", "ISO 27001", "ISMS", "ISO 42001", "Incident Response"] },
  { title: "Forensics, Threat Intel & Malware", items: ["Autopsy", "Volatility", "Shodan", "Censys", "Maltego", "OSINT Framework", "Process Hacker", "TCPView"] },
  { title: "Web Security", items: ["WordPress Security", "Wordfence", "Sucuri", "Cloudflare", "Malware Remediation", "Website Hardening"] },
  { title: "Networking & Systems", items: ["Wireshark", "TCP/IP", "DNS", "DHCP", "Subnetting", "Routing & Switching", "Linux", "Windows"] },
  { title: "Programming & Tools", items: ["Python", "C++", "Node.js", "React.js", "MySQL", "Git", "GitHub", "VMware"] },
] as const;

export const marqueeStack = [
  "Burp Suite", "Metasploit", "Nmap", "Nessus", "Wireshark", "Wazuh", "Autopsy", "Volatility",
  "Shodan", "Maltego", "WPScan", "Wordfence", "Cloudflare", "Python", "React", "Node.js",
  "MySQL", "Linux", "ISO 27001", "Git",
];

export const services = [
  {
    icon: "ShieldCheck",
    title: "WordPress Security Hardening",
    description: "Vulnerability scans, malware detection & cleanup, login protection, WAF setup and a written hardening report.",
    deliverables: ["WPScan / Sucuri / Wordfence audit", "Malware remediation", "Cloudflare WAF"],
  },
  {
    icon: "ScanSearch",
    title: "Vulnerability Assessment",
    description: "Web and network assessments with Burp Suite, Nmap and Nessus — findings ranked by risk, with clear remediation steps and re-testing.",
    deliverables: ["Risk-rated findings", "Remediation guidance", "Re-test after fixes"],
  },
  {
    icon: "LayoutTemplate",
    title: "WordPress Website Development",
    description: "Business websites built on WordPress — fast, responsive and secure from day one.",
    deliverables: ["Theme setup & customisation", "Responsive pages", "Secure-by-default config"],
  },
  {
    icon: "Layers",
    title: "Full-Stack Web Applications",
    description: "Custom web apps and dashboards with React, Node.js and SQL databases, with authentication done properly.",
    deliverables: ["React front end", "Node.js API", "MySQL / PostgreSQL"],
  },
  {
    icon: "Workflow",
    title: "Python Automation",
    description: "Scripts and small tools that remove repetitive manual work — data entry, reporting, file processing.",
    deliverables: ["Process analysis", "Python tooling", "Documentation"],
  },
  {
    icon: "Gauge",
    title: "Performance & CDN Setup",
    description: "Cloudflare configuration, caching and TLS so your site loads fast and stays online.",
    deliverables: ["DNS & TLS", "Caching rules", "Uptime hygiene"],
  },
] as const;

export const experience = [
  {
    role: "Junior IT Engineer",
    org: "Independent Television",
    location: "Tejgaon, Dhaka",
    period: "Sep 2025 — Present",
    points: [
      "Monitor broadcast and IT infrastructure to keep systems available in a 24/7 live production environment.",
      "Perform server and network maintenance; troubleshoot hardware, software and network issues using TCP/IP, DNS, DHCP and Wireshark.",
      "Built a Python application that automates server-side data entry, replacing a manual workflow.",
      "Provide IT support for broadcast and corporate systems.",
    ],
    tags: ["Infrastructure", "Networking", "Python", "Support"],
  },
  {
    role: "Freelance WordPress Developer & Security Consultant",
    org: "Independent",
    location: "Remote",
    period: "Ongoing",
    points: [
      "Built WordPress websites for clients including EEATDIGITAL and mlhomesbd.",
      "Apply vulnerability scanning and access hardening with Wordfence, Sucuri, WPScan and Cloudflare.",
    ],
    tags: ["WordPress", "Web Security"],
  },
] as const;

export const education = [
  {
    degree: "M.Sc. in Cyber Security",
    institution: "Bangladesh University of Professionals (BUP)",
    period: "2025 — Present",
    detail: "Group research: threat intelligence via spam & phishing email analysis.",
  },
  {
    degree: "B.Sc. in Computer Science & Engineering",
    institution: "Bangladesh Army University of Science and Technology (BAUST)",
    period: "2020 — 2024",
    result: "CGPA 3.4 / 4.0",
    detail: "Thesis: Bangla digit recognition on air writing using deep learning.",
  },
  {
    degree: "Higher Secondary Certificate (Science)",
    institution: "Rajuk Uttara Model College",
    period: "2018 — 2019",
    result: "GPA 5.0 / 5.0",
  },
  {
    degree: "Secondary School Certificate (Science)",
    institution: "Safiuddin Sarkar Academy",
    period: "2016 — 2017",
    result: "GPA 5.0 / 5.0",
  },
] as const;

export const thesis = {
  title: "Bangla Digit Recognition on Air Writing Using Deep Learning Techniques",
  type: "B.Sc. Thesis",
  institution: "Department of CSE, Bangladesh Army University of Science and Technology (BAUST)",
  year: 2024,
  abstract:
    "Air writing lets users trace characters in free space for contactless input, but existing work focuses largely on Latin scripts. This thesis develops a deep learning model that recognises Bangla digits written in the air. A computer-vision pipeline tracks the fingertip to reconstruct each written trajectory, which is then classified by a neural network trained on the ten Bangla numerals. The resulting system performs real-time, contactless Bangla digit recognition with high accuracy.",
  keywords: ["Air writing", "Bangla digits", "Deep learning", "Computer vision", "Gesture tracking"],
  repoUrl: "https://github.com/yeaminsakib/Bangla-Digit-Recognition",
  bibtex: `@thesis{sakib2024bangla,
  author      = {Sakib, Md. Yeamin Islam},
  title       = {Bangla Digit Recognition on Air Writing Using Deep Learning Techniques},
  type        = {B.Sc. thesis},
  institution = {Bangladesh Army University of Science and Technology},
  year        = {2024}
}`,
  apa: "Sakib, M. Y. I. (2024). Bangla digit recognition on air writing using deep learning techniques [B.Sc. thesis, Bangladesh Army University of Science and Technology].",
};

export const researchInterests = [
  "Cyber Threat Intelligence",
  "Phishing & Email Security",
  "Vulnerability Assessment",
  "Digital Forensics",
  "Malware Behaviour Analysis",
  "Security Monitoring (SIEM)",
  "Applied Deep Learning & Computer Vision",
];

export const studyAreas = [
  "Information Security Management (ISO 27001 / ISMS)",
  "Network Security",
  "Digital Forensics",
  "Malware Analysis",
  "Threat Intelligence & OSINT",
  "Web Application Security",
  "Deep Learning",
  "Computer Vision",
  "Computer Networks",
];

/** Newest first. */
export const credentials = [
  {
    year: "2026",
    title: "Network Security — Cisco Networking Academy",
    issuer: "Cisco · verified badge (Credly)",
    detail: "Device hardening, firewalls, IPS and VPNs across 45 hands-on labs with Cisco hardware and Packet Tracer.",
    href: site.links.credly,
  },
  {
    year: "2026",
    title: "HackerOne Bug Bounty Hunting",
    issuer: "Conference",
  },
  {
    year: "2025",
    title: "Ethical Hacking for Professionals",
    issuer: "Training",
  },
  {
    year: "2024",
    title: "Advanced WordPress Development",
    issuer: "Training",
  },
  {
    year: "Ongoing",
    title: "TryHackMe — hands-on offensive security labs",
    issuer: "Mr.Caraxes",
    href: site.links.tryhackme,
  },
  {
    year: "—",
    title: "Cyber Security Awareness Workshop",
    issuer: "Workshop",
  },
];

export const languages = [
  { name: "Bangla", level: "Native" },
  { name: "English", level: "Fluent" },
];

export const postCategories = [
  { value: "ALL", label: "All" },
  { value: "ENGINEERING", label: "Engineering" },
  { value: "ACADEMIC_RESEARCH", label: "Academic & Research" },
  { value: "FREELANCING", label: "Freelancing" },
] as const;

export function categoryLabel(value: string) {
  return postCategories.find((c) => c.value === value)?.label ?? value;
}
