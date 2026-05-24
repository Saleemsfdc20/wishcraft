import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "WishCraft | Create Premium Greeting Cards Online for Free",
  description: "Design personalized birthday, Eid Mubarak, Diwali, anniversary, and celebration greeting cards in seconds. Customize with names, photos, stickers, and AI wishes. Zero friction - no signup required.",
  keywords: "greeting card creator, e-cards online, personalized birthday card, Eid Mubarak card with name, Happy Anniversary wishes, festival greeting card maker, free cards creator",
  openGraph: {
    title: "WishCraft - Create Premium Greeting Cards Online for Free",
    description: "Design personalized greeting cards in seconds. Customize with names, photos, stickers, and AI wishes. No signup required.",
    url: "https://wishcraft.com",
    siteName: "WishCraft",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "WishCraft - Premium Greeting Card Creator",
    description: "Design personalized greeting cards instantly for any occasion.",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        {/* Anti-flicker theme script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme');
                  if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })()
            `,
          }}
        />
      </head>
      <body className="flex flex-col min-h-screen antialiased bg-background text-foreground bg-grid-pattern">
        <Navbar />
        <main className="flex-grow flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
