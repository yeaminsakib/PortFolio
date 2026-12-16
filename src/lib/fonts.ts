import { DM_Sans, Fira_Code, IBM_Plex_Mono, Inter, JetBrains_Mono, Manrope, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";

// The two defaults are preloaded; alternatives are only downloaded when selected in Theme settings.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", preload: false });
const dmsans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans", display: "swap", preload: false });
const spacegrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-spacegrotesk", display: "swap", preload: false });

const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
const firacode = Fira_Code({ subsets: ["latin"], variable: "--font-firacode", display: "swap", preload: false });
const ibmplex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ibmplex", display: "swap", preload: false });

export const fontVariableClasses = [jakarta, inter, manrope, dmsans, spacegrotesk, jetbrains, firacode, ibmplex].map((f) => f.variable).join(" ");

const sans: Record<string, string> = {
  jakarta: "--font-jakarta",
  inter: "--font-inter",
  manrope: "--font-manrope",
  dmsans: "--font-dmsans",
  spacegrotesk: "--font-spacegrotesk",
};
const mono: Record<string, string> = { jetbrains: "--font-jetbrains", firacode: "--font-firacode", ibmplex: "--font-ibmplex" };

export const fontSansVar = (id: string) => sans[id] ?? sans.jakarta;
export const fontMonoVar = (id: string) => mono[id] ?? mono.jetbrains;
