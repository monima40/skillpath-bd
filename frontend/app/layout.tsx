import type { Metadata, Viewport } from "next";
import "./globals.css";
import { UserStateProvider } from "@/components/UserStateProvider";

export const metadata: Metadata = {
  title: "SkillPath BD: Bangladesh's Learning Opportunity Finder",
  description: "Find verified practical courses from Bangladeshi EdTech platforms and training providers.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#F5F7FA" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><UserStateProvider>{children}</UserStateProvider></body>
    </html>
  );
}
