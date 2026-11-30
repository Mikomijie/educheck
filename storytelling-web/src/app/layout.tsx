import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import Script from "next/script";
import "./globals.css";

/* ============================================================
   FONT
   ============================================================ */

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

/* ============================================================
   SITE METADATA
   ============================================================ */

export const metadata: Metadata = {
  metadataBase: new URL("https://educheck.vercel.app"),

  title: {
    default: "EduCheck | Beyond Access. Into Outcomes.",
    template: "%s | EduCheck",
  },

  description:
    "EduCheck is an evidence-led exploration of global education access, exclusion, retention, learning quality, resource conditions, and predictive decision support.",

  applicationName: "EduCheck",

  keywords: [
    "education",
    "education analytics",
    "learning outcomes",
    "education access",
    "out-of-school children",
    "lower-secondary completion",
    "learning-adjusted years of schooling",
    "education resources",
    "education decision support",
    "SDG 12",
  ],

  authors: [
    {
      name: "EduCheck Team",
    },
  ],

  creator: "EduCheck Team",

  publisher: "EduCheck Team",

  openGraph: {
    type: "website",
    siteName: "EduCheck",
    title: "EduCheck | Beyond Access. Into Outcomes.",
    description:
      "Follow the evidence from education access and exclusion to retention, learning outcomes, resource pressure, predictive modelling, and targeted decision support.",
  },

  twitter: {
    card: "summary_large_image",
    title: "EduCheck | Beyond Access. Into Outcomes.",
    description:
      "From global education pressure to targeted, evidence-led action.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

/* ============================================================
   VIEWPORT
   ============================================================ */

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#061522",
  colorScheme: "dark",
};

/* ============================================================
   ROOT LAYOUT
   ============================================================ */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={manrope.variable}
      suppressHydrationWarning
    >
      <body>
        <Script
          id="homepage-initial-scroll"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (() => {
                if (window.location.pathname !== "/") return;
                if (window.location.hash) {
                  window.location.replace(
                    window.location.pathname + window.location.search
                  );
                  return;
                }

                const previousScrollRestoration = window.history.scrollRestoration;
                window.history.scrollRestoration = "manual";

                window.scrollTo(0, 0);
                window.addEventListener("pageshow", function () {
                  window.scrollTo(0, 0);

                  const restoreScrollRestoration = () => {
                    window.history.scrollRestoration = previousScrollRestoration;
                    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((eventName) => {
                      window.removeEventListener(eventName, restoreScrollRestoration, true);
                    });
                  };

                  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((eventName) => {
                    window.addEventListener(eventName, restoreScrollRestoration, true);
                  });
                }, { once: true });
              })();
            `,
          }}
        />

        <a
          href="#main-content"
          className="skip-link"
        >
          Skip to main content
        </a>

        <div className="site-shell">
          {children}
        </div>
      </body>
    </html>
  );
}