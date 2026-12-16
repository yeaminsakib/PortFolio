/**
 * Moves the content that used to be hardcoded (src/lib/site.ts and the page files) into the database.
 * Safe to run once on a fresh or existing database: it does nothing if it has already run.
 * Run with:  npm run db:seed-cms        (add  -- --force  to run again and add anything missing)
 */
import { PrismaClient } from "@prisma/client";
import { DEFAULT_SECTIONS, SYSTEM_PAGES } from "../src/lib/cms/default-content";
import { settingGroups } from "../src/lib/cms/settings";
import { credentials, education, experience, marqueeStack, navItems, services, site, skillGroups, stats } from "../src/lib/site";

const prisma = new PrismaClient();
const force = process.argv.includes("--force");

const monthStart = (y: number, m = 1) => new Date(Date.UTC(y, m - 1, 1));
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Sep 2025" → Date, "2020" → Date */
function parsePoint(s: string): Date | null {
  const m = s.trim().match(/^(?:([A-Za-z]{3})\s+)?(\d{4})$/);
  if (!m) return null;
  const month = m[1] ? MONTHS.indexOf(m[1].toLowerCase()) + 1 : 1;
  return monthStart(Number(m[2]), month || 1);
}

function parsePeriod(period: string) {
  const [from, to] = period.split("—").map((s) => s.trim());
  const start = from ? parsePoint(from) : null;
  const current = /present|ongoing/i.test(to ?? from ?? "");
  const end = to && !current ? parsePoint(to) : null;
  const custom = !start && !end ? period : "";
  return { start, end, current, custom };
}

async function seedIfEmpty(name: string, count: () => Promise<number>, create: () => Promise<unknown>) {
  if ((await count()) > 0) return console.log(`• ${name}: already has data, skipped`);
  await create();
  console.log(`✔ ${name} seeded`);
}

async function main() {
  if (!force && (await prisma.setting.findUnique({ where: { key: "_seeded" } }))) {
    console.log("CMS content was already seeded. Use --force to fill in anything missing.");
    return;
  }

  // Settings documents
  for (const [key, group] of Object.entries(settingGroups)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value: group.defaults as object } });
  }
  console.log("✔ settings");

  // Pages
  for (const p of SYSTEM_PAGES) {
    await prisma.page.upsert({
      where: { key: p.key },
      update: {},
      create: { key: p.key, kind: "system", slug: p.key, title: p.title, seoTitle: p.seoTitle || null, seoDescription: p.seoDescription || null },
    });
  }

  // Sections (per page, only when the page has none)
  for (const [pageKey, list] of Object.entries(DEFAULT_SECTIONS)) {
    if ((await prisma.section.count({ where: { pageKey } })) > 0) continue;
    await prisma.section.createMany({
      data: list.map((s, i) => ({
        pageKey,
        type: s.type,
        anchor: s.anchor,
        eyebrow: s.eyebrow,
        title: s.title,
        description: s.description,
        config: s.config as object,
        sortOrder: i,
        visible: s.visible,
      })),
    });
  }
  console.log("✔ pages and sections");

  await seedIfEmpty("navigation", () => prisma.navItem.count(), async () => {
    for (const location of ["header", "footer"] as const) {
      await prisma.navItem.createMany({
        data: [
          ...navItems.map((n, i) => ({ location, label: n.label, url: n.href, sortOrder: i })),
          { location, label: "About", url: "/about", sortOrder: navItems.length, visible: false },
        ],
      });
    }
  });

  await seedIfEmpty("social links", () => prisma.socialLink.count(), () =>
    prisma.socialLink.createMany({
      data: [
        { platform: "github", label: "GitHub", url: site.links.github, handle: "@yeaminsakib", sortOrder: 0 },
        { platform: "linkedin", label: "LinkedIn", url: site.links.linkedin, handle: "in/yeaminsakib", sortOrder: 1 },
        { platform: "tryhackme", label: "TryHackMe", url: site.links.tryhackme, handle: "Mr.Caraxes", sortOrder: 2 },
        { platform: "email", label: "Email", url: `mailto:${site.email}`, handle: "", showInContact: false, sortOrder: 3 },
      ],
    }),
  );

  await seedIfEmpty("stats", () => prisma.stat.count(), () => prisma.stat.createMany({ data: stats.map((s, i) => ({ value: s.value, label: s.label, sortOrder: i })) }));

  await seedIfEmpty("skills", () => prisma.skill.count(), async () => {
    let order = 0;
    const featured = new Set(marqueeStack);
    for (const g of skillGroups) {
      for (const name of g.items) {
        await prisma.skill.create({ data: { category: g.title, name, featured: featured.has(name), sortOrder: order++ } });
      }
    }
  });

  await seedIfEmpty("services", () => prisma.service.count(), () =>
    prisma.service.createMany({
      data: services.map((s, i) => ({ title: s.title, description: s.description, icon: s.icon, deliverables: s.deliverables.join("\n"), sortOrder: i })),
    }),
  );

  await seedIfEmpty("experience", () => prisma.experience.count(), async () => {
    for (const [i, e] of experience.entries()) {
      const p = parsePeriod(e.period);
      await prisma.experience.create({
        data: {
          role: e.role,
          company: e.org,
          location: e.location,
          employmentType: e.org === "Independent" ? "Freelance" : "Full-time",
          startDate: p.start,
          endDate: p.end,
          current: p.current,
          periodLabel: p.custom,
          responsibilities: e.points.join("\n"),
          tags: e.tags.join(", "),
          sortOrder: i,
        },
      });
    }
  });

  await seedIfEmpty("education", () => prisma.education.count(), async () => {
    for (const [i, e] of education.entries()) {
      const p = parsePeriod(e.period);
      await prisma.education.create({
        data: {
          degree: e.degree,
          institution: e.institution,
          startDate: p.start,
          endDate: p.end,
          current: p.current,
          result: "result" in e ? (e.result ?? "") : "",
          description: "detail" in e ? (e.detail ?? "") : "",
          sortOrder: i,
        },
      });
    }
  });

  await seedIfEmpty("certifications", () => prisma.certification.count(), async () => {
    for (const [i, c] of credentials.entries()) {
      const year = /^\d{4}$/.test(c.year) ? Number(c.year) : null;
      await prisma.certification.create({
        data: {
          title: c.title,
          issuer: c.issuer,
          issueDate: year ? monthStart(year) : null,
          dateLabel: year ? "" : c.year,
          credentialUrl: c.href ?? null,
          description: "detail" in c ? (c.detail ?? "") : "",
          sortOrder: i,
        },
      });
    }
  });

  await prisma.setting.upsert({ where: { key: "_seeded" }, update: {}, create: { key: "_seeded", value: { at: new Date().toISOString() } } });
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
