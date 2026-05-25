"use client";

import React, { useState } from "react";
import { 
  Type, Smile, Image as ImageIcon, Sparkles, Trash2, 
  Plus, Check, Layers, AlignHorizontalJustifyCenter, AlignVerticalJustifyCenter, 
  Volume2, Compass, Palette, Type as FontIcon, Play, Sliders, Music as MusicIcon, X
} from "lucide-react";
import { CanvasElement } from "@/utils/cardRenderer";
import { getLocalAISuggestions } from "@/utils/aiMessages";
import { Button } from "@/components/ui/button";

interface ToolbarProps {
  category: string;
  elements: CanvasElement[];
  selectedElement: CanvasElement | null;
  onSelectElement: (id: string | null) => void;
  onAddElement: (type: "text" | "sticker" | "photo", content: string) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  onDeleteElement: (id: string) => void;
  onUpdateElementsOrder: (elements: CanvasElement[]) => void;
  animationEffect: string;
  onUpdateAnimationEffect: (effect: string) => void;
  // New props for background and audio
  musicTrack: string;
  onUpdateMusicTrack: (track: string) => void;
  backgroundStyle: string;
  onUpdateBackgroundStyle: (bg: string) => void;
}

const FONTS = [
  { name: "Poppins Sans", class: "font-sans" },
  { name: "Inter UI", class: "font-cardInter" },
  { name: "Playfair Display", class: "font-cardPlayfair" },
  { name: "Dancing Cursive", class: "font-cardDancing" },
  { name: "Pacifico Fun", class: "font-cardPacifico" },
  { name: "Great Vibes", class: "font-cardGreatVibes" },
  { name: "Sacramento Script", class: "font-cardSacramento" },
  { name: "Alex Brush", class: "font-cardAlexBrush" },
  { name: "Satisfy Cozy", class: "font-cardSatisfy" },
  { name: "Parisienne Style", class: "font-cardParisienne" },
  { name: "Caveat Casual", class: "font-cardCaveat" },
  { name: "Cinzel Royal", class: "font-cardCinzel" },
  { name: "Cinzel Deco Gold", class: "font-cardCinzelDeco" },
  { name: "Montserrat Modern", class: "font-cardMontserrat" },
  { name: "Outfit Gen Z", class: "font-cardOutfit" },
];

const STICKERS = [
  "💖", "✨", "🎂", "🎉", "🔥", "🌸", "⭐", "🎈", "🌙", "👑",
  "🌹", "🍫", "🧸", "💌", "🥂", "🍿", "🎁", "🎄", "🍩", "🍕",
  "🦄", "🐈", "🐶", "🥰", "😎", "🥳", "🥺", "🔮", "💥", "👾"
];

const PARTICLE_EFFECTS = [
  { id: "none", name: "No Particles", icon: "🚫" },
  { id: "sparkles", name: "Sparkles", icon: "✨" },
  { id: "glitter", name: "Glitter Glow", icon: "🌟" },
  { id: "magic-particles", name: "Magic Dust", icon: "🔮" },
  { id: "confetti", name: "Confetti", icon: "🎉" },
  { id: "hearts", name: "Hearts", icon: "💖" },
  { id: "snow", name: "Snowfall", icon: "❄️" },
  { id: "balloons", name: "Balloons", icon: "🎈" },
  { id: "flowers", name: "Flowers", icon: "🌸" },
  { id: "fireworks", name: "Fireworks", icon: "🎆" },
  { id: "moon-glow", name: "Moon Glow", icon: "🌙" },
  { id: "candle-flame", name: "Candle Flame", icon: "🕯️" },
];

const ELEMENT_ANIMATIONS = [
  { id: "none", name: "Static", desc: "No animations" },
  { id: "fade-in", name: "Fade In", desc: "Soft appearance" },
  { id: "bounce", name: "Bounce", desc: "Playful jump loop" },
  { id: "typing", name: "Typing", desc: "Letter write effect" },
  { id: "cinematic", name: "Cinematic", desc: "Zoom & slow reveal" },
  { id: "zoom", name: "Zoom Pulse", desc: "Continuous sizing scale" },
  { id: "glow", name: "Glow Pulse", desc: "Pulsing ambient shadow" },
  { id: "floating", name: "Floating", desc: "Floating up & down loop" },
  { id: "collage", name: "Collage", desc: "Swaying & rotating collage" },
  { id: "reveal", name: "Reveal", desc: "Slide up & fade entry" },
];

