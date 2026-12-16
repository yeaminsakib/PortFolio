import {
  ArrowRight, Award, BookOpen, Briefcase, Bug, Circle, Clock, Cloud, Code, Cpu, Database, Download, FileSearch, Fingerprint,
  FolderGit2, Gauge, Globe, GraduationCap, Layers, LayoutTemplate, Lightbulb, Link2, Lock, Mail, MapPin, Network, Palette,
  Phone, Rocket, ScanSearch, Search, Server, ShieldCheck, Smartphone, Star, Target, Terminal, Trophy, Users, Workflow, Wrench, Zap,
  type LucideIcon,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import type { Option } from "@/lib/cms/fields";

export const iconMap: Record<string, LucideIcon> = {
  ShieldCheck, ScanSearch, LayoutTemplate, Layers, Workflow, Gauge, Award, GraduationCap, Briefcase, Code, Terminal, Bug, Lock, Server,
  Globe, Database, Cpu, Cloud, Network, FileSearch, Fingerprint, Wrench, Rocket, Star, Trophy, BookOpen, Mail, Phone, MapPin, Clock,
  Users, Target, Lightbulb, Zap, Palette, Smartphone, Search, FolderGit2, ArrowRight, Download, Link2,
};

export const iconOptions: Option[] = Object.keys(iconMap).map((k) => ({ value: k, label: k }));

export function Icon({ name, className }: { name?: string | null; className?: string }) {
  const C = (name && iconMap[name]) || Circle;
  return <C className={className} aria-hidden />;
}

export const platformOptions: Option[] = [
  { value: "github", label: "GitHub" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "tryhackme", label: "TryHackMe" },
  { value: "credly", label: "Credly" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "website", label: "Website" },
  { value: "other", label: "Other" },
];

export function PlatformIcon({ platform, className }: { platform: string; className?: string }) {
  switch (platform) {
    case "github":
      return <GithubIcon className={className} />;
    case "linkedin":
      return <LinkedinIcon className={className} />;
    case "tryhackme":
      return <Terminal className={className} aria-hidden />;
    case "credly":
      return <Award className={className} aria-hidden />;
    case "email":
      return <Mail className={className} aria-hidden />;
    case "phone":
      return <Phone className={className} aria-hidden />;
    case "website":
      return <Globe className={className} aria-hidden />;
    default:
      return <Link2 className={className} aria-hidden />;
  }
}
