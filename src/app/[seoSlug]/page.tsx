import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Sparkles, ArrowRight, Check, Heart, Shield, Share2 } from "lucide-react";
import { getSEOPageBySlug, getAllSEOPages } from "@/utils/seoPages";
import { TEMPLATES } from "@/utils/templates";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

interface Props {
  params: { seoSlug: string };
}

// Next.js dynamic metadata generation
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getSEOPageBySlug(params.seoSlug);
  if (!page) {
    return {
      title: "Design Premium E-Cards Online | WishCraft",
    };
  }

  return {
    title: page.title,
    description: page.metaDescription,
    openGraph: {
      title: page.title,
      description: page.metaDescription,
      type: "website",
      url: `https://wishcraft.com/${page.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.metaDescription,
    }
  };
}

// Enable Static Site Generation (SSG) for fast performance
export async function generateStaticParams() {
  const pages = getAllSEOPages();
  return pages.map((page) => ({
    seoSlug: page.slug,
  }));
}

export default function SEOLandingPage({ params }: Props) {
  const page = getSEOPageBySlug(params.seoSlug);

  // If slug doesn't exist, return Next.js 404 handler
  if (!page) {
    notFound();
  }

  const preloadedTemplate = TEMPLATES.find(t => t.id === page.templateId) || TEMPLATES[0];

  // Schema Injections (CreativeWork & FAQPage)
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "name": page.headline,
        "description": page.metaDescription,
        "creator": {
          "@type": "Organization",
          "name": "WishCraft"
        },
        "genre": page.occasion
      },
      {
        "@type": "FAQPage",
        "mainEntity": page.faq.map((item) => ({
          "@type": "Question",
          "name": item.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.a
          }
        }))
      }
    ]
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Schema Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />

      {/* Hero Section */}
      <section className="relative w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 flex flex-col lg:flex-row items-center justify-between gap-12 overflow-hidden">
        <div className="absolute top-10 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10" />
        
        <div className="flex-1 text-left flex flex-col gap-6 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent/10 text-accent border border-accent/20 w-fit">
            <Sparkles className="h-3 w-3 animate-pulse" />
            Specialized Creator Page
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-foreground">
            {page.headline}
          </h1>

          <p className="text-base text-neutral font-medium leading-relaxed">
            {page.subheadline} WishCraft offers zero-friction design. No signup, watermark-free high-resolution downloads, and direct social sharing.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <Link href={`/builder?template=${page.templateId}&category=${page.occasion}`}>
              <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-xl shadow-primary/20">
                Personalize This Card Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/builder">
              <Button variant="glass" size="lg" className="w-full sm:w-auto">
                Explore Other Layouts
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-neutral font-semibold border-t border-border pt-6 mt-4">
            <div className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-green-500" />
              <span>Watermark Free</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-green-500" />
              <span>Full PNG/JPG Export</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-green-500" />
              <span>No Account Needed</span>
            </div>
          </div>
        </div>

        {/* Live Card Template Preview Mockup */}
        <div className="flex-1 w-full flex items-center justify-center">
          <div 
            className="relative w-full max-w-[360px] aspect-[3/4] rounded-card shadow-2xl p-6 flex flex-col justify-between text-center overflow-hidden border border-border"
            style={{ background: preloadedTemplate.backgroundStyle }}
          >
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-bold backdrop-blur-sm uppercase w-fit mx-auto">
              PRESET BASE DESIGN
            </span>
            <div className="flex flex-col gap-2 my-auto">
              <span className={`${preloadedTemplate.fontFamily} text-3xl font-bold`} style={{ color: preloadedTemplate.textColor }}>
                {preloadedTemplate.defaultText}
              </span>
              <span className="font-cardInter text-xs opacity-80" style={{ color: preloadedTemplate.subtextColor }}>
                Customize with name & photo
              </span>
            </div>
            <span className="text-[10px] text-white/50 font-medium">WishCraft Premium E-Card</span>
          </div>
        </div>
      </section>

      {/* SEO Content & FAQ Section */}
      <section className="w-full bg-card border-y border-border py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-foreground text-center">About This Template</h2>
            <p className="text-sm text-neutral font-medium leading-relaxed text-center">
              Our <strong>{preloadedTemplate.name}</strong> layout is crafted by professional graphic designers. It combines a premium background gradient with high-end editorial typography ({preloadedTemplate.fontFamily.replace("font-card", "")}). Perfect for sharing on WhatsApp status, Instagram stories, or sending directly via email.
            </p>
          </div>

          {page.faq.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-foreground text-center">Common Questions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {page.faq.map((faq, idx) => (
                  <GlassCard key={idx} className="p-5 border border-border">
                    <h3 className="font-bold text-foreground text-sm sm:text-base mb-2">{faq.q}</h3>
                    <p className="text-xs text-neutral leading-relaxed">{faq.a}</p>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center pt-4">
            <Link href={`/builder?template=${page.templateId}&category=${page.occasion}`}>
              <Button variant="primary" size="md">
                Start Creating Free Card
              </Button>
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
}
