/** Sections whose items are managed on another admin screen; the section editor only holds the heading. */
export const sectionContent: Record<string, { href: string; label: string }> = {
  skills: { href: "/admin/content/skills", label: "Edit skills" },
  services: { href: "/admin/content/services", label: "Edit services" },
  experience: { href: "/admin/content/experience", label: "Edit experience" },
  education: { href: "/admin/content/education", label: "Edit education" },
  certifications: { href: "/admin/content/certifications", label: "Edit certifications" },
  achievements: { href: "/admin/content/achievements", label: "Edit achievements" },
  testimonials: { href: "/admin/content/testimonials", label: "Edit testimonials" },
  projects: { href: "/admin/projects", label: "Edit projects" },
};
