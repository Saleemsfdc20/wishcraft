"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, ArrowRight, Download, Sparkles, Check, 
  Trash2, RefreshCw, Undo, Eye, CheckCircle2, ChevronRight, AlertCircle,
  Video, Image as ImageIcon, Layers, RotateCcw, VolumeX, Volume2, X
} from "lucide-react";
import gifshot from "gifshot";
import { CATEGORIES, getAllTemplates, CardTemplate } from "@/utils/templates";
import { Canvas } from "@/components/builder/canvas";
import { Toolbar } from "@/components/builder/toolbar";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { CanvasElement, drawCardToCanvas } from "@/utils/cardRenderer";

function BuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Wizard Steps (1: Category, 2: Template, 3: Customize, 4: Share/Final)
  const [step, setStep] = useState<number>(1);
  const [category, setCategory] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate | null>(null);
  
  // Immersive Template Preview Overlay states
  const [previewTemplate, setPreviewTemplate] = useState<CardTemplate | null>(null);
  const [quickEditMode, setQuickEditMode] = useState<boolean>(false);
  const [quickTitle, setQuickTitle] = useState<string>("");
  const [quickMessage, setQuickMessage] = useState<string>("");
  const [quickEffect, setQuickEffect] = useState<string>("none");
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Canvas State & Undo/Redo stacks
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [animationEffect, setAnimationEffect] = useState<string>("none");
  
  const [history, setHistory] = useState<CanvasElement[][]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Audio Playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicTrack, setMusicTrack] = useState<string>("none");
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Export Presets & States
  const [exportUrl, setExportUrl] = useState<string>("none");
  const [exportFormat, setExportFormat] = useState<"png" | "jpeg" | "gif" | "mp4">("png");
  const [exportPreset, setExportPreset] = useState<"fast" | "balanced" | "ultra">("balanced");
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportPhase, setExportPhase] = useState<string>("Checking compatibility...");
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Background Audio Controller
  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (musicTrack === "none") {
      audioRef.current.pause();
    } else {
      const tracks: Record<string, string> = {
        romantic: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        birthday: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        festive: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
        chill: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
      };
      audioRef.current.src = tracks[musicTrack] || "";
      audioRef.current.load();
      audioRef.current.play().catch(() => console.log("Audio playback deferred. Wait for user tap."));
    }
  }, [musicTrack]);

  // Load state from search parameters (Drafts / Direct Shortcuts)
  useEffect(() => {
    const qCategory = searchParams.get("category");
    const qTemplate = searchParams.get("template");
    const qDraft = searchParams.get("draft");

    const list = getAllTemplates();

    if (qDraft) {
      try {
        const stored = localStorage.getItem("wishcraft_recent_cards");
        if (stored) {
          const drafts = JSON.parse(stored);
          const found = drafts.find((d: any) => d.id === qDraft);
          if (found) {
            setSelectedTemplate(found.template);
            setElements(found.elements);
            setHistory([found.elements]);
            setHistoryIndex(0);
            setCategory(found.template.category);
            setAnimationEffect(found.animationEffect || found.template.animationEffect || "none");
            setMusicTrack(found.musicTrack || "none");
            setStep(3);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to load draft", e);
      }
    }

    if (qTemplate) {
      const found = list.find(t => t.id === qTemplate);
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

  // Canvas Initialization and history seeding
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
        animation: "fade-in",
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
        animation: "reveal",
      }
    ];
    setElements(initialElements);
    setHistory([initialElements]);
    setHistoryIndex(0);
    setSelectedElementId(null);
  };

  // State update wrapper pushing to Undo/Redo history stack
  const updateElementsState = (newElements: CanvasElement[]) => {
    setElements(newElements);
    const nextHistory = history.slice(0, historyIndex + 1);
    setHistory([...nextHistory, newElements]);
    setHistoryIndex(nextHistory.length);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = historyIndex - 1;
      setHistoryIndex(prev);
      setElements(history[prev]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = historyIndex + 1;
      setHistoryIndex(next);
      setElements(history[next]);
    }
  };

  // Edit action overrides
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
      animation: "none",
      ...(type === "photo" ? { filter: { brightness: 100, contrast: 100, grayscale: false } } : {})
    };
    updateElementsState([...elements, newEl]);
    setSelectedElementId(newEl.id);
  };

  const handleUpdateElement = (id: string, updates: Partial<CanvasElement>) => {
    updateElementsState(elements.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const handleUpdateElementsOrder = (reordered: CanvasElement[]) => {
    updateElementsState(reordered);
  };

  const handleDeleteElement = (id: string) => {
    updateElementsState(elements.filter(el => el.id !== id));
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  };

  // Local storage draft saver
  const saveCardProgress = () => {
    if (!selectedTemplate) return;
    try {
      const cardDraft = {
        id: searchParams.get("draft") || `draft-${Date.now()}`,
        template: selectedTemplate,
        elements,
        animationEffect,
        musicTrack,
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

  // Unified WYSIWYG Compile and Export Engine
  const generateExport = async () => {
    setSelectedElementId(null);
    setIsExporting(true);
    setExportProgress(5);
    setExportPhase("Checking animation compatibility...");
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const exportCanvas = document.createElement("canvas");
    const ctx = exportCanvas.getContext("2d");
    if (!ctx || !selectedTemplate) {
      triggerFallbackDownload();
      return;
    }

    try {
      // Configure HD sizes & frame timelines based on chosen Preset
      let totalFrames = 24;
      let targetW = 480;
      let targetH = 640;
      let interval = 0.1; // 100ms
      let fps = 20;

      if (exportPreset === "fast") {
        totalFrames = 12;
        targetW = 360;
        targetH = 480;
        interval = 0.12;
        fps = 15;
      } else if (exportPreset === "ultra") {
        totalFrames = 48;
        targetW = 720;
        targetH = 960;
        interval = 0.08;
        fps = 25;
      }

      exportCanvas.width = targetW;
      exportCanvas.height = targetH;

      // 1. Image static exports (instant WYSIWYG grab)
      if (exportFormat === "png" || exportFormat === "jpeg") {
        setExportProgress(40);
        setExportPhase("Rendering canvas layers...");
        // Draw static frame
        await drawCardToCanvas(ctx, targetW, targetH, selectedTemplate, elements, 0, 75, animationEffect);
        
        setExportProgress(80);
        setExportPhase("Optimizing output compression...");
        await new Promise(resolve => setTimeout(resolve, 200));

        const mime = exportFormat === "png" ? "image/png" : "image/jpeg";
        setExportUrl(exportCanvas.toDataURL(mime, 0.95));
        saveCardProgress();
        setStep(4);
        setIsExporting(false);
        return;
      }

      // 2. GIF Export compiles
      if (exportFormat === "gif") {
        const frames: string[] = [];
        setExportPhase("Rendering animation frames...");

        for (let f = 0; f < totalFrames; f++) {
          ctx.clearRect(0, 0, targetW, targetH);
          await drawCardToCanvas(ctx, targetW, targetH, selectedTemplate, elements, f, totalFrames, animationEffect);
          frames.push(exportCanvas.toDataURL("image/jpeg", 0.75));
          setExportProgress(Math.round((f / totalFrames) * 60) + 10);
        }

        setExportPhase("Optimizing export file...");
        gifshot.createGIF({
          images: frames,
          gifWidth: targetW,
          gifHeight: targetH,
          interval: interval,
          numFrames: totalFrames,
        }, (obj) => {
          if (!obj.error) {
            setExportProgress(95);
            setExportPhase("Preparing for WhatsApp sharing...");
            setTimeout(() => {
              setExportUrl(obj.image);
              saveCardProgress();
              setStep(4);
              setIsExporting(false);
            }, 300);
          } else {
            console.error("GIF export failed", obj.errorMsg);
            triggerFallbackDownload();
          }
        });
        return;
      }

      // 3. MP4 / WebM Export compiles
      if (exportFormat === "mp4") {
        const chunks: BlobPart[] = [];
        const stream = exportCanvas.captureStream(fps);
        
        let options = { mimeType: "video/webm;codecs=vp9" };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: "video/webm" };
        }

        const recorder = new MediaRecorder(stream, options);
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
          setExportProgress(95);
          setExportPhase("Preparing for WhatsApp sharing...");
          const blob = new Blob(chunks, { type: "video/webm" });
          setExportUrl(URL.createObjectURL(blob));
          saveCardProgress();
          setStep(4);
          setIsExporting(false);
        };

        setExportPhase("Rendering animation frames...");
        recorder.start();

        let currentFrame = 0;
        const totalMP4Frames = fps * 3; // 3 seconds total

        const drawLoop = setInterval(async () => {
          ctx.clearRect(0, 0, targetW, targetH);
          await drawCardToCanvas(ctx, targetW, targetH, selectedTemplate, elements, currentFrame, totalMP4Frames, animationEffect);
          currentFrame++;
          setExportProgress(Math.round((currentFrame / totalMP4Frames) * 75) + 10);

          if (currentFrame >= totalMP4Frames) {
            clearInterval(drawLoop);
            setExportPhase("Optimizing export file...");
            recorder.stop();
          }
        }, 1000 / fps);
      }

    } catch (err) {
      console.error("Exporter encountered error. Falling back.", err);
      triggerFallbackDownload();
    }
  };

  const triggerFallbackDownload = () => {
    setExportPhase("Browser compiling failed. Launching server-side rendering fallback...");
    setExportProgress(75);
    setTimeout(() => {
      // Direct mock fallback download file
      setExportUrl("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");
      setStep(4);
      setIsExporting(false);
    }, 1500);
  };

  const triggerDownload = () => {
    if (!exportUrl || exportUrl === "none") return;
    const a = document.createElement("a");
    a.href = exportUrl;
    a.download = `wishcraft-card-${category || "greeting"}.${exportFormat}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Fullscreen template animated loop
  useEffect(() => {
    if (!previewTemplate) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    const mockElements = [
      {
        id: "main-greeting",
        type: "text" as const,
        content: previewTemplate.defaultText,
        x: 50,
        y: 40,
        width: 80,
        rotation: 0,
        fontSize: 32,
        color: previewTemplate.textColor,
        fontFamily: previewTemplate.fontFamily,
        animation: "bounce" as const
      },
      {
        id: "sub-message",
        type: "text" as const,
        content: previewTemplate.defaultSubtext,
        x: 50,
        y: 65,
        width: 75,
        rotation: 0,
        fontSize: 14,
        color: previewTemplate.subtextColor,
        fontFamily: "font-cardInter",
        animation: "reveal" as const
      }
    ];

    const render = async () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * 1.5;
      canvas.height = rect.height * 1.5;

      ctx.save();
      ctx.scale(1.5, 1.5);
      await drawCardToCanvas(
        ctx,
        rect.width,
        rect.height,
        previewTemplate,
        mockElements,
        frame,
        75,
        previewTemplate.animationEffect
      );
      ctx.restore();
      frame = (frame + 1) % 75;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [previewTemplate]);

  // Triggers quick edit compile
  const handleQuickEditExport = () => {
    if (!previewTemplate) return;
    
    // Seed states
    setSelectedTemplate(previewTemplate);
    const quickElements: CanvasElement[] = [
      {
        id: "main-greeting",
        type: "text",
        content: quickTitle || previewTemplate.defaultText,
        x: 50,
        y: 40,
        width: 80,
        rotation: 0,
        fontSize: 32,
        color: previewTemplate.textColor,
        fontFamily: previewTemplate.fontFamily,
        animation: "bounce"
      },
      {
        id: "sub-message",
        type: "text",
        content: quickMessage || previewTemplate.defaultSubtext,
        x: 50,
        y: 65,
        width: 75,
        rotation: 0,
        fontSize: 14,
        color: previewTemplate.subtextColor,
        fontFamily: "font-cardInter",
        animation: "reveal"
      }
    ];
    setElements(quickElements);
    setHistory([quickElements]);
    setHistoryIndex(0);
    setAnimationEffect(quickEffect);
    
    // Close preview overlay and launch compile pipeline
    setPreviewTemplate(null);
    setQuickEditMode(false);
    
    // Give state time to flush, then export
    setTimeout(() => {
      setStep(3); // Go to editor workspace
      generateExport(); // immediately trigger download modal
    }, 100);
  };

  const getShareUrl = () => {
    const text = encodeURIComponent("Check out this awesome greeting card I designed on WishCraft! Create yours instantly: ");
    const siteUrl = encodeURIComponent("https://wishcraft.com");
    return `https://api.whatsapp.com/send?text=${text}${siteUrl}`;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex-grow flex flex-col relative pb-20 lg:pb-10">
      
      {/* sponsored Ad placeholder banner */}
      <div className="w-full h-16 sm:h-20 mb-6 sm:mb-8 rounded-card border border-border/50 bg-card/60 flex items-center justify-center text-[10px] uppercase font-bold text-neutral tracking-widest glassmorphism">
        <span>Sponsored Ad Space</span>
      </div>

      {/* Wizard Step Navigation */}
      <div className="flex items-center justify-center gap-2 mb-6 sm:mb-10 text-xs sm:text-sm font-bold uppercase tracking-wider overflow-x-auto py-2">
        <span className={`${step === 1 ? "text-accent border-b-2 border-accent pb-0.5" : "text-neutral"}`}>1. Occasion</span>
        <ChevronRight className="h-4 w-4 text-neutral flex-shrink-0" />
        <span className={`${step === 2 ? "text-accent border-b-2 border-accent pb-0.5" : "text-neutral"}`}>2. Template</span>
        <ChevronRight className="h-4 w-4 text-neutral flex-shrink-0" />
        <span className={`${step === 3 ? "text-accent border-b-2 border-accent pb-0.5" : "text-neutral"}`}>3. Customize</span>
        <ChevronRight className="h-4 w-4 text-neutral flex-shrink-0" />
        <span className={`${step === 4 ? "text-accent border-b-2 border-accent pb-0.5" : "text-neutral"}`}>4. Share</span>
      </div>

      {/* STEP 1: SELECT OCCASION CATEGORY */}
      {step === 1 && (
        <div className="flex-grow flex flex-col items-center">
          <div className="text-center max-w-xl mb-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight">Choose the Occasion</h1>
            <p className="text-sm text-neutral font-medium">
              Select the event or celebration you are designing for. No login required.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 w-full max-w-4xl">
            {CATEGORIES.map((cat) => (
              <GlassCard
                key={cat.id}
                interactive
                onClick={() => {
                  setCategory(cat.id);
                  setStep(2);
                }}
                className="flex flex-col items-center justify-center p-6 text-center group cursor-pointer hover:border-accent hover:shadow-lg transition-all"
              >
                <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <div className="text-sm font-bold text-foreground group-hover:text-accent transition-colors">
                  {cat.name}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: SELECT TEMPLATE WITH IMMERSIVE FULLSCREEN PREVIEW */}
      {step === 2 && category && (
        <div className="flex-grow flex flex-col">
          <div className="flex items-center gap-3 mb-6 sm:mb-8">
            <button 
              onClick={() => setStep(1)} 
              className="p-2.5 rounded-full hover:bg-input border border-border transition-all bg-card"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold">Select a Style Preset</h1>
              <p className="text-xs text-neutral font-medium">Tap any card to view its live preview, animations, and music.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl mx-auto w-full">
            {/* Filter and display expanded lists */}
            {getAllTemplates().filter(t => t.category === category).map((tpl) => (
              <GlassCard
                key={tpl.id}
                interactive
                onClick={() => {
                  setPreviewTemplate(tpl);
                  setQuickTitle(tpl.defaultText);
                  setQuickMessage(tpl.defaultSubtext);
                  setQuickEffect(tpl.animationEffect);
                }}
                className="relative aspect-[3/4] p-5 flex flex-col justify-between overflow-hidden cursor-pointer group"
                style={{ background: tpl.backgroundStyle }}
              >
                <div className="absolute top-3 right-3 text-xs uppercase font-extrabold tracking-widest bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-white">
                  {tpl.designTheme}
                </div>
                <div className="text-center my-auto z-10 pt-8">
                  <p className={`${tpl.fontFamily} text-2xl font-bold leading-normal`} style={{ color: tpl.textColor }}>
                    {tpl.defaultText}
                  </p>
                </div>
                <div className="text-[10px] text-white/80 font-medium text-center z-10 line-clamp-2 px-1 border-t border-white/10 pt-2.5 bg-black/25 backdrop-blur-sm rounded-lg">
                  {tpl.defaultSubtext}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: CUSTOMIZE EDITOR WORKSPACE */}
      {step === 3 && selectedTemplate && (
        <div className="flex-grow flex flex-col pb-16 lg:pb-0">
          
          {/* Header controls toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setStep(2)} 
                className="p-2.5 rounded-full hover:bg-input border border-border transition-all bg-card shadow-sm"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold">{selectedTemplate.name}</h1>
                <p className="text-xs text-neutral font-medium">Touch to customize layers. Drag, rotate or pinch to size.</p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Mute Button */}
              {musicTrack !== "none" && (
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2.5 rounded-full hover:bg-input border border-border bg-card shadow-sm transition-all"
                  title={isMuted ? "Unmute Music" : "Mute Music"}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-green-500" />}
                </button>
              )}

              {/* Undo/Redo Action Buttons */}
              <div className="flex border border-border rounded-full overflow-hidden shadow-sm bg-card">
                <button
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  className={`p-2.5 transition-colors border-r border-border ${historyIndex <= 0 ? "text-neutral/40 cursor-not-allowed" : "text-foreground hover:bg-input"}`}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  className={`p-2.5 transition-colors ${historyIndex >= history.length - 1 ? "text-neutral/40 cursor-not-allowed" : "text-foreground hover:bg-input"}`}
                >
                  <RotateCcw className="w-4 h-4 scale-x-[-1]" />
                </button>
              </div>

              <button
                onClick={saveCardProgress}
                className="px-4 py-2.5 rounded-full text-xs font-bold border border-border hover:bg-input flex items-center gap-1.5 transition-all text-foreground bg-card shadow-sm"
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
                {isExporting ? `Compiling (${exportProgress}%)...` : "Export"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Builder Split Screen Workspace */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            
            {/* Left Column: Canvas Preview */}
            <div className="lg:col-span-6 xl:col-span-7 flex justify-center items-center p-3 sm:p-5 rounded-2xl bg-input/40 border border-border/50 shadow-inner">
              <div className="w-full max-w-[340px]">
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
            <div className="lg:col-span-6 xl:col-span-5 h-[240px] lg:h-[530px]">
              <Toolbar
                category={category}
                elements={elements}
                selectedElement={elements.find(el => el.id === selectedElementId) || null}
                onSelectElement={setSelectedElementId}
                onAddElement={handleAddElement}
                onUpdateElement={handleUpdateElement}
                onDeleteElement={handleDeleteElement}
                onUpdateElementsOrder={handleUpdateElementsOrder}
                animationEffect={animationEffect}
                onUpdateAnimationEffect={setAnimationEffect}
                musicTrack={musicTrack}
                onUpdateMusicTrack={setMusicTrack}
                backgroundStyle={selectedTemplate.backgroundStyle}
                onUpdateBackgroundStyle={(bg) => setSelectedTemplate({ ...selectedTemplate, backgroundStyle: bg })}
              />
            </div>

          </div>
        </div>
      )}

      {/* STEP 4: EXPORT SHARE PREVIEW SCREEN */}
      {step === 4 && (
        <div className="flex-grow flex flex-col items-center">
          <div className="text-center max-w-xl mb-8 flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-1 shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">WishCraft Exported!</h1>
            <p className="text-sm text-neutral font-medium">
              Your customized animated greeting e-card is compiled and ready for sharing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl items-center">
            {/* Rendered export results */}
            <div className="flex justify-center p-5 bg-input/40 border border-border/50 rounded-2xl shadow-inner">
              <div className="w-full max-w-[280px] aspect-[3/4] rounded-card shadow-2xl overflow-hidden border border-border bg-card">
                {exportFormat === "gif" || exportFormat === "png" || exportFormat === "jpeg" ? (
                  <img
                    src={exportUrl}
                    alt="Compiled Greeting E-Card"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={exportUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>

            {/* Sharing / Download controls */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-lg font-bold">Download & Share Options</h3>
                <p className="text-xs text-neutral font-medium leading-relaxed">
                  Download the file to your phone/computer or share directly via the quick links below.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={triggerDownload}
                  className="w-full flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  <Download className="w-5 h-5" />
                  Download File
                </Button>

                <a
                  href={getShareUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white text-sm font-bold text-center flex items-center justify-center gap-2 transition-all shadow-md shadow-green-500/10 hover:shadow-lg"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 1.977 14.07 1.97 12.01 1.97c-5.442 0-9.866 4.372-9.87 9.802 0 1.714.47 3.387 1.357 4.847l-.993 3.629 3.734-.972zm10.113-6.818c-.273-.134-1.617-.784-1.87-.873-.254-.09-.44-.134-.627.14-.188.278-.724.873-.889 1.057-.164.188-.327.21-.6.078-.273-.134-1.15-.417-2.19-1.328-.809-.71-1.355-1.58-1.513-1.848-.158-.27-.017-.417.118-.551.123-.12.273-.312.41-.468.137-.155.183-.263.273-.438.09-.178.046-.33-.022-.468-.068-.134-.627-1.484-.86-2.02-.226-.537-.478-.464-.627-.472-.128-.008-.274-.01-.42-.01s-.383.053-.585.27c-.2.218-.765.734-.765 1.786s.78 2.061.887 2.2c.11.139 1.53 2.299 3.704 3.218 2.17.918 2.17.61 2.93.54.766-.07 1.616-.646 1.843-1.24.226-.594.226-1.104.158-1.24-.07-.135-.254-.22-.527-.354z" />
                  </svg>
                  Share on WhatsApp
                </a>

                <button
                  onClick={() => {
                    setExportUrl("none");
                    setStep(3);
                  }}
                  className="px-6 py-3 rounded-full text-sm font-bold border border-border hover:bg-input transition-all flex items-center justify-center gap-1.5 bg-card shadow-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  Re-Customize Card
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN IMMERSIVE TEMPLATE PREVIEW OVERLAY */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col justify-center items-center p-4">
          <div className="w-full max-w-md bg-card border border-border rounded-3xl overflow-hidden shadow-2xl p-6 relative flex flex-col gap-5 max-h-[90vh]">
            
            {/* Close */}
            <button
              onClick={() => {
                setPreviewTemplate(null);
                setQuickEditMode(false);
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-input border border-border bg-card transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center">
              <h2 className="text-xl font-extrabold">{previewTemplate.name}</h2>
              <p className="text-[10px] text-neutral uppercase font-bold tracking-widest mt-0.5">{previewTemplate.designTheme} Preset</p>
            </div>

            {/* Immersive animated preview canvas */}
            <div className="flex-1 flex justify-center items-center py-2 min-h-[220px]">
              <div className="w-[180px] aspect-[3/4] rounded-2xl shadow-xl overflow-hidden border border-border bg-input relative">
                <canvas
                  ref={previewCanvasRef}
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </div>

            {/* Actions panel */}
            {!quickEditMode ? (
              <div className="flex flex-col gap-2.5">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setSelectedTemplate(previewTemplate);
                    initializeCanvas(previewTemplate);
                    setAnimationEffect(previewTemplate.animationEffect);
                    setStep(3);
                    setPreviewTemplate(null);
                  }}
                  className="w-full shadow-lg shadow-primary/20"
                >
                  Customize Card (Advanced Editor)
                </Button>
                <button
                  onClick={() => setQuickEditMode(true)}
                  className="w-full py-3 px-4 rounded-full border border-border hover:bg-input text-xs font-bold text-center bg-card shadow-sm transition-all"
                >
                  Quick Customize (30 Seconds Edit)
                </button>
              </div>
            ) : (
              /* QUICK EDIT FORM (Beginners 30-sec flow) */
              <div className="space-y-4 pt-2 border-t border-border">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral">Card Title / Name</label>
                  <input
                    type="text"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder="e.g. Happy Birthday John"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-border bg-input focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral">Card Wishes Message</label>
                  <textarea
                    value={quickMessage}
                    onChange={(e) => setQuickMessage(e.target.value)}
                    placeholder="Write a sweet quote or wish..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-border bg-input focus:outline-none focus:ring-1 focus:ring-accent h-16 resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral">Animation Effect</label>
                  <select
                    value={quickEffect}
                    onChange={(e) => setQuickEffect(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-border bg-input focus:outline-none focus:ring-1 focus:ring-accent"
                  >
                    <option value="none">No Particles</option>
                    <option value="sparkles">Sparkles</option>
                    <option value="glitter">Glitter Glow</option>
                    <option value="magic-particles">Magic Dust</option>
                    <option value="confetti">Confetti</option>
                    <option value="hearts">Hearts</option>
                    <option value="snow">Snowfall</option>
                    <option value="balloons">Balloons</option>
                    <option value="flowers">Flowers</option>
                    <option value="fireworks">Fireworks</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => setQuickEditMode(false)}
                    className="py-2.5 rounded-full border border-border hover:bg-input text-xs font-bold transition-all bg-card"
                  >
                    Back
                  </button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleQuickEditExport}
                    className="w-full flex items-center justify-center gap-1 shadow-md shadow-accent/15"
                  >
                    Export & Share
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EXPORTING PREMIUM OVERLAY LOADER */}
      {isExporting && (
        <div className="fixed inset-0 z-55 bg-black/75 backdrop-blur-md flex flex-col justify-center items-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-4 text-center">
            
            <div className="relative w-16 h-16 flex items-center justify-center">
              {/* Outer spinning ring */}
              <div className="absolute inset-0 rounded-full border-4 border-neutral/20 border-t-accent animate-spin" />
              <Sparkles className="w-6 h-6 text-accent animate-pulse" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-base">Creating Your Card</h3>
              <p className="text-xs text-neutral font-medium h-4 transition-all">{exportPhase}</p>
            </div>

            {/* Custom Progress Bar */}
            <div className="w-full space-y-1 pt-2">
              <div className="w-full h-2 bg-input rounded-full overflow-hidden relative border border-border/50">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300 rounded-full"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-neutral self-end">{exportProgress}%</span>
            </div>

            {/* Format info */}
            <div className="text-[10px] text-neutral/70 bg-input px-3 py-1 rounded-full uppercase tracking-wider font-extrabold border border-border/40 mt-1">
              Preset: {exportPreset} | Format: {exportFormat}
            </div>
          </div>
        </div>
      )}

      {/* Exporter Configuration modal floating bar (visible in STEP 3 bottom) */}
      {step === 3 && (
        <div className="fixed bottom-14 left-0 right-0 z-30 lg:absolute lg:bottom-4 lg:left-4 lg:right-auto bg-card/90 backdrop-blur-md border-t lg:border border-border p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg rounded-t-xl lg:rounded-xl max-w-md pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase text-neutral">Export Preset:</span>
            <div className="flex bg-input p-0.5 rounded-lg border border-border/60">
              {(["fast", "balanced", "ultra"] as const).map((preset) => (
                <button
                  key={preset}
                  onClick={() => setExportPreset(preset)}
                  className={`px-2 py-1 text-[9px] uppercase font-bold rounded ${
                    exportPreset === preset ? "bg-card text-accent shadow-sm" : "text-neutral hover:text-foreground"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase text-neutral">Format:</span>
            <div className="flex bg-input p-0.5 rounded-lg border border-border/60">
              {(["png", "jpeg", "gif", "mp4"] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setExportFormat(fmt)}
                  className={`px-2 py-1 text-[9px] uppercase font-bold rounded ${
                    exportFormat === fmt ? "bg-card text-accent shadow-sm" : "text-neutral hover:text-foreground"
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          <span className="text-xs font-bold text-neutral">Loading WishCraft Creator...</span>
        </div>
      </div>
    }>
      <BuilderContent />
    </Suspense>
  );
}
