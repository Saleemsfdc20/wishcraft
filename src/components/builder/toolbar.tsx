"use client";

import React, { useState } from "react";
import { 
  Type, Smile, Image as ImageIcon, Sparkles, Trash2, 
  Plus, Check, Layers, AlignHorizontalJustifyCenter, AlignVerticalJustifyCenter, 
  Volume2, Compass, Palette, Type as FontIcon
} from "lucide-react";
import { CanvasElement } from "./canvas";
import { getLocalAISuggestions } from "@/utils/aiMessages";
import { Button } from "@/components/ui/button";

interface ToolbarProps {
  category: string;
  elements: CanvasElement[];
  selectedElement: CanvasElement | null;
  onAddElement: (type: "text" | "sticker" | "photo", content: string) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  onDeleteElement: (id: string) => void;
  onUpdateElementsOrder: (elements: CanvasElement[]) => void;
  animationEffect: "hearts" | "snow" | "sparkles" | "balloons" | "flowers" | "fireworks" | "confetti" | "stars" | "none";
  onUpdateAnimationEffect: (effect: "hearts" | "snow" | "sparkles" | "balloons" | "flowers" | "fireworks" | "confetti" | "stars" | "none") => void;
}

const FONTS = [
  { name: "Poppins Sans", class: "font-sans" },
  { name: "Inter UI", class: "font-cardInter" },
  { name: "Playfair Display", class: "font-cardPlayfair" },
  { name: "Dancing Cursive", class: "font-cardDancing" },
  { name: "Pacifico Fun", class: "font-cardPacifico" },
  { name: "Great Vibes", class: "font-cardGreatVibes" },
  { name: "Sacramento Cursive", class: "font-cardSacramento" },
  { name: "Satisfy", class: "font-cardSatisfy" },
  { name: "Alex Brush", class: "font-cardAlexBrush" },
  { name: "Parisienne Style", class: "font-cardParisienne" },
  { name: "Caveat Handwriting", class: "font-cardCaveat" },
  { name: "Cinzel Serif", class: "font-cardCinzel" },
  { name: "Cinzel Decorative", class: "font-cardCinzelDeco" },
  { name: "Montserrat Heavy", class: "font-cardMontserrat" },
  { name: "Outfit Premium", class: "font-cardOutfit" },
];

const PRESET_COLORS = [
  "#FFFFFF", "#000000", "#A29BFE", "#6C5CE7", "#FF6B9D", 
  "#00B894", "#FFA94D", "#FFE600", "#F3E5AB", "#FF7E5F", 
  "#8A3B4D", "#0A5E4A", "#A6161B", "#FFEBEB", "#E2E8F0"
];

const STICKERS = [
  "🎉", "🎂", "🎈", "🎁", "✨", "❤️", "💖", "🌸", "🌹", "👑",
  "🌙", "🌟", "🕌", "🕯️", "🪔", "🎆", "🎄", "❄️", "⛄", "🧸",
  "⭐", "💕", "🎀", "🕊️", "🦋", "🥂", "🍿", "🎶", "🌈", "🔥"
];

const EFFECTS = [
  { id: "none", name: "Static Only", emoji: "🖼️" },
  { id: "confetti", name: "Confetti Blast", emoji: "🎉" },
  { id: "hearts", name: "Floating Hearts", emoji: "❤️" },
  { id: "snow", name: "Falling Snow", emoji: "❄️" },
  { id: "sparkles", name: "Magic Sparkles", emoji: "✨" },
  { id: "balloons", name: "Balloons Float", emoji: "🎈" },
  { id: "flowers", name: "Rose Petals", emoji: "🌹" },
  { id: "fireworks", name: "Fireworks Burst", emoji: "🎆" },
  { id: "stars", name: "Twinkling Stars", emoji: "⭐" },
] as const;

