import {
  BarChart3, Blocks, BookOpen, Briefcase, Cloud, Code2, Cpu, Database, FlaskConical, Languages,
  LucideIcon, Megaphone, Network, Palette, ShieldCheck, Smartphone, Terminal, Trophy,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "Programming & Software Development": Terminal,
  "Web Development": Code2,
  "App Development": Smartphone,
  "Competitive Programming": Trophy,
  "Data Science & Data Analytics": BarChart3,
  "Artificial Intelligence & Machine Learning": Cpu,
  Cybersecurity: ShieldCheck,
  "Blockchain & Web3": Blocks,
  "UI/UX & Graphic Design": Palette,
  "Digital Marketing": Megaphone,
  "Freelancing & Professional Skills": Briefcase,
  "IELTS Preparation": Languages,
  "Research Methodology": FlaskConical,
  "Academic & Scientific Writing": BookOpen,
  "Data Analysis for Research": BarChart3,
  "Cloud Computing & DevOps": Cloud,
  "Database Management": Database,
  "Networking & IT Support": Network,
};
export const CATEGORY_NAMES = Object.keys(CATEGORY_ICONS);
