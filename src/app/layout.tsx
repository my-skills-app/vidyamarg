import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "Vidya Marg CRM - Admissions Pipeline & B2B Partner Portal",
  description:
    "Vidya Marg CRM: Multi-tenant Education Admissions Pipeline, B2B Partner Portal, University Master, and Commission Engine.",
  keywords: [
    "Vidya Marg",
    "CRM",
    "Admissions",
    "Education",
    "B2B Partner",
    "Commission Engine",
    "University",
  ],
  authors: [{ name: "Vidya Marg" }],
  openGraph: {
    title: "Vidya Marg CRM",
    description:
      "Multi-tenant Education Admissions Pipeline, B2B Partner Portal, University Master, and Commission Engine.",
    siteName: "Vidya Marg CRM",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vidya Marg CRM",
    description:
      "Multi-tenant Education Admissions Pipeline, B2B Partner Portal, University Master, and Commission Engine.",
  },
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('vm-theme');
    if (t !== 'light' && t !== 'dark') {
      t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    if (t === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = t;
    document.documentElement.classList.add('vm-booting');
  } catch (e) {}
})();`;

const bootSplashHtml = `
<div id="vm-boot-splash" role="status" aria-live="polite" aria-busy="true">
  <div class="vm-boot-inner">
    <div class="vm-boot-mark" aria-hidden="true"><span>VM</span></div>
    <h1>Vidya Marg CRM</h1>
    <p>Admissions pipeline &amp; partner workspace</p>
    <div class="vm-boot-bar" aria-hidden="true"><i></i></div>
    <div class="vm-boot-meta">
      <span>Starting Vidya Marg CRM…</span>
      <strong>…</strong>
    </div>
  </div>
</div>`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased bg-[var(--vm-bg)] text-[var(--vm-text)]">
        <div dangerouslySetInnerHTML={{ __html: bootSplashHtml }} />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
