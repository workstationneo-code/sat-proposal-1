import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abdullah Khaled | SAT Math, taught with clarity",
  description: "A dedicated SAT Mathematics learning experience by Mr. Abdullah Khaled. Structured lessons, focused practice, and measurable progress.",
  metadataBase: new URL("https://sat-proposal-1.vercel.app"),
  openGraph: {
    title: "Abdullah Khaled — SAT Mathematics",
    description: "A smarter, more structured way to master SAT Math.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