export const Toolbar: React.FC<ToolbarProps> = ({
  category,
  elements,
  selectedElement,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  onUpdateElementsOrder,
  animationEffect,
  onUpdateAnimationEffect,
}) => {
  const [activeTab, setActiveTab] = useState<"text" | "sticker" | "photo" | "ai" | "effects">("text");
  
  // AI Generator States
  const [aiTone, setAiTone] = useState<"emotional" | "funny" | "formal" | "romantic">("emotional");
  const [aiLang, setAiLang] = useState<"en" | "hi" | "ur" | "ar">("en");
  const [aiResults, setAiResults] = useState<string[]>([]);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);

  // File Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onAddElement("photo", event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // AI Message recommendations API query
  const generateAiWishes = async () => {
    setLoadingAi(true);
    try {
      const response = await fetch("/api/ai-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occasion: category, tone: aiTone, language: aiLang }),
      });
      if (response.ok) {
        const data = await response.json();
        setAiResults(data.suggestions || []);
      } else {
        const local = getLocalAISuggestions(category, aiTone, aiLang);
        setAiResults(local.length ? local : ["Could not load wishes. Type your own message!"]);
      }
    } catch (e) {
      const local = getLocalAISuggestions(category, aiTone, aiLang);
      setAiResults(local.length ? local : ["Could not load wishes. Type your own message!"]);
    } finally {
      setLoadingAi(false);
    }
  };

  // Layers controls
  const handleBringToFront = (id: string) => {
    const idx = elements.findIndex(el => el.id === id);
    if (idx !== -1 && idx < elements.length - 1) {
      const updated = [...elements];
      const target = updated[idx];
      updated.splice(idx, 1);
      updated.push(target); // Move to end (renders last, so on top)
      onUpdateElementsOrder(updated);
    }
  };

  const handleSendToBack = (id: string) => {
    const idx = elements.findIndex(el => el.id === id);
    if (idx > 0) {
      const updated = [...elements];
      const target = updated[idx];
      updated.splice(idx, 1);
      updated.unshift(target); // Move to front of array (renders first, so at bottom)
      onUpdateElementsOrder(updated);
    }
  };

  // Alignment helpers
  const snapCenterHorizontal = (id: string) => {
    onUpdateElement(id, { x: 50 });
  };

  const snapCenterVertical = (id: string) => {
    onUpdateElement(id, { y: 50 });
  };

  // AI Design Helpers (Font Pairs & Colors)
  const applyFontPairing = (font1: string, font2: string) => {
    const mainEl = elements.find(el => el.id === "main-greeting");
    const subEl = elements.find(el => el.id === "sub-message");
    if (mainEl) onUpdateElement(mainEl.id, { fontFamily: font1 });
    if (subEl) onUpdateElement(subEl.id, { fontFamily: font2 });
  };

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-card overflow-hidden shadow-xl">
      {/* Tab Switcher Headers */}
      <div className="grid grid-cols-5 bg-input border-b border-border text-center">
        {(["text", "sticker", "photo", "effects", "ai"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-3.5 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1 transition-all ${
              activeTab === tab 
                ? "bg-card text-accent border-t-2 border-accent" 
                : "text-neutral hover:text-foreground"
            }`}
          >
            {tab === "text" && <Type className="h-4 w-4" />}
            {tab === "sticker" && <Smile className="h-4 w-4" />}
            {tab === "photo" && <ImageIcon className="h-4 w-4" />}
            {tab === "effects" && <Volume2 className="h-4 w-4" />}
            {tab === "ai" && <Sparkles className="h-4 w-4" />}
            <span className="truncate w-full px-1">{tab}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 p-5 overflow-y-auto space-y-6">
        
        {/* TAB 1: Text controls */}
        {activeTab === "text" && (
          <div className="space-y-5">
            <Button 
              variant="primary" 
              size="sm" 
              onClick={() => onAddElement("text", "Personalized Text")}
              className="w-full flex items-center justify-center gap-1"
            >
              <Plus className="h-4 w-4" />
              Add Text Layer
            </Button>

            {selectedElement && selectedElement.type === "text" && (
              <div className="space-y-4 border-t border-border pt-4">
                
                {/* HUD Header */}
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase text-neutral">Element Actions</h4>
                  <button 
                    onClick={() => onDeleteElement(selectedElement.id)}
                    className="text-red-500 hover:text-red-650 p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                    title="Delete Element"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Edit Text */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral">Customize Text</label>
                  <textarea
                    value={selectedElement.content}
                    onChange={(e) => onUpdateElement(selectedElement.id, { content: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-accent focus:bg-card h-20 resize-none font-medium"
                  />
                </div>

                {/* Alignment Snapping Controls */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral">Canvas Alignment</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => snapCenterHorizontal(selectedElement.id)}
                      className="flex-1 py-2 rounded-lg border border-border hover:bg-input flex items-center justify-center gap-1.5 text-xs font-bold"
                    >
                      <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                      Center X
                    </button>
                    <button 
                      onClick={() => snapCenterVertical(selectedElement.id)}
                      className="flex-1 py-2 rounded-lg border border-border hover:bg-input flex items-center justify-center gap-1.5 text-xs font-bold"
                    >
                      <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                      Center Y
                    </button>
                  </div>
                </div>

                {/* Depth Layers Control */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral">Element Layer Depth</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleBringToFront(selectedElement.id)}
                      className="flex-1 py-2 rounded-lg border border-border hover:bg-input flex items-center justify-center gap-1.5 text-xs font-bold"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Bring to Front
                    </button>
                    <button 
                      onClick={() => handleSendToBack(selectedElement.id)}
                      className="flex-1 py-2 rounded-lg border border-border hover:bg-input flex items-center justify-center gap-1.5 text-xs font-bold"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Send to Back
                    </button>
                  </div>
                </div>

                {/* Font Picker */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral">Font Typeface</label>
                  <select
                    value={selectedElement.fontFamily}
                    onChange={(e) => onUpdateElement(selectedElement.id, { fontFamily: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-accent font-semibold"
                  >
                    {FONTS.map((font) => (
                      <option key={font.class} value={font.class} className={font.class}>
                        {font.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Color Picker Grid */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-neutral">Colors</label>
                  <div className="grid grid-cols-5 gap-2">
                    {PRESET_COLORS.map((col) => (
                      <button
                        key={col}
                        onClick={() => onUpdateElement(selectedElement.id, { color: col })}
                        className={`w-full aspect-square rounded-full border border-black/10 flex items-center justify-center transition-all ${
                          selectedElement.color === col ? "scale-110 ring-2 ring-accent" : "hover:scale-105"
                        }`}
                        style={{ backgroundColor: col }}
                      >
                        {selectedElement.color === col && <Check className={`h-3.5 w-3.5 ${col === "#FFFFFF" ? "text-black" : "text-white"}`} />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Adjuster */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-neutral">
                    <span>Font Size</span>
                    <span>{Math.round(selectedElement.fontSize)}pt</span>
                  </div>
                  <input
                    type="range"
                    min="8"
                    max="100"
                    value={selectedElement.fontSize}
                    onChange={(e) => onUpdateElement(selectedElement.id, { fontSize: parseInt(e.target.value) })}
                    className="w-full accent-accent"
                  />
                </div>

              </div>
            )}
          </div>
        )}

        {/* TAB 2: Stickers Grid */}
        {activeTab === "sticker" && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase text-neutral">Select Emoji Sticker</h4>
            <div className="grid grid-cols-5 gap-2.5">
              {STICKERS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => onAddElement("sticker", emoji)}
                  className="p-2.5 text-2xl rounded-xl border border-border bg-input hover:bg-card hover:scale-105 hover:border-accent transition-all flex items-center justify-center"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {selectedElement && selectedElement.type === "sticker" && (
              <div className="border-t border-border pt-4 mt-6 space-y-3">
                <h4 className="text-xs font-bold uppercase text-neutral">Sticker Properties</h4>
                <div className="flex gap-2">
                  <button 
                    onClick={() => snapCenterHorizontal(selectedElement.id)}
                    className="flex-1 py-1.5 rounded-lg border border-border hover:bg-input text-xs font-semibold"
                  >
                    Center Horiz
                  </button>
                  <button 
                    onClick={() => snapCenterVertical(selectedElement.id)}
                    className="flex-1 py-1.5 rounded-lg border border-border hover:bg-input text-xs font-semibold"
                  >
                    Center Vert
                  </button>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs font-semibold text-neutral">Actions</span>
                  <button 
                    onClick={() => onDeleteElement(selectedElement.id)}
                    className="text-red-500 hover:text-red-600 p-2 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg flex items-center gap-1 text-xs font-bold transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Sticker
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Photo Upload and Filter adjustments */}
        {activeTab === "photo" && (
          <div className="space-y-5">
            <label className="flex flex-col items-center justify-center w-full aspect-[2/1] border-2 border-dashed border-border hover:border-accent rounded-xl cursor-pointer bg-input hover:bg-card/50 transition-all gap-2 p-4">
              <ImageIcon className="h-8 w-8 text-neutral" />
              <div className="text-center">
                <span className="text-xs font-bold text-accent">Upload Image</span>
                <p className="text-[10px] text-neutral mt-0.5">PNG, JPG or WebP formats</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>

            {selectedElement && selectedElement.type === "photo" && (
              <div className="space-y-4 border-t border-border pt-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase text-neutral">Image Attributes</h4>
                  <button 
                    onClick={() => onDeleteElement(selectedElement.id)}
                    className="text-red-500 hover:text-red-600 p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Depth & Alignment */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral">Arrangement</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleSendToBack(selectedElement.id)}
                      className="flex-1 py-1.5 rounded-lg border border-border hover:bg-input text-xs font-bold"
                    >
                      Send Behind Text
                    </button>
                    <button 
                      onClick={() => handleBringToFront(selectedElement.id)}
                      className="flex-1 py-1.5 rounded-lg border border-border hover:bg-input text-xs font-bold"
                    >
                      Bring to Front
                    </button>
                  </div>
                </div>

                {/* Grayscale */}
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral">Grayscale Filter</label>
                  <button
                    onClick={() => onUpdateElement(selectedElement.id, {
                      filter: {
                        brightness: selectedElement.filter?.brightness ?? 100,
                        contrast: selectedElement.filter?.contrast ?? 100,
                        grayscale: !selectedElement.filter?.grayscale,
                      }
                    })}
                    className={`px-3 py-1 text-xs font-bold rounded-full border transition-all ${
                      selectedElement.filter?.grayscale 
                        ? "bg-accent/15 border-accent text-accent" 
                        : "border-border text-neutral"
                    }`}
                  >
                    {selectedElement.filter?.grayscale ? "Active" : "Apply"}
                  </button>
                </div>

                {/* Brightness */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-neutral">
                    <span>Brightness</span>
                    <span>{selectedElement.filter?.brightness ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={selectedElement.filter?.brightness ?? 100}
                    onChange={(e) => onUpdateElement(selectedElement.id, {
                      filter: {
                        brightness: parseInt(e.target.value),
                        contrast: selectedElement.filter?.contrast ?? 100,
                        grayscale: selectedElement.filter?.grayscale ?? false,
                      }
                    })}
                    className="w-full accent-accent"
                  />
                </div>

                {/* Contrast */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-neutral">
                    <span>Contrast</span>
                    <span>{selectedElement.filter?.contrast ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={selectedElement.filter?.contrast ?? 100}
                    onChange={(e) => onUpdateElement(selectedElement.id, {
                      filter: {
                        brightness: selectedElement.filter?.brightness ?? 100,
                        contrast: parseInt(e.target.value),
                        grayscale: selectedElement.filter?.grayscale ?? false,
                      }
                    })}
                    className="w-full accent-accent"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Animation Effects Overlay */}
        {activeTab === "effects" && (
          <div className="space-y-4">
            <div className="p-3 bg-gradient-to-br from-accent/10 to-primary/5 rounded-xl border border-accent/20 flex gap-2">
              <Volume2 className="h-5 w-5 text-accent flex-shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-accent">Animation Overlay Engine</span>
                <span className="text-[10px] text-neutral mt-0.5">Add premium animated loops to your greeting card.</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {EFFECTS.map((eff) => (
                <button
                  key={eff.id}
                  onClick={() => onUpdateAnimationEffect(eff.id)}
                  className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-all ${
                    animationEffect === eff.id 
                      ? "bg-accent/15 border-accent text-accent" 
                      : "border-border bg-input hover:bg-card hover:border-accent/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{eff.emoji}</span>
                    <span>{eff.name}</span>
                  </div>
                  {animationEffect === eff.id && <Check className="h-4 w-4 text-accent" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: AI Suggestions Drawer */}
        {activeTab === "ai" && (
          <div className="space-y-5">
            {/* Assist Header */}
            <div className="p-3 bg-gradient-to-br from-accent/10 to-primary/5 rounded-xl border border-accent/20 flex gap-2">
              <Sparkles className="h-5 w-5 text-accent flex-shrink-0 animate-pulse" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-accent">AI Helper & Stylist</span>
                <span className="text-[10px] text-neutral mt-0.5">Typography matching, color palettes, and emotional wishes.</span>
              </div>
            </div>

            {/* Smart Typography matching */}
            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-neutral">
                <FontIcon className="h-3.5 w-3.5 text-accent" />
                <span>AI Recommended Typography Pairs</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button 
                  onClick={() => applyFontPairing("font-cardCinzel", "font-cardInter")}
                  className="p-2.5 rounded-lg border border-border text-left hover:bg-input text-xs flex flex-col font-medium"
                >
                  <span className="font-cardCinzel font-bold text-foreground text-sm">Luxury Classical</span>
                  <span className="text-neutral text-[10px] mt-0.5">Cinzel Display + Inter body text</span>
                </button>
                <button 
                  onClick={() => applyFontPairing("font-cardDancing", "font-cardInter")}
                  className="p-2.5 rounded-lg border border-border text-left hover:bg-input text-xs flex flex-col font-medium"
                >
                  <span className="font-cardDancing font-bold text-foreground text-sm">Elegant Cursive</span>
                  <span className="text-neutral text-[10px] mt-0.5">Dancing Script + Inter body text</span>
                </button>
                <button 
                  onClick={() => applyFontPairing("font-cardOutfit", "font-cardInter")}
                  className="p-2.5 rounded-lg border border-border text-left hover:bg-input text-xs flex flex-col font-medium"
                >
                  <span className="font-cardOutfit font-bold text-foreground text-sm">Modern Minimalist</span>
                  <span className="text-neutral text-[10px] mt-0.5">Outfit bold Display + Inter body text</span>
                </button>
              </div>
            </div>

            {/* Tone Selector */}
            <div className="space-y-1.5 border-t border-border pt-4">
              <label className="text-xs font-bold text-neutral">AI Suggestions Tone</label>
              <div className="grid grid-cols-2 gap-2">
                {(["emotional", "romantic", "funny", "formal"] as const).map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setAiTone(tone)}
                    className={`py-2 text-xs font-semibold capitalize rounded-lg border transition-all ${
                      aiTone === tone 
                        ? "bg-accent/15 border-accent text-accent font-bold" 
                        : "border-border text-neutral hover:bg-input"
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            {/* Language Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral">Language</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { code: "en", label: "EN" },
                  { code: "hi", label: "हि" },
                  { code: "ur", label: "ارد" },
                  { code: "ar", label: "عرب" }
                ].map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setAiLang(lang.code as any)}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      aiLang === lang.code 
                        ? "bg-accent/15 border-accent text-accent font-bold" 
                        : "border-border text-neutral hover:bg-input"
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={generateAiWishes}
              disabled={loadingAi}
              className="w-full flex items-center justify-center gap-1.5"
            >
              {loadingAi ? "Generating..." : "Generate AI Wishes"}
            </Button>

            {/* Suggestions list */}
            {aiResults.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-border">
                <h4 className="text-xs font-bold text-neutral uppercase">Suggested Wishes</h4>
                <div className="flex flex-col gap-2.5">
                  {aiResults.map((wish, idx) => (
                    <div
                      key={idx}
                      onClick={() => onAddElement("text", wish)}
                      className="p-3 text-xs rounded-xl border border-border bg-input hover:border-accent hover:bg-card cursor-pointer transition-all leading-relaxed font-medium"
                    >
                      "{wish}"
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
