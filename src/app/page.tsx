"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, Calendar, ArrowRight, Heart, Gift, Users, Award, 
  ChevronDown, HelpCircle, BookOpen, Clock, FileText, ArrowUpRight, Video, Flame, Star
} from "lucide-react";
import { TEMPLATES, CATEGORIES, CardTemplate } from "@/utils/templates";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

const BRANDING_NAME = "WishCraft";

const FESTIVALS = [
  { name: "Diwali", date: "2026-11-08T00:00:00", emoji: "🪔", color: "from-amber-400 to-pink-500" },
  { name: "Christmas", date: "2026-12-25T00:00:00", emoji: "🎄", color: "from-rose-500 to-emerald-500" },
  { name: "Eid Mubarak", date: "2026-11-20T00:00:00", emoji: "🌙", color: "from-purple-500 to-accent" },
];

export default function HomePage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [recentlyCreated, setRecentlyCreated] = useState<any[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<"all" | "animated" | "luxury" | "neon" | "traditional" | "kids">("all");

  // Load drafts
  useEffect(() => {
    try {
      const stored = localStorage.getItem("wishcraft_recent_cards");
      if (stored) {
        setRecentlyCreated(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Error reading localStorage", e);
    }
  }, []);

  // Countdown timer State
  const [countdowns, setCountdowns] = useState<Record<string, { days: number; hours: number; minutes: number }>>({});

  useEffect(() => {
    const updateCountdowns = () => {
      const now = new Date().getTime();
      const updated: Record<string, { days: number; hours: number; minutes: number }> = {};
      
      FESTIVALS.forEach(f => {
        const target = new Date(f.date).getTime();
        const diff = target - now;
        
        if (diff > 0) {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          updated[f.name] = { days, hours, minutes };
        } else {
          updated[f.name] = { days: 0, hours: 0, minutes: 0 };
        }
      });
      setCountdowns(updated);
    };

    updateCountdowns();
    const interval = setInterval(updateCountdowns, 60000);
    return () => clearInterval(interval);
  }, []);

  const faqs = [
    {
      q: "Does WishCraft support animated cards and video downloads?",
      a: "Yes! WishCraft is a next-generation platform that supports both static greeting cards and animated loops. You can add floating hearts, fireworks, falling snow, and sparkles to your designs, and export them as high-quality animated GIFs or MP4 videos directly from your browser."
    },
    {
      q: "Do I need to sign up or pay to export an MP4 card?",
      a: "No! All features on WishCraft—including photo uploads, custom text adjustments, stickers, and animated GIF/MP4 compilations—are 100% free and require zero registration, signup, or login."
    },
    {
      q: "Are the downloads watermark-free?",
      a: "Yes. All downloaded cards in PNG, JPG, GIF, and MP4 formats are fully watermark-free. They are ready to be shared with friends or printed out in high resolution."
    },
    {
      q: "How does the AI assistance work in the builder?",
      a: "Our AI integrations suggest appropriate font pairings and curated color themes for your cards. The built-in AI message generator creates occasion-appropriate messages in English, Hindi, Urdu, and Arabic based on the selected emotional tone."
    }
  ];

  // Filter templates list based on active tab
  const getFilteredTemplates = () => {
    switch (selectedFilter) {
      case "animated":
        return TEMPLATES.filter(t => t.isAnimated);
      case "luxury":
        return TEMPLATES.filter(t => t.styleCategory === "gold-luxury");
      case "neon":
        return TEMPLATES.filter(t => t.styleCategory === "neon");
      case "traditional":
        return TEMPLATES.filter(t => t.styleCategory === "traditional");
      case "kids":
        return TEMPLATES.filter(t => t.styleCategory === "kids");
      default:
        return TEMPLATES;
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* Dynamic Ad Placement - Sticky Top Banner */}
      <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <div className="w-full h-20 rounded-card border border-border/50 bg-card/60 flex items-center justify-center text-[10px] uppercase font-bold text-neutral tracking-widest glassmorphism">
          <span>Sponsored Advertisement Slot</span>
        </div>
      </div>

      {/* 1. Hero Section */}
      <section className="relative w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-20 flex flex-col lg:flex-row items-center justify-between gap-12 overflow-hidden">
        {/* Colorful Gradient Blobs */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl -z-10" />

        {/* Hero Copy */}
        <div className="flex-1 text-left flex flex-col gap-6 max-w-2xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent/10 text-accent border border-accent/20 w-fit"
          >
            <Sparkles className="h-3.5 w-3.5 animate-spin" />
            AI & Animated Greeting Cards Creator
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-foreground"
          >
            Make Magical <br />
            <span className="text-gradient-primary">Animated Cards</span> <br />
            in Seconds
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-neutral font-medium leading-relaxed"
          >
            Personalize stunning static and animated cards with custom photos, name details, and AI wishes. Export instantly to GIF, MP4, or PNG formats. Free & no signup needed.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link href="/builder">
              <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-xl shadow-accent/20">
                Create Free Card
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <a href="#templates">
              <Button variant="glass" size="lg" className="w-full sm:w-auto">
                Explore Templates
              </Button>
            </a>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-3 gap-4 border-t border-border pt-8 mt-4"
          >
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-gradient-primary">GIF/MP4</span>
              <span className="text-xs text-neutral font-semibold">Video E-Cards</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-gradient-primary">AI</span>
              <span className="text-xs text-neutral font-semibold">Wishes & Colors</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-gradient-primary">Zero</span>
              <span className="text-xs text-neutral font-semibold">Login Friction</span>
            </div>
          </motion.div>
        </div>

        {/* Floating Animation Card Preview */}
        <div className="flex-1 w-full flex items-center justify-center relative">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-full max-w-[380px] aspect-[3/4] rounded-card overflow-hidden shadow-2xl pulse-glow bg-gradient-to-tr from-primary to-accent p-0.5"
          >
            <div className="w-full h-full bg-[#090214] rounded-card p-6 flex flex-col justify-between text-center relative overflow-hidden bg-grid-pattern">
              {/* Glowing moon particle circles */}
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-accent/25 rounded-full blur-2xl animate-pulse" />
              
              <div className="flex justify-between items-center z-10">
                <span className="text-[10px] text-yellow-300 font-bold uppercase tracking-widest bg-yellow-400/10 px-2 py-0.5 rounded-full">
                  PREMIUM NEON
                </span>
                <span className="text-[10px] text-white font-bold flex items-center gap-1 bg-accent/80 px-2 py-0.5 rounded-full shadow">
                  <Video className="w-3 h-3 animate-pulse" />
                  GIF CARD
                </span>
              </div>
              
              <div className="flex flex-col gap-2 my-auto z-10">
                <span className="font-cardOutfit text-4xl sm:text-5xl text-white font-extrabold tracking-tight drop-shadow">
                  LEVEL <span className="text-gradient-accent">UP!</span>
                </span>
                <span className="font-cardInter text-xs text-cyan-300 font-bold tracking-wider uppercase">
                  Happy Birthday Tyler
                </span>
              </div>
              
              <div className="text-[10px] text-white/40 font-medium">Rendered instantly in 60fps</div>
            </div>
          </motion.div>

          {/* Small Floaties */}
          <motion.div 
            animate={{ y: [0, -12, 0] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
            className="absolute -top-6 -left-4 p-4 rounded-2xl glassmorphism flex items-center gap-3 shadow-lg border border-border/50"
          >
            <span className="text-2xl">🔥</span>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-foreground">Trending Card</span>
              <span className="text-[10px] text-neutral">Animated Fireworks</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Recently Saved Card Drafts */}
      {recentlyCreated.length > 0 && (
        <section className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <Clock className="h-5 w-5 text-accent" />
            Your Recently Designed Cards
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {recentlyCreated.map((card, index) => (
              <GlassCard key={index} className="p-3 flex flex-col justify-between aspect-[3/4] relative group border border-border/50">
                <div 
                  className="w-full h-full rounded-component absolute inset-0 -z-10 opacity-70"
                  style={{ background: card.template.backgroundStyle }}
                />
                <div className="flex justify-between items-start z-10">
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/20 text-white font-bold backdrop-blur-sm uppercase">
                    {card.template.category}
                  </span>
                  {card.animationEffect !== "none" && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-accent text-white font-black">
                      GIF
                    </span>
                  )}
                </div>
                <div className="text-center my-auto z-10 px-1">
                  <p className="text-xs font-bold text-white line-clamp-2" style={{ fontFamily: card.template.fontFamily.replace("font-", "") }}>
                    {card.customText || card.template.defaultText}
                  </p>
                </div>
                <Link href={`/builder?draft=${card.id}`} className="z-10">
                  <Button variant="primary" size="sm" className="w-full text-[9px] py-1 px-2 rounded-lg bg-black/40 hover:bg-black/60 text-white border border-white/20">
                    Edit Card
                  </Button>
                </Link>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* 3. Festive Countdowns Section */}
      <section className="w-full bg-card border-y border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center gap-3 mb-10">
            <h2 className="text-3xl font-extrabold text-foreground flex items-center gap-2">
              <Flame className="h-6 w-6 text-accent animate-pulse" />
              Upcoming Celebrations
            </h2>
            <p className="text-sm text-neutral font-medium max-w-xl">
              Don't miss key moments. Personalize cards and schedule greetings before these festivals arrive!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FESTIVALS.map((fest) => {
              const timer = countdowns[fest.name] || { days: 0, hours: 0, minutes: 0 };
              return (
                <div key={fest.name} className="relative rounded-card p-6 overflow-hidden glassmorphism flex flex-col justify-between min-h-[170px] border border-border group hover:scale-[1.01] transition-transform">
                  <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${fest.color} opacity-10 rounded-bl-full blur-md -z-10`} />
                  
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{fest.emoji}</span>
                      <h3 className="text-lg font-bold text-foreground">{fest.name}</h3>
                    </div>
                    <Calendar className="h-5 w-5 text-neutral" />
                  </div>

                  <div className="flex gap-4 my-4">
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-gradient-primary">{String(timer.days).padStart(2, "0")}</span>
                      <span className="text-[10px] uppercase font-bold text-neutral">Days</span>
                    </div>
                    <div className="text-2xl font-bold text-neutral/50 my-auto">:</div>
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-gradient-primary">{String(timer.hours).padStart(2, "0")}</span>
                      <span className="text-[10px] uppercase font-bold text-neutral">Hours</span>
                    </div>
                    <div className="text-2xl font-bold text-neutral/50 my-auto">:</div>
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-gradient-primary">{String(timer.minutes).padStart(2, "0")}</span>
                      <span className="text-[10px] uppercase font-bold text-neutral">Mins</span>
                    </div>
                  </div>

                  <Link href={`/builder?category=${fest.name.toLowerCase().replace(" mubarak", "")}`} className="mt-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline">
                      Design {fest.name} Card
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Occasions Grid */}
      <section className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col items-center text-center gap-3 mb-12">
          <h2 className="text-3xl font-extrabold text-foreground">Select an Occasion</h2>
          <p className="text-sm text-neutral font-medium max-w-xl">
            Choose from a wide variety of preset categories to create magical e-cards instantly.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <Link key={cat.id} href={`/builder?category=${cat.id}`}>
              <GlassCard interactive className="flex flex-col items-center text-center p-6 gap-3 group border border-border/50">
                <div className="text-4xl group-hover:scale-110 transition-transform duration-300">{cat.icon}</div>
                <h3 className="font-bold text-foreground text-sm sm:text-base">{cat.name}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-input text-neutral font-semibold">
                  Free Card Maker
                </span>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>

      {/* In-Content Ads Slot */}
      <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div className="w-full h-24 rounded-card border border-border/50 bg-card/60 flex items-center justify-center text-[10px] uppercase font-bold text-neutral tracking-widest glassmorphism">
          <span>In-Content Advertisement Slot</span>
        </div>
      </div>

      {/* 5. Scalable Templates preview gallery with filters */}
      <section id="templates" className="w-full bg-card border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col items-center gap-4 mb-12">
            <div className="text-center flex flex-col gap-3">
              <h2 className="text-3xl font-extrabold text-foreground flex items-center justify-center gap-1.5">
                <Star className="h-6 w-6 text-yellow-500 fill-current" />
                Featured E-Card Base Designs
              </h2>
              <p className="text-sm text-neutral font-medium max-w-xl">
                Ready-to-use vector designs. Select a layout filter block to view matching cards.
              </p>
            </div>

            {/* Carousel Filter tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2 border-b border-border pb-4 w-full">
              {[
                { id: "all", name: "All Layouts" },
                { id: "animated", name: "Animated Only" },
                { id: "luxury", name: "Gold Luxury" },
                { id: "neon", name: "Neon Glow" },
                { id: "traditional", name: "Traditional" },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id as any)}
                  className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all border ${
                    selectedFilter === filter.id 
                      ? "bg-accent border-accent text-white shadow-sm" 
                      : "border-border hover:bg-input text-neutral"
                  }`}
                >
                  {filter.name}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {getFilteredTemplates().slice(0, 8).map((tpl) => (
              <GlassCard key={tpl.id} className="p-4 flex flex-col justify-between min-h-[300px] relative group overflow-hidden border border-border/50">
                <div 
                  className="absolute inset-0 transition-transform duration-500 group-hover:scale-105" 
                  style={{ background: tpl.backgroundStyle }}
                />
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <div className="flex justify-between items-start z-10 w-full">
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/20 text-white font-bold backdrop-blur-sm uppercase">
                    {tpl.styleCategory}
                  </span>
                  {tpl.isAnimated && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-accent text-white font-black flex items-center gap-1 shadow">
                      <Video className="w-2.5 h-2.5" />
                      ANIMATED
                    </span>
                  )}
                </div>

                <div className="text-center my-auto z-10 px-2 py-6">
                  <p 
                    className={`${tpl.fontFamily} text-2xl font-bold leading-snug drop-shadow-md`}
                    style={{ color: tpl.textColor }}
                  >
                    {tpl.defaultText}
                  </p>
                </div>

                <div className="z-10 flex flex-col gap-2">
                  <div className="text-[10px] text-white/70 italic text-center font-medium line-clamp-2 px-1">
                    "{tpl.defaultSubtext}"
                  </div>
                  <Link href={`/builder?template=${tpl.id}`} className="mt-2">
                    <Button variant="glass" size="sm" className="w-full text-xs bg-white/20 hover:bg-white/30 text-white border-white/20">
                      Customize E-Card
                    </Button>
                  </Link>
                </div>
              </GlassCard>
            ))}

            {getFilteredTemplates().length === 0 && (
              <div className="col-span-full py-12 text-center text-neutral text-sm font-bold">
                No templates match this filter target. Select another category.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. FAQ Section */}
      <section id="faq" className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col items-center text-center gap-3 mb-12">
          <h2 className="text-3xl font-extrabold text-foreground">Frequently Asked Questions</h2>
          <p className="text-sm text-neutral font-medium max-w-xl">
            Everything you need to know about designing e-cards on {BRANDING_NAME}.
          </p>
        </div>

        <div className="max-w-3xl mx-auto flex flex-col gap-4">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <GlassCard 
                key={index} 
                className="p-5 cursor-pointer border border-border/50"
                onClick={() => setActiveFaq(isOpen ? null : index)}
              >
                <div className="flex justify-between items-center gap-4">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="h-5 w-5 text-accent flex-shrink-0" />
                    <h3 className="font-bold text-foreground text-sm sm:text-base">{faq.q}</h3>
                  </div>
                  <ChevronDown className={`h-5 w-5 text-neutral transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                </div>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0, marginTop: 0 }}
                      animate={{ height: "auto", opacity: 1, marginTop: 12 }}
                      exit={{ height: 0, opacity: 0, marginTop: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="text-sm text-neutral leading-relaxed border-t border-border/50 pt-3 font-medium">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </GlassCard>
            );
          })}
        </div>
      </section>

    </div>
  );
}