const MUSIC_TRACKS = [
  { id: "none", name: "Silence (No Track)", url: "", icon: "🔇" },
  { id: "romantic", name: "Romantic Piano", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3", icon: "🎹" },
  { id: "birthday", name: "Birthday Upbeat", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", icon: "🥳" },
  { id: "festive", name: "Festive Joy", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3", icon: "✨" },
  { id: "chill", name: "Gen Z Lofi Lounge", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", icon: "🎧" },
];

const BACKGROUND_PRESETS = [
  { name: "Royal Gold", style: "linear-gradient(135deg, #0A0A0B 0%, #1A1A1F 50%, #0A0A0B 100%)", colors: ["#0A0A0B", "#DFD09E"] },
  { name: "Neon Cyber", style: "linear-gradient(135deg, #090214 0%, #150530 100%)", colors: ["#090214", "#FF007F"] },
  { name: "Sunset Gold", style: "linear-gradient(135deg, #FF7E5F 0%, #FEB47B 100%)", colors: ["#FF7E5F", "#FEB47B"] },
  { name: "Pastel Blush", style: "linear-gradient(135deg, #FFF0F5 0%, #FFD1DC 100%)", colors: ["#FFF0F5", "#C2185B"] },
  { name: "Emerald Luxe", style: "linear-gradient(135deg, #022C22 0%, #064E3B 100%)", colors: ["#022C22", "#A7F3D0"] },
  { name: "Midnight Navy", style: "linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)", colors: ["#1E1B4B", "#C7D2FE"] },
  { name: "Pinterest Sand", style: "linear-gradient(135deg, #F4F1EA 0%, #E8E2D5 100%)", colors: ["#F4F1EA", "#2B2625"] },
  { name: "Sakura Velvet", style: "linear-gradient(135deg, #FFE5EC 0%, #FFB3C6 100%)", colors: ["#FFE5EC", "#D81B60"] },
];

const COLOR_SWATCHES = [
  "#FFFFFF", "#000000", "#FF6B9D", "#6C5CE7", "#00B894", "#FFE600",
  "#FF7E5F", "#38BDF8", "#F59E0B", "#E11D48", "#10B981", "#8D6E63",
  "#DFD09E", "#BE123C", "#A5B4FC", "#00F0FF", "#39FF14", "#C7D2FE"
];

export const Toolbar: React.FC<ToolbarProps> = ({
  category,
  elements,
  selectedElement,
  onSelectElement,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  onUpdateElementsOrder,
  animationEffect,
  onUpdateAnimationEffect,
  musicTrack,
  onUpdateMusicTrack,
  backgroundStyle,
  onUpdateBackgroundStyle,
}) => {
  const [activeTab, setActiveTab] = useState<string | null>("text");
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiTone, setAiTone] = useState<string>("emotional");
  const [aiLoading, setAiLoading] = useState(false);

  const TABS = [
    { id: "text", label: "Text", icon: Type },
    { id: "photo", label: "Photo", icon: ImageIcon },
    { id: "effects", label: "Effects", icon: Sparkles },
    { id: "animation", label: "Animation", icon: Play },
    { id: "sticker", label: "Stickers", icon: Smile },
    { id: "font", label: "Font", icon: Compass },
    { id: "color", label: "Color", icon: Palette },
    { id: "music", label: "Music", icon: Volume2 },
    { id: "background", label: "Canvas", icon: Sliders },
    { id: "layers", label: "Layers", icon: Layers },
  ];

  const handleBringToFront = (id: string) => {
    const idx = elements.findIndex(el => el.id === id);
    if (idx >= 0 && idx < elements.length - 1) {
      const updated = [...elements];
      const target = updated[idx];
      updated.splice(idx, 1);
      updated.push(target); // Push to end of array so it renders last (on top)
      onUpdateElementsOrder(updated);
    }
  };

  const handleSendToBack = (id: string) => {
    const idx = elements.findIndex(el => el.id === id);
    if (idx > 0) {
      const updated = [...elements];
      const target = updated[idx];
      updated.splice(idx, 1);
      updated.unshift(target); // Move to front of array so it renders first (at bottom)
      onUpdateElementsOrder(updated);
    }
  };

  const snapCenterHorizontal = (id: string) => {
    onUpdateElement(id, { x: 50 });
  };

  const snapCenterVertical = (id: string) => {
    onUpdateElement(id, { y: 50 });
  };

  const fetchAISuggestions = () => {
    setAiLoading(true);
    setTimeout(() => {
      const texts = getLocalAISuggestions(category, aiTone, "en");
      setAiSuggestions(texts);
      setAiLoading(false);
    }, 400);
  };

  const selectTab = (tabId: string) => {
    if (activeTab === tabId) {
      // Toggle closed on mobile double-tap
      setActiveTab(null);
    } else {
      setActiveTab(tabId);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card border border-border lg:rounded-card overflow-visible lg:overflow-hidden shadow-xl relative">
      
      {/* Sticky Bottom Tab Bar on Mobile / Header Grid on Desktop */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border flex items-center justify-start gap-1 overflow-x-auto scrollbar-none px-4 py-2 select-none lg:static lg:grid lg:grid-cols-5 lg:gap-0 lg:px-0 lg:py-0 lg:overflow-visible lg:border-t-0 lg:border-b">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => selectTab(tab.id)}
              className={`flex-shrink-0 py-2.5 px-4 lg:px-1 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1 transition-all rounded-xl lg:rounded-none ${
                isActive 
                  ? "bg-primary/10 text-primary lg:bg-card lg:text-accent lg:border-t-2 lg:border-accent" 
                  : "text-neutral hover:text-foreground hover:bg-input/40 lg:hover:bg-transparent"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="truncate max-w-[50px] lg:max-w-none">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Floating Close Button in Drawer (Visible only on Mobile when drawer is active) */}
      {activeTab && (
        <button
          onClick={() => setActiveTab(null)}
          className="fixed bottom-[320px] right-4 z-45 p-2 bg-neutral/80 text-white rounded-full lg:hidden shadow-lg border border-white/20"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Active Editor Panel: Slide-Up Bottom Sheet on Mobile / Scrollable Container on Desktop */}
      {activeTab && (
        <div className="fixed bottom-14 left-0 right-0 z-35 bg-card/95 backdrop-blur-xl border-t border-border rounded-t-2xl shadow-2xl p-5 h-[270px] overflow-y-auto lg:static lg:h-auto lg:flex-1 lg:max-h-none lg:rounded-none lg:shadow-none lg:bg-transparent lg:p-5 lg:border-t-0">
          
          {/* TAB 1: Text Customizer */}
          {activeTab === "text" && (
            <div className="space-y-4">
              <Button 
                variant="primary" 
                size="sm" 
                onClick={() => onAddElement("text", "Edit this text")}
                className="w-full flex items-center justify-center gap-1 shadow-md shadow-primary/15"
              >
                <Plus className="h-4 w-4" />
                Add Text Layer
              </Button>

              {selectedElement && selectedElement.type === "text" ? (
                <div className="space-y-4 pt-3 border-t border-border/55">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Modify Text Content</label>
                    <textarea
                      value={selectedElement.content}
                      onChange={(e) => onUpdateElement(selectedElement.id, { content: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-input focus:outline-none focus:ring-2 focus:ring-accent h-16 resize-none font-medium"
                    />
                  </div>

                  {/* Alignment Snapping Controls */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button 
                      onClick={() => snapCenterHorizontal(selectedElement.id)}
                      className="py-2.5 rounded-lg border border-border hover:bg-input/60 flex items-center justify-center gap-1.5 text-xs font-bold transition-all bg-card"
                    >
                      <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                      Center X
                    </button>
                    <button 
                      onClick={() => snapCenterVertical(selectedElement.id)}
                      className="py-2.5 rounded-lg border border-border hover:bg-input/60 flex items-center justify-center gap-1.5 text-xs font-bold transition-all bg-card"
                    >
                      <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                      Center Y
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-neutral">
                      <span>Font Size</span>
                      <span>{Math.round(selectedElement.fontSize)}pt</span>
                    </div>
                    <input
                      type="range"
                      min="12"
                      max="72"
                      value={selectedElement.fontSize}
                      onChange={(e) => onUpdateElement(selectedElement.id, { fontSize: parseInt(e.target.value) })}
                      className="w-full h-1.5 bg-input rounded-lg appearance-none cursor-pointer accent-accent"
                    />
                  </div>

                  <button 
                    onClick={() => onDeleteElement(selectedElement.id)}
                    className="w-full text-red-500 hover:text-white border border-red-500/20 hover:bg-red-500 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-bold transition-colors bg-red-50 dark:bg-red-950/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Text Layer
                  </button>
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-neutral/70 font-semibold border border-dashed border-border rounded-xl">
                  Select a text layer on the card to edit properties
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Photo Customizer */}
          {activeTab === "photo" && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Upload Photo</label>
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-border border-dashed rounded-xl cursor-pointer bg-input hover:bg-input/60 transition-all">
                    <div className="flex flex-col items-center justify-center pt-2 pb-2">
                      <ImageIcon className="w-6 h-6 text-neutral mb-1" />
                      <p className="text-[10px] font-bold text-neutral">Tap to upload custom photo</p>
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const r = new FileReader();
                          r.onloadend = () => {
                            if (r.result) onAddElement("photo", r.result as string);
                          };
                          r.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {selectedElement && selectedElement.type === "photo" ? (
                <div className="space-y-4 pt-3 border-t border-border/55">
                  <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Photo Filters</h4>
                  
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-neutral">
                      <span>Brightness</span>
                      <span>{selectedElement.filter?.brightness || 100}%</span>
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
                          grayscale: selectedElement.filter?.grayscale ?? false
                        }
                      })}
                      className="w-full h-1.5 bg-input rounded-lg appearance-none cursor-pointer accent-accent"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-neutral">
                      <span>Contrast</span>
                      <span>{selectedElement.filter?.contrast || 100}%</span>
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
                          grayscale: selectedElement.filter?.grayscale ?? false
                        }
                      })}
                      className="w-full h-1.5 bg-input rounded-lg appearance-none cursor-pointer accent-accent"
                    />
                  </div>

                  <label className="flex items-center justify-between text-xs font-bold text-neutral pt-1">
                    <span>Grayscale filter</span>
                    <input 
                      type="checkbox" 
                      checked={selectedElement.filter?.grayscale ?? false}
                      onChange={(e) => onUpdateElement(selectedElement.id, {
                        filter: {
                          brightness: selectedElement.filter?.brightness ?? 100,
                          contrast: selectedElement.filter?.contrast ?? 100,
                          grayscale: e.target.checked
                        }
                      })}
                      className="rounded border-border text-accent focus:ring-accent w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <button 
                    onClick={() => onDeleteElement(selectedElement.id)}
                    className="w-full text-red-500 hover:text-white border border-red-500/20 hover:bg-red-500 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-bold transition-colors bg-red-50 dark:bg-red-950/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Photo Layer
                  </button>
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-neutral/70 font-semibold border border-dashed border-border rounded-xl">
                  Select a photo layer on the card to edit filters
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Particles Overlay Effects */}
          {activeTab === "effects" && (
            <div className="space-y-3">
              <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Overlay Particles</h4>
              <div className="grid grid-cols-2 gap-2">
                {PARTICLE_EFFECTS.map((eff) => (
                  <button
                    key={eff.id}
                    onClick={() => onUpdateAnimationEffect(eff.id)}
                    className={`py-2 px-3 rounded-lg border text-left text-xs font-semibold flex items-center gap-2 transition-all ${
                      animationEffect === eff.id 
                        ? "border-accent bg-accent/10 text-accent font-bold" 
                        : "border-border hover:bg-input/60"
                    }`}
                  >
                    <span className="text-sm">{eff.icon}</span>
                    <span>{eff.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Element Animation Editor */}
          {activeTab === "animation" && (
            <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Entrance & Motion Effects</h4>
              {selectedElement ? (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 gap-2">
                    {ELEMENT_ANIMATIONS.map((anim) => (
                      <button
                        key={anim.id}
                        onClick={() => onUpdateElement(selectedElement.id, { animation: anim.id as any })}
                        className={`py-2.5 px-3.5 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                          selectedElement.animation === anim.id 
                            ? "border-accent bg-accent/5 font-bold" 
                            : "border-border hover:bg-input/40 bg-card"
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg border ${selectedElement.animation === anim.id ? "border-accent/40 bg-accent/10 text-accent" : "border-border bg-input text-neutral"}`}>
                          <Play className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className={`text-xs ${selectedElement.animation === anim.id ? "text-accent" : "text-foreground"}`}>{anim.name}</div>
                          <div className="text-[9px] text-neutral/80 mt-0.5 leading-tight">{anim.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-neutral/70 font-semibold border border-dashed border-border rounded-xl">
                  Select a text or photo element on the card to assign animations
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Stickers Selector */}
          {activeTab === "sticker" && (
            <div className="space-y-3">
              <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Decorative Emojis</h4>
              <div className="grid grid-cols-6 gap-2">
                {STICKERS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => onAddElement("sticker", emoji)}
                    className="p-2 text-2xl rounded-xl border border-border bg-input hover:bg-card hover:scale-105 hover:border-accent transition-all flex items-center justify-center"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: Font Face selector */}
          {activeTab === "font" && (
            <div className="space-y-3">
              <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Premium Font Families</h4>
              {selectedElement && selectedElement.type === "text" ? (
                <div className="grid grid-cols-1 gap-2">
                  {FONTS.map((font) => (
                    <button
                      key={font.class}
                      onClick={() => onUpdateElement(selectedElement.id, { fontFamily: font.class })}
                      style={{ fontFamily: font.name }}
                      className={`w-full py-2.5 px-4 rounded-lg border text-left text-sm transition-all ${
                        selectedElement.fontFamily === font.class
                          ? "border-accent bg-accent/5 font-bold text-accent"
                          : "border-border hover:bg-input/60 bg-card"
                      }`}
                    >
                      {font.name}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-neutral/70 font-semibold border border-dashed border-border rounded-xl">
                  Select a text element to adjust its typography font style
                </div>
              )}
            </div>
          )}

          {/* TAB 7: Color Picker swatches */}
          {activeTab === "color" && (
            <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Color Swatches</h4>
              {selectedElement ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-6 gap-3">
                    {COLOR_SWATCHES.map((color) => (
                      <button
                        key={color}
                        onClick={() => onUpdateElement(selectedElement.id, { color })}
                        style={{ backgroundColor: color }}
                        className={`w-full aspect-square rounded-full border border-black/10 shadow-sm relative flex items-center justify-center transition-transform hover:scale-110 active:scale-95 ${
                          selectedElement.color?.toLowerCase() === color.toLowerCase() ? "ring-2 ring-accent" : ""
                        }`}
                      >
                        {selectedElement.color?.toLowerCase() === color.toLowerCase() && (
                          <div className={`w-2 h-2 rounded-full ${color.toLowerCase() === "#ffffff" ? "bg-black" : "bg-white"}`} />
                        )}
                      </button>
                    ))}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-neutral">Custom Hex:</span>
                    <input 
                      type="color" 
                      value={selectedElement.color || "#FFFFFF"}
                      onChange={(e) => onUpdateElement(selectedElement.id, { color: e.target.value })}
                      className="w-10 h-7 rounded border border-border cursor-pointer bg-transparent"
                    />
                    <input 
                      type="text"
                      maxLength={7}
                      value={selectedElement.color || ""}
                      onChange={(e) => onUpdateElement(selectedElement.id, { color: e.target.value })}
                      className="px-2.5 py-1 text-xs rounded border border-border bg-input font-mono w-24 focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-neutral/70 font-semibold border border-dashed border-border rounded-xl">
                  Select an element on the card to customize its color
                </div>
              )}
            </div>
          )}

          {/* TAB 8: Background Music Loops */}
          {activeTab === "music" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <MusicIcon className="w-5 h-5 text-accent" />
                <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Background Soundtrack</h4>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {MUSIC_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    onClick={() => onUpdateMusicTrack(track.id)}
                    className={`py-2.5 px-4 rounded-xl border text-left text-xs font-semibold flex items-center gap-3 transition-all ${
                      musicTrack === track.id
                        ? "border-accent bg-accent/5 font-bold text-accent"
                        : "border-border hover:bg-input bg-card"
                    }`}
                  >
                    <span className="text-base">{track.icon}</span>
                    <span>{track.name}</span>
                    {musicTrack === track.id && (
                      <span className="ml-auto text-[9px] uppercase tracking-wider font-extrabold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full animate-pulse">Playing</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: Background styles / gradients */}
          {activeTab === "background" && (
            <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Canvas Card Backgrounds</h4>
              <div className="grid grid-cols-2 gap-2.5">
                {BACKGROUND_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => onUpdateBackgroundStyle(preset.style)}
                    style={{ background: preset.style }}
                    className={`h-14 rounded-xl border text-left p-2.5 flex flex-col justify-end relative shadow-inner overflow-hidden group transition-all active:scale-95 ${
                      backgroundStyle === preset.style 
                        ? "border-accent ring-2 ring-accent" 
                        : "border-white/10 hover:border-accent"
                    }`}
                  >
                    <span className="text-[9px] font-extrabold text-white px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md w-max shadow-sm border border-white/10">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 10: Layers order list */}
          {activeTab === "layers" && (
            <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Element Depth Order</h4>
              {selectedElement ? (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button 
                      onClick={() => handleBringToFront(selectedElement.id)}
                      className="py-2.5 rounded-lg border border-border hover:bg-input/60 flex items-center justify-center gap-1.5 text-xs font-bold transition-all bg-card"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Bring to Front
                    </button>
                    <button 
                      onClick={() => handleSendToBack(selectedElement.id)}
                      className="py-2.5 rounded-lg border border-border hover:bg-input/60 flex items-center justify-center gap-1.5 text-xs font-bold transition-all bg-card"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Send to Back
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">Active Layers ({elements.length})</label>
                {elements.length > 0 ? (
                  <div className="border border-border rounded-xl overflow-hidden divide-y divide-border">
                    {elements.slice().reverse().map((el, i) => (
                      <div 
                        key={el.id} 
                        onClick={() => onSelectElement(el.id)}
                        className={`flex items-center justify-between p-3.5 cursor-pointer text-xs font-semibold transition-all hover:bg-input/40 ${
                          selectedElement?.id === el.id ? "bg-accent/5 text-accent font-bold" : "bg-card"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-[10px] text-neutral/80 bg-neutral/10 px-2 py-0.5 rounded-md font-mono">#{elements.length - i}</span>
                          <span className="capitalize">{el.type}</span>
                          <span className="text-neutral/70 font-medium truncate max-w-[120px]">
                            ({el.content.startsWith("data:image") ? "Uploaded Asset" : el.content})
                          </span>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteElement(el.id);
                          }}
                          className="text-neutral/50 hover:text-red-500 p-1 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-xs text-neutral/70 font-semibold border border-dashed border-border rounded-xl">
                    No active layers on this card. Add text or stickers.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: AI message recommendation (Accessible inside Text tab) */}
          {activeTab === "ai" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                <h4 className="text-[10px] uppercase font-extrabold text-neutral tracking-wider">AI Wishes Generator</h4>
              </div>

              <div className="flex items-center gap-2 bg-input p-1 rounded-xl">
                {(["emotional", "funny", "romantic", "short"] as const).map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setAiTone(tone)}
                    className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-lg transition-all ${
                      aiTone === tone ? "bg-card text-accent shadow-sm" : "text-neutral hover:text-foreground"
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>

              <Button 
                variant="primary" 
                size="sm" 
                onClick={fetchAISuggestions} 
                disabled={aiLoading}
                className="w-full flex items-center justify-center gap-1.5 shadow-md shadow-accent/15"
              >
                {aiLoading ? "Generating..." : "Generate AI Suggestions"}
              </Button>

              {aiSuggestions.length > 0 && (
                <div className="space-y-2 pt-2 max-h-[160px] overflow-y-auto">
                  {aiSuggestions.map((text, idx) => (
                    <button
                      key={idx}
                      onClick={() => onAddElement("text", text)}
                      className="w-full p-3 rounded-xl border border-border bg-card text-left text-xs font-semibold hover:border-accent hover:bg-accent/5 transition-all text-neutral hover:text-foreground flex flex-col gap-1 shadow-sm"
                    >
                      <span className="italic">"{text}"</span>
                      <span className="text-[9px] uppercase font-extrabold text-accent self-end">Add layer</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
