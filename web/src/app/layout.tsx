import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Geist_Mono, Inter, Space_Grotesk } from "next/font/google";
import { Nav } from "@/components/Nav";
import { NAV_LINKS } from "@/components/nav-links";
import { Footer } from "@/components/Footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dwell — Detention Recovery",
  description:
    "Recover driver detention revenue: detect dwell, draft broker-ready claims, approve before anything is sent.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eaeaea" },
    { media: "(prefers-color-scheme: dark)", color: "#10202b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <div className="flex min-h-dvh flex-col md:flex-row">
          <aside
            className="border-b md:h-dvh md:w-60 md:shrink-0 md:border-r"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex flex-col gap-4 px-4 py-4 md:sticky md:top-0 md:h-dvh">
              <div className="flex items-center justify-between md:block">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white" style={{ background: "var(--accent)" }}>
                    D
                  </div>
                  <div>
                    <div className="text-sm font-semibold">Dwell</div>
                    <div className="muted text-xs">Detention recovery</div>
                  </div>
                </div>
                <span className="badge badge-warning md:hidden">Dev preview</span>
              </div>
              <Suspense fallback={<NavFallback />}>
                <Nav />
              </Suspense>
              <div className="mt-auto hidden md:block">
                <span className="badge badge-warning">Dev preview · fixture data</span>
                <p className="muted mt-3 text-xs leading-relaxed">
                  Nothing on this app is sent to anyone. Claims move only when a
                  human approves them, and sending is a separate confirmed step.
                </p>
              </div>
            </div>
          </aside>
          <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 md:px-8">
            <div className="mx-auto max-w-5xl">
              {children}
              <Footer />
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}

/** Static nav shell streamed before the active-state island resolves. */
function NavFallback() {
  return (
    <nav aria-label="Primary" className="flex gap-1 overflow-x-auto md:flex-col">
      {NAV_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="muted rounded-lg px-3 py-2 text-sm whitespace-nowrap hover:bg-[var(--surface-2)]"
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
