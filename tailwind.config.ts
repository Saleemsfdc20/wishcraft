import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        "card-foreground": "var(--card-foreground)",
        border: "var(--border)",
        input: "var(--input)",
        
        // Brand Palette
        primary: {
          DEFAULT: "var(--primary)",
          dark: "#8F85EC",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          dark: "#5A4BCF",
        },
        success: "var(--success)",
        warning: "var(--warning)",
        accent: "var(--accent)",
        neutral: "var(--neutral)",
      },
      borderRadius: {
        button: "var(--radius-button)",
        card: "var(--radius-card)",
        component: "var(--radius-component)",
      },
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
        // Card-specific Fonts (preloaded via Google Fonts)
        cardInter: ["Inter", "sans-serif"],
        cardPlayfair: ["Playfair Display", "serif"],
        cardDancing: ["Dancing Script", "cursive"],
        cardPacifico: ["Pacifico", "cursive"],
        cardGreatVibes: ["Great Vibes", "cursive"],
        cardSacramento: ["Sacramento", "cursive"],
        cardAlexBrush: ["Alex Brush", "cursive"],
        cardSatisfy: ["Satisfy", "cursive"],
        cardParisienne: ["Parisienne", "cursive"],
        cardCaveat: ["Caveat", "cursive"],
        cardCinzel: ["Cinzel", "serif"],
        cardCinzelDeco: ["Cinzel Decorative", "serif"],
        cardMontserrat: ["Montserrat", "sans-serif"],
        cardOutfit: ["Outfit", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;
