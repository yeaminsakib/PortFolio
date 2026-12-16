import { PrismaClient, Track } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readingTime } from "../src/lib/reading-time";

const prisma = new PrismaClient();

type SeedProject = {
  title: string;
  slug: string;
  summary: string;
  content: string;
  track: Track;
  techStack: string[];
  liveUrl?: string;
  repoUrl?: string;
  paperUrl?: string;
  featured?: boolean;
};

const projects: SeedProject[] = [
  // ─── Professional ───────────────────────────────────────────
  {
    title: "IELTS Computer-Based Testing (CBT) System",
    slug: "ielts-cbt-platform",
    track: Track.PROFESSIONAL,
    featured: true,
    summary:
      "A full-stack IELTS mock examination platform with secure authentication, timed test delivery and an efficient relational data model.",
    techStack: ["Node.js", "React.js", "MySQL", "Authentication", "AI-assisted development"],
    repoUrl: "https://github.com/yeaminsakib/ielts-cbt-platform",
    content: `## Problem
IELTS candidates who want to practise the computer-delivered format rarely get access to a realistic, timed, on-screen exam environment. Paper mock tests do not prepare them for the interface, the timing pressure or the navigation of the real CBT.

## Solution
I architected and built a full-stack mock examination platform that mirrors the computer-delivered IELTS experience:

- **React.js front end** for the timed, sectioned test interface.
- **Node.js API** handling test sessions, submissions and results.
- **MySQL** schema designed for questions, attempts and users, with attention to efficient queries.
- **Secure authentication** so each candidate's attempts and results stay private.

The project was developed end-to-end using AI-driven development tools and deliberate prompt engineering — treating the AI as a pair programmer while owning the architecture, data model and security decisions.

## Outcome
A working CBT-style practice environment (actively being extended) and a repeatable workflow for shipping full-stack features quickly with AI-assisted tooling.

## Tech Stack
Node.js · React.js · MySQL · session-based authentication`,
  },
  {
    title: "WordPress Site Security Hardening",
    slug: "wordpress-security-hardening",
    track: Track.PROFESSIONAL,
    featured: true,
    summary:
      "Vulnerability scanning and layered access hardening of a self-managed WordPress website using Wordfence, Sucuri and WPScan.",
    techStack: ["WordPress", "Wordfence", "Sucuri", "WPScan", "Cloudflare"],
    content: `## Problem
WordPress powers a huge share of the web, which makes it a constant target: outdated plugins, weak admin credentials, exposed XML-RPC and user enumeration are among the most common entry points for compromise.

## Solution
On a self-managed WordPress site I ran a structured assessment and hardening pass:

- **Scanning:** enumerated core, plugin and theme versions with **WPScan**, and ran **Sucuri** and **Wordfence** scans for known vulnerabilities, malware signatures and file-integrity changes.
- **Access hardening:** enforced strong admin credentials and 2FA, limited login attempts, disabled XML-RPC and file editing from the dashboard, and blocked user enumeration.
- **Perimeter:** put the site behind **Cloudflare** for TLS, caching and WAF rules.
- **Hygiene:** removed unused plugins/themes, tightened file permissions and set up update and backup routines.

## Outcome
A documented, repeatable hardening checklist that I now apply to client WordPress sites — see the related blog post for the full checklist.`,
  },
  {
    title: "Data Entry Automation System",
    slug: "data-entry-automation",
    track: Track.PROFESSIONAL,
    featured: true,
    summary:
      "A Python application that automates repetitive server-side data entry at Independent Television, replacing a manual workflow.",
    techStack: ["Python", "Automation", "Scripting"],
    repoUrl: "https://github.com/yeaminsakib/cookhouse-data-automation",
    content: `## Problem
Routine operational data at Independent Television was being entered on the server by hand — slow, repetitive work that is easy to get wrong.

## Solution
I built a Python application that performs the data entry automatically on the server, turning a manual, error-prone routine into a scripted, consistent process.

## Outcome
Manual data entry for this workflow was replaced by an automated tool, freeing staff time and reducing the chance of input mistakes.

## Tech Stack
Python`,
  },
  {
    title: "EEATDIGITAL — WordPress Website",
    slug: "eeatdigital-wordpress",
    track: Track.PROFESSIONAL,
    summary: "Design, build and hardening of a business WordPress website for EEATDIGITAL.",
    techStack: ["WordPress", "Website Hardening", "Cloudflare"],
    content: `## Overview
A WordPress website built for **EEATDIGITAL**, covering setup, theme configuration, content structure and baseline security hardening.

## What I delivered
- WordPress installation, theme and plugin configuration
- Page structure and responsive layout
- Security hardening based on my WordPress checklist (login protection, plugin hygiene, scanning)

*Add the live URL from the admin panel to link the site here.*`,
  },
  {
    title: "mlhomesbd — WordPress Website",
    slug: "mlhomesbd-wordpress",
    track: Track.PROFESSIONAL,
    summary: "A WordPress website for mlhomesbd, built and secured end-to-end.",
    techStack: ["WordPress", "Website Hardening"],
    content: `## Overview
A WordPress website built for **mlhomesbd**, from installation and theme setup to content structure and security hardening.

## What I delivered
- WordPress setup and theme customisation
- Responsive page layouts
- Baseline security hardening and plugin hygiene

*Add the live URL from the admin panel to link the site here.*`,
  },
  // ─── Academic ───────────────────────────────────────────────
  {
    title: "Bangla Digit Recognition on Air Writing Using Deep Learning",
    slug: "bangla-digit-air-writing",
    track: Track.ACADEMIC,
    featured: true,
    summary:
      "Undergraduate thesis: a deep learning model that recognises Bangla digits written in the air, using computer vision and gesture tracking for real-time, contactless input.",
    techStack: ["Python", "Deep Learning", "Computer Vision", "Gesture Tracking"],
    repoUrl: "https://github.com/yeaminsakib/Bangla-Digit-Recognition",
    content: `## Research problem
Air writing — tracing characters in free space with a fingertip — enables touch-free input, but most work targets Latin scripts. Bangla numerals have distinct, curved forms that are harder to recognise from noisy fingertip trajectories.

## Approach
- **Gesture tracking:** a computer-vision pipeline tracks the fingertip through video frames and reconstructs the written trajectory.
- **Representation:** trajectories are rendered into normalised images suitable for a neural network.
- **Recognition:** a deep learning classifier is trained to identify the ten Bangla digits (০–৯).

## Result
The system recognises Bangla digits written in the air in real time without any physical contact, with high accuracy on the evaluation data.

## Context
B.Sc. thesis, Department of Computer Science & Engineering, Bangladesh Army University of Science and Technology (BAUST), 2024.`,
  },
  {
    title: "Building Threat Intelligence via Spam Email Analysis",
    slug: "spam-email-threat-intelligence",
    track: Track.ACADEMIC,
    featured: true,
    summary:
      "M.Sc. group project (ongoing): a pipeline that analyses spam and phishing campaigns to extract Indicators of Compromise and surface emerging attack trends.",
    techStack: ["Python", "Threat Intelligence", "IOC Extraction", "OSINT", "Phishing Analysis"],
    content: `## Research problem
Spam and phishing emails are an early signal of active campaigns, but the useful intelligence — malicious URLs, domains, IPs, attachment hashes — is buried inside raw messages and rarely turned into structured, shareable indicators.

## Approach
- **Collection & parsing:** ingest raw spam/phishing emails and parse headers, bodies and attachments.
- **IOC extraction:** pull out Indicators of Compromise such as URLs, domains, IP addresses, sender infrastructure and file hashes.
- **Enrichment:** enrich indicators with OSINT sources (e.g. Shodan, Censys) to add context.
- **Trend analysis:** group indicators into campaigns to identify emerging attack trends.

## Outcome so far
The pipeline successfully extracts IOCs from collected samples and highlights recurring campaign patterns, supporting more proactive threat detection.

## Context
Group project, M.Sc. in Cyber Security, Bangladesh University of Professionals (BUP) — ongoing.`,
  },
];

