import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gabr Academy | SAT English Proposal for Mr. Wael",
  description: "A dedicated SAT English website proposal for Gabr Academy, prepared for Mr. Wael by Veltrix.",
  openGraph: {
    title: "Gabr Academy — SAT English",
    description: "A digital home for Gabr Academy. A personal proposal for Mr. Wael.",
    type: "website",
  },
};

export default function WaelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
