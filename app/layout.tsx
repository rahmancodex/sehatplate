import type { Metadata, Viewport } from "next";
import "./globals.css";
import Shell from "@/components/Shell";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "SehatPlate · BMI, Protein, Calories & Health Tools",
  description: "Free health tools made for Pakistan: BMI calculator with South Asian cut-offs, protein planner with desi foods, calories, water, body fat, heart zones, sleep, diabetes risk, meal planner, a food diary and a downloadable PDF report. No sign-up.",
  openGraph: { title: "SehatPlate · Check your BMI in 10 seconds", description: "BMI, protein planner, calories, water, diary and a PDF health report. Free, no sign-up.", type: "website" },
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%230B3D2A'/%3E%3Ccircle cx='32' cy='32' r='21' fill='%23FFF6E5'/%3E%3Ccircle cx='25' cy='27' r='7' fill='%23FFC83D'/%3E%3Ccircle cx='39' cy='37' r='7' fill='%23FF7A59'/%3E%3C/svg%3E" },
};
export const viewport: Viewport = { themeColor: "#0B3D2A", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" crossOrigin="anonymous" />
      </head>
      <body>
        <Shell>{children}</Shell>
        <Analytics />
      </body>
    </html>
  );
}
