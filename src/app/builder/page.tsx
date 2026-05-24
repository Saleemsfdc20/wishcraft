"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, ArrowRight, Download, Sparkles, Check, 
  Trash2, RefreshCw, Undo, Eye, CheckCircle2, ChevronRight, AlertCircle,
  Video, Image as ImageIcon, Layers
} from "lucide-react";
import html2canvas from "html2canvas";
import gifshot from "gifshot";
import { TEMPLATES, CATEGORIES, CardTemplate } from "@/utils/templates";
import { Canvas, CanvasElement } from "@/components/builder/canvas";
import { Toolbar } from "@/components/builder/toolbar";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

const BRANDING_NAME = "WishCraft";

const FONT_FAMILY_MAP: Record<string, string> = {
  "font-sans": "Poppins, sans-serif",
  "font-cardInter": "Inter, sans-serif",
  "font-cardPlayfair": "'Playfair Display', serif",
  "font-cardDancing": "'Dancing Script', cursive",
  "font-cardPacifico": "Pacifico, cursive",
  "font-cardGreatVibes": "'Great Vibes', cursive",
  "font-cardSacramento": "Sacramento, cursive",
  "font-cardSatisfy": "Satisfy, cursive",
  "font-cardAlexBrush": "'Alex Brush', cursive",
  "font-cardParisienne": "Parisienne, cursive",
  "font-cardCaveat": "Caveat, cursive",
  "font-cardCinzel": "Cinzel, serif",
  "font-cardCinzelDeco": "'Cinzel Decorative', serif",
  "font-cardMontserrat": "Montserrat, sans-serif",
  "font-cardOutfit": "Outfit, sans-serif",
};

// Curated palette suggested by AI Typographer
const AI_PALETTES = [
  { name: "Lavender Dream", colors: ["#A29BFE", "#6C5CE7", "#FF6B9D"] },
  { name: "Golden Luxury", colors: ["#0A0A0B", "#DFD09E", "#B3A270"] },
  { name: "Sunset Rose", colors: ["#FF7E5F", "#FEB47B", "#FF6B9D"] },
  { name: "Mint Fresh", colors: ["#00B894", "#55EFC4", "#A29BFE"] },
];

function BuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Wizard Steps (1: Category, 2: Template, 3: Customize, 4: Preview/Export)
  const [step, setStep] = useState<number>(1);
  const [category, setCategory] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate | null>(null);
  
  // Canvas State
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [animationEffect, setAnimationEffect] = useState<"hearts" | "snow" | "sparkles" | "balloons" | "flowers" | "fireworks" | "confetti" | "stars" | "none">("none");
  
  // Export States
  const [exportUrl, setExportUrl] = useState<string>("");
  const [exportFormat, setExportFormat] = useState<"png" | "jpeg" | "gif" | "mp4">("png");
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Initialize from search query parameters
  useEffect(() => {
    const qCategory = searchParams.get("category");
    const qTemplate = searchParams.get("template");
    const qDraft = searchParams.get("draft");

    if (qDraft) {
      try {
        const stored = localStorage.getItem("wishcraft_recent_cards");
        if (stored) {
          const drafts = JSON.parse(stored);
          const found = drafts.find((d: any) => d.id === qDraft);
          if (found) {
            setSelectedTemplate(found.template);
            setElements(found.elements);
            setCategory(found.template.category);
            setAnimationEffect(found.animationEffect || found.template.animationEffect || "none");
            setStep(3);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to load draft", e);
      }
    }

    if (qTemplate) {
      const found = TEMPLATES.find(t => t.id === qTemplate);
      if (found) {
        setSelectedTemplate(found);
        setCategory(found.category);
        setAnimationEffect(found.animationEffect);
        initializeCanvas(found);
        setStep(3);
        return;
      }
    }

    if (qCategory) {
      setCategory(qCategory);
      setStep(2);
    }
  }, [searchParams]);

  // Canvas Initialization
  const initializeCanvas = (tpl: CardTemplate) => {
    const initialElements: CanvasElement[] = [
      {
        id: "main-greeting",
        type: "text",
        content: tpl.defaultText,
        x: 50,
        y: 40,
        width: 80,
        rotation: 0,
        fontSize: 32,
        color: tpl.textColor,
        fontFamily: tpl.fontFamily,
      },
      {
        id: "sub-message",
        type: "text",
        content: tpl.defaultSubtext,
        x: 50,
        y: 65,
        width: 75,
        rotation: 0,
        fontSize: 14,
        color: tpl.subtextColor,
        fontFamily: "font-cardInter",
      }
    ];
    setElements(initialElements);
    setSelectedElementId(null);
  };

  // Add new layer elements
  const handleAddElement = (type: "text" | "sticker" | "photo", content: string) => {
    const newEl: CanvasElement = {
      id: `${type}-${Date.now()}`,
      type,
      content,
      x: 50,
      y: 50,
      width: type === "photo" ? 60 : 40,
      rotation: 0,
      fontSize: type === "text" ? 22 : 12,
      color: selectedTemplate?.textColor || "#A29BFE",
      fontFamily: "font-sans",
      ...(type === "photo" ? { filter: { brightness: 100, contrast: 100, grayscale: false } } : {})
    };
    setElements([...elements, newEl]);
    setSelectedElementId(newEl.id);
  };

  // Update elements
  const handleUpdateElement = (id: string, updates: Partial<CanvasElement>) => {
    setElements(elements.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const handleUpdateElementsOrder = (reordered: CanvasElement[]) => {
    setElements(reordered);
  };

  const handleDeleteElement = (id: string) => {
    setElements(elements.filter(el => el.id !== id));
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  };

  // Local storage save draft
  const saveCardProgress = () => {
    if (!selectedTemplate) return;
    try {
      const cardDraft = {
        id: searchParams.get("draft") || `draft-${Date.now()}`,
        template: selectedTemplate,
        elements,
        animationEffect,
        customText: elements.find(e => e.id === "main-greeting")?.content || selectedTemplate.defaultText,
        updatedAt: new Date().toISOString()
      };

      const existing = localStorage.getItem("wishcraft_recent_cards");
      let list = existing ? JSON.parse(existing) : [];
      list = list.filter((item: any) => item.id !== cardDraft.id);
      list.unshift(cardDraft);
      if (list.length > 5) list = list.slice(0, 5);
      
      localStorage.setItem("wishcraft_recent_cards", JSON.stringify(list));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (e) {
      console.error("Error saving draft", e);
    }
  };

  // Draw background linear-gradient or solid color helper
  const drawBackground = (ctx: CanvasRenderingContext2D, style: string, w: number, h: number) => {
    if (style.includes("linear-gradient")) {
      const hexColors = style.match(/#[A-Za-f0-9]{6}/g);
      if (hexColors && hexColors.length >= 2) {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        hexColors.forEach((color, index) => {
          grad.addColorStop(index / (hexColors.length - 1), color);
        });
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = "#A29BFE";
      }
    } else {
      ctx.fillStyle = style;
    }
    ctx.fillRect(0, 0, w, h);
  };

  // Client-Side Canvas Compiler Engine (GIF/MP4 Frame Generator)
  const compileActiveCardToCanvas = async (exportCanvas: HTMLCanvasElement, frameOffset: number = 0) => {
    const ctx = exportCanvas.getContext("2d");
    if (!ctx || !selectedTemplate) return;

    const w = exportCanvas.width;
    const h = exportCanvas.height;
    const scale = w / 360; // Scale factors based on preview layout

    // Clear
    ctx.clearRect(0, 0, w, h);

    // 1. Draw Background
    drawBackground(ctx, selectedTemplate.backgroundStyle, w, h);

    // 2. Draw Static Frame Decorations
    selectedTemplate.decorations.forEach(deco => {
      if (deco === "gold-frame") {
        ctx.strokeStyle = selectedTemplate.textColor;
        ctx.lineWidth = 3 * scale;
        ctx.strokeRect(16 * scale, 16 * scale, w - 32 * scale, h - 32 * scale);
      }
    });

    // 3. Draw Photos, Stickers, and Text Layers sequentially
    for (const el of elements) {
      ctx.save();
      ctx.translate((el.x / 100) * w, (el.y / 100) * h);
      ctx.rotate((el.rotation * Math.PI) / 180);

      const elWidth = (el.width / 100) * w;

      if (el.type === "text") {
        ctx.fillStyle = el.color;
        const fontName = FONT_FAMILY_MAP[el.fontFamily] || "sans-serif";
        ctx.font = `${el.fontSize * scale}px ${fontName}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        // Wrap text to element width
        const words = el.content.split(" ");
        let line = "";
        const lines: string[] = [];
        const maxLineWidth = elWidth;

        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + " ";
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxLineWidth && n > 0) {
            lines.push(line);
            line = words[n] + " ";
          } else {
            line = testLine;
          }
        }
        lines.push(line);

        const lineHeight = el.fontSize * scale * 1.25;
        const startY = -((lines.length - 1) * lineHeight) / 2;

        lines.forEach((l, index) => {
          ctx.fillText(l.trim(), 0, startY + index * lineHeight);
        });
      } else if (el.type === "sticker") {
        ctx.font = `${48 * scale}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(el.content, 0, 0);
      } else if (el.type === "photo") {
        const img = new Image();
        img.src = el.content;
        
        if (img.complete) {
          const aspect = img.height / img.width;
          const elHeight = elWidth * aspect;
          
          if (el.filter) {
            ctx.filter = `brightness(${el.filter.brightness}%) contrast(${el.filter.contrast}%) ${el.filter.grayscale ? "grayscale(100%)" : ""}`;
          }
          
          ctx.drawImage(img, -elWidth / 2, -elHeight / 2, elWidth, elHeight);
        }
      }

      ctx.restore();
    }

    // 4. Draw Animated Particles Layer based on frameOffset index (to animate exports)
    if (animationEffect !== "none") {
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      
      if (animationEffect === "snow") {
        for (let i = 0; i < 25; i++) {
          const px = ((Math.sin(i + frameOffset * 0.05) * 0.5 + 0.5) * w + i * 20) % w;
          const py = (frameOffset * 3 + i * chFactor(h)) % h;
          ctx.beginPath();
          ctx.arc(px, py, 3 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (animationEffect === "hearts") {
        ctx.fillStyle = "#FF6B9D";
        for (let i = 0; i < 15; i++) {
          const px = (i * 35 + frameOffset * 0.5) % w;
          const py = (h - (frameOffset * 2.5 + i * 40) % h);
          drawHeartShape(ctx, px, py, 8 * scale);
        }
      } else if (animationEffect === "confetti") {
        const confColors = ["#A29BFE", "#FF6B9D", "#00B894", "#FFE600"];
        for (let i = 0; i < 30; i++) {
          const px = (i * 15 + Math.sin(frameOffset * 0.08 + i) * 30) % w;
          const py = (frameOffset * 4 + i * chFactor(h)) % h;
          ctx.fillStyle = confColors[i % confColors.length];
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate((frameOffset * 4 + i * 15) * Math.PI / 180);
          ctx.fillRect(-3 * scale, -5 * scale, 6 * scale, 10 * scale);
          ctx.restore();
        }
      } else if (animationEffect === "stars" || animationEffect === "sparkles") {
        ctx.fillStyle = "#FFE600";
        for (let i = 0; i < 20; i++) {
          const px = (i * 25 + 10) % w;
          const py = (i * 45 + 30) % h;
          const alpha = Math.abs(Math.sin(frameOffset * 0.1 + i));
          ctx.globalAlpha = alpha;
          ctx.fillRect(px - 2 * scale, py - 2 * scale, 4 * scale, 4 * scale);
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
    }
  };

  const chFactor = (h: number) => h / 15;

  const drawHeartShape = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - size / 2, y - size / 2, x - size, y + size / 3, x, y + size);
    ctx.bezierCurveTo(x + size, y + size / 3, x + size / 2, y - size / 2, x, y);
    ctx.fill();
  };

  // Compile Static or Animated Card export
  const generateExport = async () => {
    setSelectedElementId(null);
    setIsExporting(true);
    setExportProgress(10);
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // For Static PNG/JPG exports
    if (exportFormat === "png" || exportFormat === "jpeg") {
      const node = document.getElementById("wishcraft-card-canvas");
      if (!node) {
        setIsExporting(false);
        return;
      }
      try {
        const canvas = await html2canvas(node, {
          scale: 3,
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          logging: false
        });
        setExportProgress(90);
        const mime = exportFormat === "png" ? "image/png" : "image/jpeg";
        setExportUrl(canvas.toDataURL(mime, 0.95));
        saveCardProgress();
        setStep(4);
      } catch (e) {
        console.error("Static export error", e);
      } finally {
        setIsExporting(false);
      }
      return;
    }

    // Allocate temporary canvas for animation rendering
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 600;
    exportCanvas.height = 800;

    // A. For GIF compiles
    if (exportFormat === "gif") {
      const frames: string[] = [];
      const totalFrames = 20;

      for (let f = 0; f < totalFrames; f++) {
        await compileActiveCardToCanvas(exportCanvas, f);
        frames.push(exportCanvas.toDataURL("image/jpeg", 0.8));
        setExportProgress(Math.round((f / totalFrames) * 80) + 10);
      }

      gifshot.createGIF({
        images: frames,
        gifWidth: 360,
        gifHeight: 480,
        interval: 0.1, // 100ms per frame
        numFrames: totalFrames,
      }, (obj) => {
        if (!obj.error) {
          setExportUrl(obj.image);
          saveCardProgress();
          setStep(4);
        } else {
          console.error("GIF compiler error", obj.errorMsg);
        }
        setIsExporting(false);
      });
      return;
    }

    // B. For MP4/WebM recording exports
    if (exportFormat === "mp4") {
      const chunks: BlobPart[] = [];
      const stream = exportCanvas.captureStream(25); // 25 fps
      
      let options = { mimeType: "video/webm;codecs=vp9" };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: "video/webm" };
      }
      
      const recorder = new MediaRecorder(stream, options);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        setExportUrl(URL.createObjectURL(blob));
        saveCardProgress();
        setStep(4);
        setIsExporting(false);
      };

      recorder.start();

      let currentFrame = 0;
      const recordTimer = setInterval(async () => {
        await compileActiveCardToCanvas(exportCanvas, currentFrame);
        currentFrame++;
        setExportProgress(Math.round((currentFrame / 75) * 80) + 10); // 3 seconds at 25 fps = 75 frames
        
        if (currentFrame >= 75) {
          clearInterval(recordTimer);
          recorder.stop();
        }
      }, 40); // 25 fps loop
    }
  };

  const triggerDownload = () => {
    if (!exportUrl) return;
    const a = document.createElement("a");
    a.href = exportUrl;
    a.download = `wishcraft-card-${category || "greeting"}.${exportFormat}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getShareUrl = () => {
    const text = encodeURIComponent("Check out this awesome greeting e-card I designed on WishCraft! Create yours instantly: ");
    const siteUrl = encodeURIComponent("https://wishcraft.com");
    return `https://api.whatsapp.com/send?text=${text}${siteUrl}`;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow flex flex-col">
      
      {/* Dynamic Ad Header placeholder (Premium Ads placement) */}
      <div className="w-full h-20 mb-8 rounded-card border border-border/50 bg-card/60 flex items-center justify-center text-[10px] uppercase font-bold text-neutral tracking-widest glassmorphism">
        <span>Sponsored Ad Space - Supports free creation</span>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2 mb-10 text-xs sm:text-sm font-bold uppercase tracking-wider overflow-x-auto py-2">
        <span className={`${step === 1 ? "text-accent" : "text-neutral"}`}>1. Occasion</span>
        <ChevronRight className="h-4 w-4 text-neutral flex-shrink-0" />
        <span className={`${step === 2 ? "text-accent" : "text-neutral"}`}>2. Template</span>
        <ChevronRight className="h-4 w-4 text-neutral flex-shrink-0" />
        <span className={`${step === 3 ? "text-accent" : "text-neutral"}`}>3. Customize</span>
        <ChevronRight className="h-4 w-4 text-neutral flex-shrink-0" />
        <span className={`${step === 4 ? "text-accent" : "text-neutral"}`}>4. Share</span>
      </div>

      {/* STEP 1: Select Category */}
      {step === 1 && (
        <div className="flex-grow flex flex-col items-center">
          <div className="text-center max-w-xl mb-10">
            <h1 className="text-3xl font-extrabold mb-3">Choose the Occasion</h1>
            <p className="text-sm text-neutral font-medium">
              Select the event or celebration you are designing for. No login required.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-4xl">
            {CATEGORIES.map((cat) => (
              <GlassCard
                key={cat.id}
                interactive
                onClick={() => {
                  setCategory(cat.id);
                  setStep(2);
                }}
                className="flex flex-col items-center p-8 gap-4 border border-border/50"
              >
                <span className="text-5xl">{cat.icon}</span>
                <span className="font-bold text-foreground text-base">{cat.name}</span>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: Choose Template */}
      {step === 2 && (
        <div className="flex-grow flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <button onClick={() => setStep(1)} className="p-2.5 rounded-full hover:bg-input border border-border">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold capitalize">{category.replace("-", " ")} Templates</h1>
              <p className="text-xs text-neutral font-medium">Select a base layout. Icons indicate animation supports.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {TEMPLATES.filter(t => t.category === category).map((tpl) => (
              <GlassCard
                key={tpl.id}
                interactive
                onClick={() => {
                  setSelectedTemplate(tpl);
                  setAnimationEffect(tpl.isAnimated ? tpl.animationEffect : "none");
                  initializeCanvas(tpl);
                  setStep(3);
                }}
                className="p-4 flex flex-col justify-between min-h-[300px] relative overflow-hidden group"
              >
                <div className="absolute inset-0" style={{ background: tpl.backgroundStyle }} />
                
                <div className="flex justify-between items-start z-10 w-full">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-bold backdrop-blur-sm uppercase">
                    {tpl.styleCategory}
                  </span>
                  {tpl.isAnimated && (
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-accent/90 text-white font-black flex items-center gap-1 shadow-sm">
                      <Video className="w-3 h-3" />
                      ANIMATED
                    </span>
                  )}
                </div>

                <div className="text-center my-auto z-10">
                  <p className={`${tpl.fontFamily} text-xl font-bold leading-normal`} style={{ color: tpl.textColor }}>
                    {tpl.defaultText}
                  </p>
                </div>
                <div className="text-[10px] text-white/80 font-medium text-center z-10 line-clamp-2 px-1">
                  "{tpl.defaultSubtext}"
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: Customize Editor Layout */}
      {step === 3 && selectedTemplate && (
        <div className="flex-grow flex flex-col">
          
          {/* Header toolbar actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setStep(2)} 
                className="p-2.5 rounded-full hover:bg-input border border-border transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-extrabold">{selectedTemplate.name}</h1>
                <p className="text-xs text-neutral font-medium">Design live. Switch tabs to adjust elements and animations.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={saveCardProgress}
                className="px-4.5 py-2.5 rounded-full text-xs font-bold border border-border hover:bg-input flex items-center gap-1.5 transition-all text-foreground bg-card"
              >
                {saveSuccess ? <Check className="h-4 w-4 text-green-500" /> : <Undo className="h-4 w-4" />}
                {saveSuccess ? "Draft Saved" : "Save Draft"}
              </button>
              
              <Button
                variant="primary"
                size="md"
                onClick={generateExport}
                disabled={isExporting}
                className="flex-grow sm:flex-grow-0 flex items-center gap-1 shadow-lg shadow-accent/20"
              >
                {isExporting ? `Compiling (${exportProgress}%)...` : "Export Card"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Builder Workspace split screen */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Canvas Preview */}
            <div className="lg:col-span-6 xl:col-span-7 flex justify-center items-center p-4 rounded-2xl bg-input/40 border border-border/50">
              <div className="w-full max-w-[360px]">
                <Canvas
                  template={selectedTemplate}
                  elements={elements}
                  selectedId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onUpdateElement={handleUpdateElement}
                  animationEffect={animationEffect}
                />
              </div>
            </div>

            {/* Right Column: Customization Sidebar */}
            <div className="lg:col-span-6 xl:col-span-5 h-[580px] lg:h-[530px]">
              <Toolbar
                category={category}
                elements={elements}
                selectedElement={elements.find(el => el.id === selectedElementId) || null}
                onAddElement={handleAddElement}
                onUpdateElement={handleUpdateElement}
                onDeleteElement={handleDeleteElement}
                onUpdateElementsOrder={handleUpdateElementsOrder}
                animationEffect={animationEffect}
                onUpdateAnimationEffect={setAnimationEffect}
              />
            </div>

          </div>
        </div>
      )}

      {/* STEP 4: Export Preview & Sharing */}
      {step === 4 && (
        <div className="flex-grow flex flex-col items-center">
          <div className="text-center max-w-xl mb-8 flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-1">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-extrabold">WishCraft Compiled!</h1>
            <p className="text-sm text-neutral font-medium">
              Your greeting e-card is finalized.
            </p>
          </div>

          <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            
            {/* Left side: Export Image Preview */}
            <div className="md:col-span-6 flex flex-col items-center gap-4">
              <div className="w-full max-w-[320px] rounded-card overflow-hidden shadow-2xl border border-border p-1 bg-gradient-to-tr from-primary to-accent">
                {exportFormat === "mp4" ? (
                  <video
                    src={exportUrl}
                    controls
                    loop
                    autoPlay
                    className="w-full aspect-[3/4] object-cover rounded-card"
                  />
                ) : (
                  <img
                    src={exportUrl}
                    alt="Finalized E-Card"
                    className="w-full aspect-[3/4] object-cover rounded-card"
                  />
                )}
              </div>
              <span className="text-[10px] text-neutral font-semibold">
                Resize profiles: WhatsApp (Compressed) | Instagram Story (1080x1920 viewport) | Pinterest (1000x1500)
              </span>
            </div>

            {/* Right side: Actions & Share Grid */}
            <div className="md:col-span-6 space-y-6 w-full text-left">
              
              <div className="p-5 rounded-2xl border border-border bg-card space-y-4 shadow">
                <h3 className="font-bold text-foreground text-sm uppercase tracking-wider">Format Options</h3>
                
                <div className="grid grid-cols-2 gap-2">
                  {(["png", "jpeg", "gif", "mp4"] as const).map((fmt) => (
                    <button 
                      key={fmt}
                      onClick={() => {
                        setExportFormat(fmt);
                        setStep(3); // Go back to customize, re-compile triggered on next click
                      }}
                      className={`py-2 rounded-xl border text-xs font-bold transition-all uppercase ${
                        exportFormat === fmt 
                          ? "bg-accent/15 border-accent text-accent" 
                          : "border-border text-neutral hover:bg-input"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>

                <Button variant="primary" size="lg" className="w-full shadow-lg" onClick={triggerDownload}>
                  <Download className="h-5 w-5 mr-2" />
                  Download to Device
                </Button>
              </div>

              {/* Share Channels */}
              <div className="p-5 rounded-2xl border border-border bg-card space-y-4 shadow">
                <h3 className="font-bold text-foreground text-sm uppercase tracking-wider">Viral Sharing</h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <a 
                    href={getShareUrl()} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-3 border border-border bg-input hover:bg-card hover:border-[#25D366] hover:text-[#25D366] rounded-xl flex items-center justify-center gap-2 font-bold text-xs transition-all text-foreground"
                  >
                    <span>WhatsApp Share</span>
                  </a>
                  <button 
                    onClick={() => alert("Copied page link! Upload card WebM file directly into Instagram Stories.")}
                    className="p-3 border border-border bg-input hover:bg-card hover:border-[#E1306C] hover:text-[#E1306C] rounded-xl flex items-center justify-center gap-2 font-bold text-xs transition-all text-foreground"
                  >
                    <span>Instagram Story</span>
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  variant="outline" 
                  size="md" 
                  className="flex-1"
                  onClick={() => setStep(3)}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Adjust Details
                </Button>
                <Button 
                  variant="glass" 
                  size="md" 
                  className="flex-1"
                  onClick={() => {
                    setSelectedTemplate(null);
                    setElements([]);
                    setCategory("");
                    setStep(1);
                  }}
                >
                  Create New Card
                </Button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Dynamic Ad Footer placeholder */}
      <div className="w-full h-24 mt-12 rounded-card border border-border/50 bg-card/60 flex items-center justify-center text-[10px] uppercase font-bold text-neutral tracking-widest glassmorphism">
        <span>Sponsored Ad Space - Supports free creation</span>
      </div>

    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={
      <div className="w-full flex-grow flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3 text-neutral font-bold text-sm">
          <div className="w-8 h-8 rounded-full border-4 border-t-accent border-r-transparent border-b-transparent border-l-transparent animate-spin" />
          <span>Loading WishCraft Creator...</span>
        </div>
      </div>
    }>
      <BuilderContent />
    </Suspense>
  );
}
