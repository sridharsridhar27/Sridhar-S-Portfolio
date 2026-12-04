import { Hubot_Sans, Mona_Sans, Martian_Mono } from "next/font/google";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Splash from "@/components/layout/Splash";
import "lenis/dist/lenis.css";
import "./globals.css";

// Hubot Sans (display) + Mona Sans (text): GitHub's type family. Martian Mono for code.
const hubot = Hubot_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-hubot",
  display: "swap",
});

const mona = Mona_Sans({
  subsets: ["latin"],
  variable: "--font-mona",
  display: "swap",
});

const martian = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
});

export const metadata = {
  title: "Sridhar S — Full-Stack Developer",
  description:
    "Full-stack developer building websites with Next.js and mobile apps with React Native, on Express.js and PostgreSQL.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${hubot.variable} ${mona.variable} ${martian.variable}`}>
      <body className="min-h-screen bg-ivory text-electric">
        <SmoothScroll>
          <Splash />
          <Navbar />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
