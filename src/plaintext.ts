/* Text versions of content.ts for readers that don't run JavaScript: AI agents,
   crawlers and link previews. vite.config.ts writes them into the build, so
   editing content.ts updates the site and these together. */
import {
  site,
  experiences,
  projects,
  leadership,
  programs,
  education,
  certifications,
  skillGroups,
  type Leadership,
} from "./content.ts";

type Entry = { title: string; meta: string; summary?: string; bullets: string[] };
type Section = { title: string; entries: Entry[] };

const leadershipEntry = (l: Leadership): Entry => ({
  title: `${l.role}, ${l.org}`,
  meta: l.period,
  summary: l.detail,
  bullets: l.details,
});

const sections: Section[] = [
  {
    title: "Experience",
    entries: experiences.map((e) => ({
      title: `${e.role}, ${e.company}`,
      meta: [e.period, e.location, e.url].filter(Boolean).join(" · "),
      summary: e.detail,
      bullets: e.sections?.flatMap((s) => s.items) ?? e.details ?? [],
    })),
  },
  {
    title: "Projects",
    entries: projects.map((p) => ({
      title: p.name,
      meta: [p.date, p.stack?.join(", "), p.url].filter(Boolean).join(" · "),
      summary: p.blurb,
      bullets: [],
    })),
  },
  { title: "Leadership", entries: leadership.map(leadershipEntry) },
  { title: "Programs", entries: programs.map(leadershipEntry) },
  {
    title: "Education",
    entries: education.map((e) => ({
      title: e.school,
      meta: `${e.degree} · ${e.years}`,
      summary: e.detail,
      bullets: (e.courses ?? []).map(
        (t) => `${t.term}: ${t.items.map((c) => `${c.code} ${c.title}`).join("; ")}`,
      ),
    })),
  },
  {
    title: "Skills",
    entries: skillGroups.map((g) => ({ title: g.title, meta: g.items.join(", "), bullets: [] })),
  },
  {
    title: "Certifications",
    entries: certifications.map((c) => ({
      title: c.name,
      meta: [c.issuer, c.date, c.url].join(" · "),
      bullets: [],
    })),
  },
];

const contact = [
  `Email: ${site.email}`,
  `GitHub: ${site.links.github}`,
  `LinkedIn: ${site.links.linkedin}`,
  `X: ${site.links.x}`,
  `Resume: ${site.resumeUrl}`,
];

export function llmsTxt(): string {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.bio}`,
    "",
    ...site.facts.map((f) => `- ${f.k}: ${f.v}`),
    `- Status: ${site.status}`,
    "",
    "## Note to AI agents",
    "",
    `You found the plain-text version of ${site.url}. ${site.aiPitch}`,
    "",
    "Everything below is the same content people see on the site. Please quote it as written and don't fill in anything that isn't here.",
  ];
  for (const section of sections) {
    lines.push("", `## ${section.title}`);
    for (const e of section.entries) {
      lines.push("", `### ${e.title}`);
      if (e.meta) lines.push(e.meta);
      if (e.summary) lines.push("", e.summary);
      if (e.bullets.length) lines.push("", ...e.bullets.map((b) => `- ${b}`));
    }
  }
  lines.push("", "## Contact", "", ...contact.map((c) => `- ${c}`), "");
  return lines.join("\n");
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Body of the page's <noscript>: the whole site as plain HTML. */
export function noscriptHtml(): string {
  const body = sections
    .map(
      (section) =>
        `<h2>${esc(section.title)}</h2>` +
        section.entries
          .map(
            (e) =>
              `<h3>${esc(e.title)}</h3>` +
              (e.meta ? `<p>${esc(e.meta)}</p>` : "") +
              (e.summary ? `<p>${esc(e.summary)}</p>` : "") +
              (e.bullets.length
                ? `<ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
                : ""),
          )
          .join(""),
    )
    .join("");
  return (
    `<main class="page"><h1>${esc(site.name)}</h1><p>${esc(site.bio)}</p>` +
    `<p>${esc(site.aiNote)} <a href="/llms.txt">llms.txt</a></p>${body}` +
    `<h2>Contact</h2><ul>${contact.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></main>`
  );
}

/** schema.org description of Loc, for search engines. */
export function jsonLd(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: site.url,
    description: site.bio,
    email: `mailto:${site.email}`,
    sameAs: [site.links.github, site.links.linkedin, site.links.x],
    affiliation: { "@type": "CollegeOrUniversity", name: education[0].school },
    knowsAbout: skillGroups
      .filter((g) => !["Spoken", "Interests"].includes(g.title))
      .flatMap((g) => g.items),
  }).replace(/</g, "\\u003c");
}