const posts = [
  {
    title: "A Practical WordPress Hardening Checklist",
    slug: "wordpress-hardening-checklist",
    category: "ENGINEERING",
    tags: ["WordPress", "Web Security", "Hardening"],
    excerpt:
      "The checklist I run on every WordPress site I build or audit — from scanning with WPScan to locking down wp-config.php and putting the site behind a WAF.",
    content: `Most WordPress compromises don't come from clever zero-days. They come from an outdated plugin, a reused admin password or a forgotten feature that should have been switched off. This is the checklist I work through on every site.

## 1. Know what you're running

Before changing anything, take inventory. WPScan enumerates the core version, plugins, themes and users that an attacker would see:

\`\`\`bash
wpscan --url https://example.com \\
  --enumerate vp,vt,u \\
  --api-token "$WPSCAN_API_TOKEN"
\`\`\`

Anything flagged as vulnerable or abandoned gets updated, replaced or removed. Every inactive plugin and theme is attack surface you don't need — delete it.

## 2. Lock down authentication

- Unique admin username (never \`admin\`) and a long, generated password.
- Two-factor authentication for every administrator.
- Limit login attempts (Wordfence handles this well).
- Block user enumeration via \`?author=1\` and the REST users endpoint.

## 3. Harden \`wp-config.php\`

\`\`\`php
// Disable the built-in theme/plugin file editor
define( 'DISALLOW_FILE_EDIT', true );

// Force HTTPS for the admin area
define( 'FORCE_SSL_ADMIN', true );

// Never show errors to visitors in production
define( 'WP_DEBUG', false );
\`\`\`

Also make sure the authentication keys and salts are unique, and move \`wp-config.php\` one directory above the web root if the host allows it.

## 4. Turn off what you don't use

XML-RPC is a common brute-force and amplification vector. If nothing depends on it, block it at the web server:

\`\`\`apache
<Files xmlrpc.php>
  Require all denied
</Files>
\`\`\`

## 5. File permissions

Directories at \`755\`, files at \`644\`, and \`wp-config.php\` at \`640\` or stricter. Nothing should be world-writable.

## 6. Put a shield in front

Routing the site through Cloudflare adds TLS, caching and WAF rules before traffic ever hits the server. Combine it with Wordfence or Sucuri on the application side so you have both perimeter and endpoint visibility.

## 7. Monitor and back up

- Scheduled malware and file-integrity scans.
- Automatic minor updates; reviewed major updates.
- Off-site backups you have actually tested restoring.

Hardening is not a one-time task — it's a routine. Running through this list every few months catches most of the problems before someone else does.`,
  },
  {
    title: "Extracting IOCs from Spam Emails with Python",
    slug: "extracting-iocs-from-spam-emails",
    category: "ACADEMIC_RESEARCH",
    tags: ["Threat Intelligence", "Python", "Phishing", "Research"],
    excerpt:
      "Notes from my M.Sc. threat-intelligence project: how to turn raw spam and phishing emails into structured Indicators of Compromise.",
    content: `Every spam folder is a free threat feed. The emails sitting there contain the infrastructure attackers are using *right now* — sending servers, landing-page URLs, malicious attachments. The challenge is turning that mess into structured indicators you can search, share and act on.

This post sketches the extraction stage of the pipeline we are building in my M.Sc. group project.

## What counts as an IOC here?

From a single email we care about:

- **Network indicators:** URLs, domains and IP addresses in the body and headers.
- **Sender infrastructure:** the \`Received\` chain, \`Return-Path\` and authentication results (SPF/DKIM/DMARC).
- **File indicators:** hashes of attachments.

## Parsing the message

Python's standard library already does the heavy lifting:

\`\`\`python
from email import policy
from email.parser import BytesParser
from pathlib import Path


def load_email(path: Path):
    with path.open("rb") as fh:
        return BytesParser(policy=policy.default).parse(fh)


def body_text(msg) -> str:
    parts = []
    for part in msg.walk():
        if part.get_content_type() in ("text/plain", "text/html"):
            try:
                parts.append(part.get_content())
            except (LookupError, UnicodeDecodeError):
                continue
    return "\\n".join(parts)
\`\`\`

## Extracting indicators

Regular expressions are good enough for a first pass, as long as you normalise the results afterwards:

\`\`\`python
import hashlib
import re

URL_RE = re.compile(r"https?://[^\\s\\"'<>]+", re.IGNORECASE)
IPV4_RE = re.compile(r"\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b")


def extract_iocs(msg) -> dict:
    text = body_text(msg)
    headers = "\\n".join(str(v) for v in msg.get_all("Received", []))

    urls = sorted(set(URL_RE.findall(text)))
    domains = sorted({u.split("/")[2].lower() for u in urls})
    ips = sorted(set(IPV4_RE.findall(text + "\\n" + headers)))

    hashes = []
    for part in msg.iter_attachments():
        payload = part.get_payload(decode=True) or b""
        hashes.append({
            "filename": part.get_filename(),
            "sha256": hashlib.sha256(payload).hexdigest(),
        })

    return {
        "subject": msg.get("Subject", ""),
        "from": msg.get("From", ""),
        "return_path": msg.get("Return-Path", ""),
        "urls": urls,
        "domains": domains,
        "ips": ips,
        "attachments": hashes,
    }
\`\`\`

## From indicators to intelligence

A list of IOCs is only the start. The interesting part is what comes next:

1. **Defang** indicators before storing or sharing them (\`hxxp://example[.]com\`) so nobody clicks them by accident.
2. **Enrich** domains and IPs with OSINT sources such as Shodan and Censys — hosting provider, open ports, certificate reuse.
3. **Cluster** emails that share infrastructure into campaigns, which is where emerging trends start to show.

## Lessons so far

- Phishing URLs are often hidden behind redirectors and URL shorteners, so resolving them (safely, in a sandbox) matters.
- HTML-only emails hide links in \`href\` attributes that differ from the visible text — always parse the HTML, not just the rendered text.
- Header analysis is underrated: authentication failures and odd \`Received\` hops are strong signals on their own.

I'll write up the enrichment and clustering stages as the project progresses.`,
  },
];

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.upsert({
      where: { email: email.toLowerCase() },
      update: { passwordHash },
      create: { email: email.toLowerCase(), name: "Yeamin Sakib", passwordHash },
    });
    console.log(`✔ Admin user ready: ${email}`);
  } else {
    console.warn("⚠ ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin user.");
  }

  for (const [i, p] of projects.entries()) {
    const data = {
      title: p.title,
      summary: p.summary,
      content: p.content,
      track: p.track,
      techStack: p.techStack.join(", "),
      liveUrl: p.liveUrl ?? null,
      repoUrl: p.repoUrl ?? null,
      paperUrl: p.paperUrl ?? null,
      featured: p.featured ?? false,
      sortOrder: i,
    };
    await prisma.project.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
  }
  console.log(`✔ ${projects.length} projects seeded`);

  for (const [i, p] of posts.entries()) {
    const data = {
      title: p.title,
      excerpt: p.excerpt,
      content: p.content,
      category: p.category,
      tags: p.tags.join(", "),
      published: true,
      readingTime: readingTime(p.content),
    };
    await prisma.post.upsert({
      where: { slug: p.slug },
      update: data,
      create: { slug: p.slug, ...data, createdAt: new Date(Date.now() - (posts.length - i) * 86_400_000 * 7) },
    });
  }
  console.log(`✔ ${posts.length} blog posts seeded`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
