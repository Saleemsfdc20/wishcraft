"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sun, Moon, Search, Sparkles, Heart } from "lucide-react";

const BRANDING_NAME = "WISHCRAFT";

export const Navbar: React.FC = () => {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    // Initial theme check
    const isDark = document.documentElement.classList.contains("dark") || 
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glassmorphism border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-primary to-accent text-white shadow-md shadow-accent/20 group-hover:scale-105 transition-transform">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gradient-primary">
            {BRANDING_NAME}
          </span>
        </Link>

        {/* Search Bar - Center */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search birthday, Eid, Diwali, anniversary, wedding cards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-border bg-input focus:outline-none focus:ring-2 focus:ring-accent focus:bg-card transition-all"
            />
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-neutral" />
          </div>
        </div>

        {/* Action Items */}
        <div className="flex items-center gap-4">
          <Link 
            href="/builder" 
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-secondary to-accent hover:opacity-90 text-white shadow-sm transition-all"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            Create Free Card
          </Link>
          
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-input border border-border text-foreground transition-all duration-200"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
};
