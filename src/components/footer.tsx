"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Heart } from "lucide-react";

const BRANDING_NAME = "WishCraft";

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const links = {
    occasions: [
      { name: "Birthday Cards", href: "/builder?category=birthday" },
      { name: "Anniversary Cards", href: "/builder?category=anniversary" },
      { name: "Mother's Day", href: "/builder?category=mothers-day" },
      { name: "Father's Day", href: "/builder?category=fathers-day" },
      { name: "Valentine's Day", href: "/builder?category=valentines-day" },
    ],
    festivals: [
      { name: "Eid Mubarak", href: "/builder?category=eid-mubarak" },
      { name: "Diwali Wishes", href: "/builder?category=diwali" },
      { name: "Christmas Cards", href: "/builder?category=christmas" },
      { name: "New Year Cards", href: "/builder?category=new-year" },
    ],
    company: [
      { name: "About Us", href: "/#about" },
      { name: "FAQ", href: "/#faq" },
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
    ]
  };

  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-primary to-accent text-white shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-gradient-primary">
                {BRANDING_NAME.toUpperCase()}
              </span>
            </Link>
            <p className="text-sm text-neutral font-medium">
              Revolutionizing how the world creates, personalizes, and shares emotions. Design stunning greeting cards in seconds, entirely free.
            </p>
            <div className="flex items-center gap-1 text-xs text-neutral">
              <span>Made with</span>
              <Heart className="h-3 w-3 text-secondary fill-current" />
              <span>for celebrations worldwide.</span>
            </div>
          </div>

          {/* Column 1: Occasions */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Occasions</h3>
            <ul className="space-y-2.5">
              {links.occasions.map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-sm text-neutral hover:text-accent transition-colors font-medium">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Festivals */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Festivals</h3>
            <ul className="space-y-2.5">
              {links.festivals.map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-sm text-neutral hover:text-accent transition-colors font-medium">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Newsletter */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Stay Inspired</h3>
            <p className="text-sm text-neutral mb-4 font-medium">
              Subscribe to get design templates, reminder alerts for upcoming festivals, and cultural guides.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-4 py-2 text-sm rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-accent focus:bg-card transition-all"
                required
              />
              <button 
                type="submit" 
                className="w-full py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white shadow-sm transition-all"
              >
                Subscribe
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Banner */}
        <div className="border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-neutral font-medium">
            &copy; {currentYear} {BRANDING_NAME}. All rights reserved. Google AdSense compliant.
          </p>
          <div className="flex gap-6">
            {links.company.map((item) => (
              <Link key={item.name} href={item.href} className="text-xs text-neutral hover:text-foreground transition-colors font-medium">
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
