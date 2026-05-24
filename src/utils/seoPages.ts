export interface SEOLandpage {
  slug: string;
  title: string;
  metaDescription: string;
  headline: string;
  subheadline: string;
  occasion: string;
  templateId: string;
  faq: { q: string; a: string }[];
}

export const SEO_LANDING_PAGES: Record<string, SEOLandpage> = {
  "birthday-card-for-wife": {
    slug: "birthday-card-for-wife",
    title: "Create a Romantic Birthday Card for Your Wife | WishCraft",
    metaDescription: "Design a personalized birthday card for your wife in seconds. Add her name, your favorite photo, sweet stickers, and generate romantic wishes using AI. 100% Free.",
    headline: "Design a Romantic Birthday Card for Your Wife",
    subheadline: "Show her how much she means to you with a personalized card. Free, instant download, no login required.",
    occasion: "birthday",
    templateId: "floral-blush",
    faq: [
      { q: "Can I add our wedding photo to this card?", a: "Yes! You can upload any photo, apply warm filters, and place it behind the romantic cursive text layers." },
      { q: "What should I write inside?", a: "We have built-in AI romantic suggestions. Select the 'Romantic' tone in our generator for touching wishes." }
    ]
  },
  "eid-mubarak-card-with-name": {
    slug: "eid-mubarak-card-with-name",
    title: "Eid Mubarak Greeting Card Maker with Name | WishCraft",
    metaDescription: "Make customized Eid Mubarak cards with name writing. Add traditional lanterns, moon vectors, and download high-resolution e-cards free. Share on WhatsApp instantly.",
    headline: "Create Eid Mubarak Greeting Cards with Name",
    subheadline: "Write your family name on gorgeous traditional cards. Download watermark-free PNGs in one click.",
    occasion: "eid-mubarak",
    templateId: "eid-royal",
    faq: [
      { q: "Is the Arabic greeting text customizable?", a: "Yes, you can edit the text layers, choose from premium fonts, and write in Arabic, Urdu, Hindi, or English." },
      { q: "Is it suitable for mobile sharing?", a: "Absolutely! The card downloads in high-quality 3:4 aspect ratio, optimized for WhatsApp and Instagram status sharing." }
    ]
  },
  "anniversary-greeting-card": {
    slug: "anniversary-greeting-card",
    title: "Personalized Happy Anniversary Greeting Cards | WishCraft",
    metaDescription: "Design a luxury golden anniversary greeting card online. Personalize names, years of marriage, and download printable high-definition e-cards free.",
    headline: "Design a Luxury Happy Anniversary Greeting Card",
    subheadline: "Celebrate milestones with premium gold-framed cards. Personalize with dates and wedding pictures instantly.",
    occasion: "anniversary",
    templateId: "gold-luxury",
    faq: [
      { q: "Can I print the downloaded e-card?", a: "Yes, the card downloads in 3x high-definition (2400x3200px) which prints sharply on standard card stocks." }
    ]
  },
  "mothers-day-wishes-card": {
    slug: "mothers-day-wishes-card",
    title: "Custom Mother's Day Wishes Greeting Card Online | WishCraft",
    metaDescription: "Create a beautiful Mother's Day greeting card free. Personalize with photos, flower decorations, and emotional AI wishes for Mom. No signup needed.",
    headline: "Create a Personalized Mother's Day Greeting Card",
    subheadline: "Tell Mom how grateful you are with a customized floral card. Add a photo of you two and download free.",
    occasion: "birthday",
    templateId: "floral-blush",
    faq: [
      { q: "Is this card builder free?", a: "Yes, WishCraft is completely free with no hidden charges, watermarks, or account limits." }
    ]
  }
};
export const getSEOPageBySlug = (slug: string): SEOLandpage | undefined => {
  return SEO_LANDING_PAGES[slug];
};
export const getAllSEOPages = (): SEOLandpage[] => {
  return Object.values(SEO_LANDING_PAGES);
};
