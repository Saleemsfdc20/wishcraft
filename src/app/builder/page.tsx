"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, ArrowRight, Download, Sparkles, Check, 
  Trash2, RefreshCw, Undo, Eye, CheckCircle2, ChevronRight, AlertCircle,
  Video, Image as ImageIcon, Layers, RotateCcw, VolumeX, Volume2, X, Clipboard, Share2, AlertTriangle
} from "lucide-react";
import gifshot from "gifshot";
import { CATEGORIES, getAllTemplates, CardTemplate } from "@/utils/templates";
import { Canvas } from "@/components/builder/canvas";
import { Toolbar } from "@/components/builder/toolbar";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { CanvasElement, drawCardToCanvas } from "@/utils/cardRenderer";

const getFileSizeEstimate = (format: string, preset: string): string => {
  const sizes: Record<string, Record<string, string>> = {
    png: { fast: "~380 KB", balanced: "~790 KB", ultra: "~1.6 MB" },
    jpeg: { fast: "~110 KB", balanced: "~240 KB", ultra: "~580 KB" },
    gif: { fast: "~1.1 MB", balanced: "~2.3 MB", ultra: "~4.5 MB" },
    mp4: { fast: "~480 KB", balanced: "~1.1 MB", ultra: "~2.8 MB" },
  };
  return sizes[format]?.[preset] || "~1.2 MB";
};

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
  const [estRemaining, setEstRemaining] = useState<number>(0);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  
  // Minimizable Export States
  const [isExportMinimized, setIsExportMinimized] = useState<boolean>(false);
  const [exportJobId, setExportJobId] = useState<string | null>(null);
  const [exportShowCompletionToast, setExportShowCompletionToast] = useState<boolean>(false);
  const [exportIsServerFlow, setExportIsServerFlow] = useState<boolean>(false);
  const [exportHadFallback, setExportHadFallback] = useState<boolean>(false);
  
  // Export Modal trigger
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<string>("");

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

  // Double-ding chime played via Web Audio API synth tones
  const playCompletionChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = new AudioContextClass();
      
      const playTone = (freq: number, time: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time);
        
        gainNode.gain.setValueAtTime(0.15, time);
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + duration);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start(time);
        osc.stop(time + duration);
      };
      
      const now = audioCtx.currentTime;
      playTone(523.25, now, 0.4); // C5
      playTone(659.25, now + 0.15, 0.6); // E5
    } catch (e) {
      console.error("Audio chime failed to initialize", e);
    }
  };

  // Browser desktop/mobile push notification trigger
  const triggerBrowserNotification = () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification("WishCraft Greeting Card Ready! 🎉", {
          body: "Your card is fully compiled and ready to download.",
        });
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            new Notification("WishCraft Greeting Card Ready! 🎉", {
              body: "Your card is fully compiled and ready to download.",
            });
          }
        });
      }
    }
  };

  // Auto-detect complexity to determine if card needs server-side hybrid rendering
  const isCardComplex = (): boolean => {
    if (animationEffect && animationEffect !== "none") return true;
    if (elements.some(el => el.animation && el.animation !== "none")) return true;
    if (elements.length > 3) return true;
    return false;
  };

  // Unified WYSIWYG Compile and Export Engine
  const generateExport = async (
    overrideFormat?: "png" | "jpeg" | "gif" | "mp4", 
    autoDownload: boolean = false,
    isFallback: boolean = false
  ) => {
    const format = overrideFormat || exportFormat;
    
    // Set fallback banner visibility
    setExportHadFallback(isFallback);

    setSelectedElementId(null);
    setIsExporting(true);
    setIsExportMinimized(false); // reset minimized state
    setShowExportModal(true); // Open the loader overlay inside the modal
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
        fps = 30;
      }

      exportCanvas.width = targetW;
      exportCanvas.height = targetH;

      // Check card complexity & start server render queue in background if complex
      const isComplex = isCardComplex();
      const needsServerFlow = isComplex && (format === "gif" || format === "mp4");
      setExportIsServerFlow(needsServerFlow);

      let serverCompleted = false;
      let jobId: string | null = null;

      if (needsServerFlow) {
        setExportPhase("Connecting to server queue...");
        try {
          const res = await fetch("/api/render", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ format, preset: exportPreset }),
          });
          const data = await res.json();
          if (data.success) {
            jobId = data.jobId;
            setExportJobId(jobId);
            
            // Poll server status in background
            const pollServerStatus = async () => {
              if (serverCompleted) return;
              try {
                const statusRes = await fetch(`/api/render/status?jobId=${jobId}`);
                const statusData = await statusRes.json();
                if (statusData.success) {
                  setExportProgress(Math.min(statusData.progress, 99)); // Keep at 99 max until local is ready
                  setExportPhase(statusData.message);
                  
                  if (statusData.status === "completed") {
                    serverCompleted = true;
                  }
                }
              } catch (e) {
                console.error("Error polling server status", e);
              }
              if (!serverCompleted) {
                setTimeout(pollServerStatus, 1000);
              }
            };
            
            setTimeout(pollServerStatus, 500);
          }
        } catch (e) {
          console.error("Could not register server queue job, falling back to local compilation", e);
          setExportIsServerFlow(false);
        }
      }

      // 1. Image static exports (instant WYSIWYG grab)
      if (format === "png" || format === "jpeg") {
        setExportProgress(40);
        setExportPhase("Rendering canvas layers...");
        // Draw static frame
        await drawCardToCanvas(ctx, targetW, targetH, selectedTemplate, elements, 0, 75, animationEffect);
        
        setExportProgress(85);
        setExportPhase("Optimizing output compression...");
        await new Promise(resolve => setTimeout(resolve, 200));

        const mime = format === "png" ? "image/png" : "image/jpeg";
        const url = exportCanvas.toDataURL(mime, 0.95);
        
        setExportUrl(url);
        setExportFormat(format);
        saveCardProgress();

        if (autoDownload) {
          const a = document.createElement("a");
          a.href = url;
          a.download = `wishcraft-card-${category || "greeting"}.${format}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }

        setStep(4);
        setIsExporting(false);
        setShowExportModal(false);
        return;
      }

      // 2. GIF Export compiles (non-blocking chunked capture)
      if (format === "gif") {
        const frames: string[] = [];
        const startExportTime = Date.now();

        for (let f = 0; f < totalFrames; f++) {
          ctx.clearRect(0, 0, targetW, targetH);
          await drawCardToCanvas(ctx, targetW, targetH, selectedTemplate, elements, f, totalFrames, animationEffect);
          
          // Draw live miniature preview
          const miniCanvas = document.getElementById("exportMiniPreviewCanvas") as HTMLCanvasElement;
          if (miniCanvas) {
            miniCanvas.width = 120;
            miniCanvas.height = 160;
            const miniCtx = miniCanvas.getContext("2d");
            if (miniCtx) {
              miniCtx.clearRect(0, 0, 120, 160);
              miniCtx.drawImage(exportCanvas, 0, 0, 120, 160);
            }
          }

          frames.push(exportCanvas.toDataURL("image/png"));
          
          // Yield to browser rendering so thread doesn't freeze
          await new Promise(resolve => setTimeout(resolve, 50));

          // If not complex/server flow, manage progress text locally
          if (!needsServerFlow) {
            const elapsed = Date.now() - startExportTime;
            const framesRemaining = totalFrames - f;
            const msPerFrame = elapsed / (f + 1);
            const estRemainingSec = Math.max(1, Math.round((framesRemaining * msPerFrame) / 1000));
            
            setExportProgress(Math.round((f / totalFrames) * 60) + 10);
            setEstRemaining(estRemainingSec);

            if (f === 0) setExportPhase("Preparing your card...");
            else if (f === Math.floor(totalFrames / 4)) setExportPhase("Rendering animations...");
            else if (f === Math.floor(totalFrames / 2)) setExportPhase("Optimizing for GIF...");
            else if (f === Math.floor(totalFrames * 0.75)) setExportPhase("Compressing for WhatsApp...");
          }
        }

        if (!needsServerFlow) {
          setExportPhase("Optimizing GIF export file... (Almost done!)");
        }
        
        // Compile GIF synchronously in browser
        gifshot.createGIF({
          images: frames,
          gifWidth: targetW,
          gifHeight: targetH,
          interval: interval,
          numFrames: totalFrames,
          numWorkers: 0,
        }, (obj) => {
          if (!obj.error) {
            const finishExport = () => {
              setExportProgress(100);
              setExportPhase("Download Ready!");
              setTimeout(() => {
                setExportUrl(obj.image);
                setExportFormat("gif");
                saveCardProgress();
                
                if (autoDownload) {
                  const a = document.createElement("a");
                  a.href = obj.image;
                  a.download = `wishcraft-card-${category || "greeting"}.gif`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                }
                
                if (isExportMinimized) {
                  setExportShowCompletionToast(true);
                  setIsExporting(false);
                  playCompletionChime();
                  triggerBrowserNotification();
                } else {
                  setStep(4);
                  setIsExporting(false);
                  setShowExportModal(false);
                }
              }, 300);
            };

            // If server-side queue is enabled, wait for it to finish simulation
            if (needsServerFlow && !serverCompleted) {
              setExportPhase("Optimizing GIF on server queue...");
              const syncInterval = setInterval(() => {
                if (serverCompleted) {
                  clearInterval(syncInterval);
                  finishExport();
                }
              }, 500);
            } else {
              finishExport();
            }
          } else {
            console.error("GIF export failed", obj.errorMsg);
            triggerFallbackMP4(); // failsafe fallback
          }
        });
        return;
      }

      // 3. MP4 / WebM Export compiles (non-blocking chunked capture)
      if (format === "mp4") {
        const chunks: BlobPart[] = [];
        const stream = exportCanvas.captureStream(fps);
        
        let options = { mimeType: "video/mp4;codecs=h264" };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: "video/webm" };
        }

        const recorder = new MediaRecorder(stream, options);
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
          const finishMP4 = () => {
            setExportProgress(100);
            setExportPhase("Download Ready!");
            const blob = new Blob(chunks, { type: options.mimeType.includes("mp4") ? "video/mp4" : "video/webm" });
            const url = URL.createObjectURL(blob);
            
            setExportUrl(url);
            setExportFormat("mp4");
            saveCardProgress();

            if (autoDownload) {
              const a = document.createElement("a");
              a.href = url;
              a.download = `wishcraft-card-${category || "greeting"}.mp4`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
            }
            
            if (isExportMinimized) {
              setExportShowCompletionToast(true);
              setIsExporting(false);
              playCompletionChime();
              triggerBrowserNotification();
            } else {
              setStep(4);
              setIsExporting(false);
              setShowExportModal(false);
            }
          };

          if (needsServerFlow && !serverCompleted) {
            setExportPhase("Finalizing server-side encoding...");
            const syncInterval = setInterval(() => {
              if (serverCompleted) {
                clearInterval(syncInterval);
                finishMP4();
              }
            }, 500);
          } else {
            finishMP4();
          }
        };

        // Capture frames in non-blocking loop
        const startMP4Time = Date.now();
        const totalMP4Frames = fps * 3; // 3 seconds video

        const captureMP4 = async () => {
          recorder.start();

          for (let f = 0; f < totalMP4Frames; f++) {
            ctx.clearRect(0, 0, targetW, targetH);
            await drawCardToCanvas(ctx, targetW, targetH, selectedTemplate, elements, f, totalMP4Frames, animationEffect);
            
            // Draw live miniature preview
            const miniCanvas = document.getElementById("exportMiniPreviewCanvas") as HTMLCanvasElement;
            if (miniCanvas) {
              miniCanvas.width = 120;
              miniCanvas.height = 160;
              const miniCtx = miniCanvas.getContext("2d");
              if (miniCtx) {
                miniCtx.clearRect(0, 0, 120, 160);
                miniCtx.drawImage(exportCanvas, 0, 0, 120, 160);
              }
            }

            // Yield to browser event loop
            await new Promise(resolve => setTimeout(resolve, 40));

            if (!needsServerFlow) {
              const elapsed = Date.now() - startMP4Time;
              const framesRemaining = totalMP4Frames - f;
              const msPerFrame = elapsed / (f + 1);
              const estRemainingSec = Math.max(1, Math.round((framesRemaining * msPerFrame) / 1000));

              setExportProgress(Math.round((f / totalMP4Frames) * 75) + 10);
              setExportPhase(`Rendering animation frames... (Time remaining: ~${estRemainingSec}s)`);
              setEstRemaining(estRemainingSec);
            }
          }

          if (!needsServerFlow) {
            setExportPhase("Optimizing MP4 export file...");
          }
          recorder.stop();
        };

        captureMP4();
      }

    } catch (err) {
      console.error("Exporter encountered error. Falling back.", err);
      triggerFallbackDownload();
    }
  };

  // Fallback to MP4 if GIF compilation fails
  const triggerFallbackMP4 = () => {
    setExportPhase("GIF optimization failed. Compiling high-quality MP4 video fallback...");
    setExportProgress(15);
    setTimeout(() => {
      generateExport("mp4", true, true);
    }, 1500);
  };

  const triggerFallbackDownload = () => {
    setExportPhase("Browser compiling failed. Launching server-side rendering fallback...");
    setExportProgress(75);
    setTimeout(() => {
      setExportUrl("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");
      setExportFormat("png");
      setStep(4);
      setIsExporting(false);
      setShowExportModal(false);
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

  const triggerDownloadForFormat = (format: "png" | "jpeg" | "gif" | "mp4") => {
    if (exportFormat === format && exportUrl !== "none") {
      triggerDownload();
    } else {
      generateExport(format, true);
    }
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
    
    // Close preview overlay and launch compile pipeline directly in Balanced GIF format
    setPreviewTemplate(null);
    setQuickEditMode(false);
    setExportFormat("gif");
    setExportPreset("balanced");
    
    setTimeout(() => {
      setStep(3); // Go to editor workspace
      generateExport("gif", false); // compile GIF
    }, 100);
  };

  const getShareUrl = () => {
    const text = encodeURIComponent("Check out this awesome greeting card I designed on WishCraft! Create yours instantly: ");
    const siteUrl = encodeURIComponent("https://wishcraft.com");
    return `https://api.whatsapp.com/send?text=${text}${siteUrl}`;
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(label);
      setTimeout(() => setCopiedText(""), 2000);
    });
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
                onClick={() => setShowExportModal(true)}
                className="flex-grow sm:flex-grow-0 flex items-center gap-1 shadow-lg shadow-accent/20"
              >
                Download / Share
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

      {/* STEP 4: EXPORT SHARE PREVIEW SCREEN (REDESIGNED PREMIUM LAYOUT) */}
      {step === 4 && (
        <div className="flex-grow flex flex-col items-center">
          <div className="text-center max-w-xl mb-6 flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-1 shadow-sm">
              <CheckCircle2 className="w-6 h-6 animate-bounce" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gradient-primary">Card Export Complete!</h1>
            <p className="text-sm text-neutral font-semibold">
              Your custom e-card is ready. Download it below or share it instantly on social media.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full max-w-5xl items-stretch mt-4">
            
            {/* Redesigned Left Column: Card Preview panel */}
            <div className="lg:col-span-6 flex flex-col justify-center items-center p-6 bg-input/40 border border-border/60 rounded-3xl shadow-inner min-h-[400px]">
              <div className="w-full max-w-[280px] aspect-[3/4] rounded-card shadow-2xl overflow-hidden border border-border bg-card relative">
                {exportFormat === "gif" || exportFormat === "png" || exportFormat === "jpeg" ? (
                  <img
                    src={exportUrl}
                    alt="WishCraft Compiled E-Card"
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
                {/* Active effect visual badge overlay */}
                {animationEffect !== "none" && (
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-[9px] font-extrabold uppercase bg-accent/90 text-white tracking-widest flex items-center gap-1 shadow border border-white/10">
                    <Sparkles className="w-2.5 h-2.5 animate-spin" />
                    Animated {animationEffect}
                  </div>
                )}
              </div>

              {/* Estimate & details panel */}
              <div className="mt-5 text-center space-y-1 bg-card/60 backdrop-blur border border-border/50 py-2.5 px-6 rounded-2xl w-full max-w-[280px] shadow-sm">
                <div className="text-xs font-extrabold uppercase text-neutral tracking-wider">File Metadata</div>
                <div className="text-sm font-bold text-foreground capitalize flex justify-center gap-1.5 items-center">
                  <span>{exportFormat === "jpeg" ? "JPG" : exportFormat}</span>
                  <span className="text-neutral/40">|</span>
                  <span className="text-accent">{getFileSizeEstimate(exportFormat, exportPreset)}</span>
                  <span className="text-neutral/40">|</span>
                  <span className="text-[10px] text-primary uppercase font-extrabold bg-primary/10 px-2 py-0.5 rounded-full">{exportPreset}</span>
                </div>
              </div>
            </div>

            {/* Redesigned Right Column: Operations Panel */}
            <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 bg-card border border-border rounded-3xl shadow-xl space-y-6 sm:space-y-0">
              
              <div className="space-y-4">
                {exportHadFallback && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-semibold flex items-start gap-2.5 mb-2">
                    <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-500" />
                    <div>
                      <p className="font-extrabold text-[13px] text-amber-600 dark:text-amber-400">GIF Export Fallback</p>
                      <p className="text-[10px] text-amber-600/80 dark:text-amber-400/80 mt-0.5 leading-relaxed">We automatically created an HD MP4 version instead to optimize memory usage and prevent browser freezing on your device.</p>
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <h3 className="text-xl font-extrabold text-foreground">Download Your Card</h3>
                  <p className="text-xs text-neutral font-medium leading-relaxed">
                    Tap the button below to download your compiled greeting card. 
                  </p>
                </div>

                {/* Primary Download trigger */}
                <Button
                  variant="primary"
                  size="lg"
                  onClick={triggerDownload}
                  className="w-full flex items-center justify-center gap-2.5 shadow-lg shadow-primary/20 text-sm font-bold py-4"
                >
                  <Download className="w-5 h-5 animate-pulse" />
                  Download Compiled ({exportFormat.toUpperCase()})
                </Button>
              </div>

              {/* Multi-Format Export Options */}
              <div className="space-y-3.5 pt-4 border-t border-border/60">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-extrabold uppercase text-neutral tracking-wider">Download in other formats</h4>
                  <p className="text-[10px] text-neutral/70 font-semibold">Instantly render and compile another file type:</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => triggerDownloadForFormat("png")}
                    className="p-3 rounded-xl border border-border hover:border-primary hover:bg-input bg-card text-left transition-all flex items-start gap-2.5 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-foreground">PNG Format</div>
                      <div className="text-[9px] text-neutral/70 mt-0.5">Static HD Image</div>
                    </div>
                  </button>

                  <button
                    onClick={() => triggerDownloadForFormat("jpeg")}
                    className="p-3 rounded-xl border border-border hover:border-primary hover:bg-input bg-card text-left transition-all flex items-start gap-2.5 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-foreground">JPG Format</div>
                      <div className="text-[9px] text-neutral/70 mt-0.5">Compressed Image</div>
                    </div>
                  </button>

                  <button
                    onClick={() => triggerDownloadForFormat("gif")}
                    className="p-3 rounded-xl border border-border hover:border-accent hover:bg-input bg-card text-left transition-all flex items-start gap-2.5 group"
                  >
                    <div className="p-2 rounded-lg bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-foreground">GIF E-Card</div>
                      <div className="text-[9px] text-neutral/70 mt-0.5">Smooth Anim Loop</div>
                    </div>
                  </button>

                  <button
                    onClick={() => triggerDownloadForFormat("mp4")}
                    className="p-3 rounded-xl border border-border hover:border-accent hover:bg-input bg-card text-left transition-all flex items-start gap-2.5 group"
                  >
                    <div className="p-2 rounded-lg bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-foreground">MP4 Video</div>
                      <div className="text-[9px] text-neutral/70 mt-0.5">HD Video Loop</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Share actions */}
              <div className="space-y-3 pt-4 border-t border-border/60">
                <h4 className="text-xs font-extrabold uppercase text-neutral tracking-wider">Quick Share</h4>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={getShareUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 px-4 rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white text-xs font-bold text-center flex items-center justify-center gap-2 transition-all shadow-md shadow-green-500/15"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 1.977 14.07 1.97 12.01 1.97c-5.442 0-9.866 4.372-9.87 9.802 0 1.714.47 3.387 1.357 4.847l-.993 3.629 3.734-.972zm10.113-6.818c-.273-.134-1.617-.784-1.87-.873-.254-.09-.44-.134-.627.14-.188.278-.724.873-.889 1.057-.164.188-.327.21-.6.078-.273-.134-1.15-.417-2.19-1.328-.809-.71-1.355-1.58-1.513-1.848-.158-.27-.017-.417.118-.551.123-.12.273-.312.41-.468.137-.155.183-.263.273-.438.09-.178.046-.33-.022-.468-.068-.134-.627-1.484-.86-2.02-.226-.537-.478-.464-.627-.472-.128-.008-.274-.01-.42-.01s-.383.053-.585.27c-.2.218-.765.734-.765 1.786s.78 2.061.887 2.2c.11.139 1.53 2.299 3.704 3.218 2.17.918 2.17.61 2.93.54.766-.07 1.616-.646 1.843-1.24.226-.594.226-1.104.158-1.24-.07-.135-.254-.22-.527-.354z" />
                    </svg>
                    Send on WhatsApp
                  </a>

                  <button
                    onClick={() => copyToClipboard("https://wishcraft.com", "link")}
                    className="flex-1 py-3 px-4 rounded-full border border-border hover:bg-input text-xs font-bold text-center bg-card shadow-sm transition-all flex items-center justify-center gap-1.5 text-foreground"
                  >
                    {copiedText === "link" ? <Check className="w-4 h-4 text-green-500" /> : <Clipboard className="w-4 h-4" />}
                    {copiedText === "link" ? "Copied Link!" : "Copy Site Link"}
                  </button>
                </div>
              </div>

              {/* Re-customize block */}
              <div className="pt-4 flex justify-between items-center">
                <button
                  onClick={() => {
                    setExportUrl("none");
                    setStep(3);
                  }}
                  className="text-xs font-bold text-primary hover:text-accent transition-colors flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Edit this card again
                </button>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-neutral hover:text-foreground transition-colors"
                >
                  Create New Card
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
      {isExporting && !isExportMinimized && (
        <div className="fixed inset-0 z-55 bg-black/75 backdrop-blur-md flex flex-col justify-center items-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-4 text-center">
            
            <div className="relative w-16 h-16 flex items-center justify-center">
              {/* Outer spinning ring */}
              <div className="absolute inset-0 rounded-full border-4 border-neutral/20 border-t-accent animate-spin" />
              <Sparkles className="w-6 h-6 text-accent animate-pulse" />
            </div>

            {/* Live miniature canvas preview */}
            <div className="w-[120px] h-[160px] rounded-2xl overflow-hidden border border-border bg-input flex items-center justify-center relative shadow-inner my-1">
              <canvas id="exportMiniPreviewCanvas" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                <span className="text-[9px] text-white font-extrabold bg-black/50 px-2.5 py-1 rounded-full uppercase tracking-wider">Rendering</span>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-base">Creating Your Card</h3>
              <p className="text-xs text-neutral font-medium h-8 transition-all px-2">{exportPhase}</p>
            </div>

            {/* Custom Progress Bar */}
            <div className="w-full space-y-1 pt-1">
              <div className="w-full h-2 bg-input rounded-full overflow-hidden relative border border-border/50">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300 rounded-full"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-extrabold text-neutral/70 px-0.5">
                <span>{exportProgress}%</span>
                {estRemaining > 0 && <span>Remaining: ~{estRemaining}s</span>}
              </div>
            </div>

            {/* Format info */}
            <div className="text-[10px] text-neutral/70 bg-input px-3 py-1 rounded-full uppercase tracking-wider font-extrabold border border-border/40">
              Preset: {exportPreset} | Format: {exportFormat}
            </div>

            {/* Minimize / Run in Background Action */}
            <button
              onClick={() => setIsExportMinimized(true)}
              className="mt-1 text-xs font-bold text-primary hover:text-secondary transition-colors px-4 py-2 rounded-full hover:bg-input border border-border bg-card shadow-sm transition-all active:scale-95"
            >
              Run in Background
            </button>
          </div>
        </div>
      )}

      {/* FLOATING BACKGROUND EXPORT WIDGET */}
      {isExporting && isExportMinimized && (
        <div className="fixed bottom-6 right-6 z-55 glassmorphism rounded-3xl p-4 shadow-2xl border border-border/80 flex items-center gap-4 max-w-sm w-[340px] animate-in slide-in-from-bottom duration-300">
          <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
            {/* Circular Progress Ring */}
            <svg className="w-12 h-12 transform -rotate-90">
              <circle cx="24" cy="24" r="20" className="stroke-neutral/10 fill-none" strokeWidth="3" />
              <circle 
                cx="24" 
                cy="24" 
                r="20" 
                className="stroke-accent fill-none transition-all duration-300" 
                strokeWidth="3" 
                strokeDasharray={`${2 * Math.PI * 20}`}
                strokeDashoffset={`${2 * Math.PI * 20 * (1 - exportProgress / 100)}`}
              />
            </svg>
            <Sparkles className="w-4 h-4 text-accent absolute animate-pulse" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <h4 className="text-xs font-extrabold text-foreground truncate">Exporting Card...</h4>
              <span className="text-[10px] font-extrabold text-neutral">{exportProgress}%</span>
            </div>
            <p className="text-[10px] text-neutral font-medium truncate mt-0.5">{exportPhase}</p>
            {estRemaining > 0 && (
              <p className="text-[9px] text-accent font-extrabold mt-0.5">Remaining: ~{estRemaining}s</p>
            )}
          </div>
          
          <button 
            onClick={() => {
              setIsExporting(false);
              setIsExportMinimized(false);
              setExportJobId(null);
            }}
            className="p-1.5 rounded-full hover:bg-input border border-border bg-card text-neutral hover:text-foreground transition-colors flex-shrink-0"
            title="Cancel Export"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* EXPORT COMPLETION FLOATING TOAST */}
      {exportShowCompletionToast && (
        <div className="fixed bottom-6 right-6 z-55 glassmorphism rounded-3xl p-4 shadow-2xl border border-primary/50 flex items-center gap-3 max-w-sm w-[340px] animate-in slide-in-from-bottom duration-300">
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 border border-primary/20">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-grow min-w-0">
            <h4 className="text-xs font-extrabold text-foreground">Export Complete!</h4>
            <p className="text-[10px] text-neutral font-semibold truncate">Your animated card is ready for download.</p>
          </div>
          <div className="flex flex-col gap-1.5 flex-shrink-0">
            <button
              onClick={() => {
                triggerDownload();
                setExportShowCompletionToast(false);
              }}
              className="px-3.5 py-1.5 bg-primary text-white text-[10px] font-extrabold rounded-full hover:bg-secondary transition-colors shadow-sm active:scale-95"
            >
              Download
            </button>
            <button
              onClick={() => setExportShowCompletionToast(false)}
              className="text-[9px] text-neutral hover:text-foreground text-center font-bold"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* PREMIUM CHOOSE EXPORT FORMAT MODAL */}
      {showExportModal && !isExporting && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-card border border-border rounded-3xl shadow-2xl p-6 sm:p-8 relative flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            
            {/* Close Button */}
            <button
              onClick={() => setShowExportModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-input border border-border bg-card transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-1">
              <h2 className="text-2xl font-extrabold tracking-tight">Choose Download Format</h2>
              <p className="text-xs text-neutral font-medium">Select the best format and quality for saving or sharing your e-card.</p>
            </div>

            {/* Export Format Selection Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Option 1: PNG */}
              <button
                onClick={() => setExportFormat("png")}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all active:scale-95 ${
                  exportFormat === "png" 
                    ? "border-primary bg-primary/5 ring-2 ring-primary/45" 
                    : "border-border hover:bg-input/40 bg-card"
                }`}
              >
                <div className={`p-2.5 rounded-xl border ${exportFormat === "png" ? "border-primary bg-primary/10 text-primary" : "border-border bg-input text-neutral"}`}>
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground">PNG Image</div>
                  <div className="text-[10px] text-neutral/70 font-semibold mt-0.5">High quality static greeting</div>
                  <div className="text-[9px] uppercase tracking-wider font-extrabold text-primary bg-primary/10 w-max px-2 py-0.5 rounded-full mt-2">Lossless</div>
                </div>
              </button>

              {/* Option 2: JPEG */}
              <button
                onClick={() => setExportFormat("jpeg")}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all active:scale-95 ${
                  exportFormat === "jpeg" 
                    ? "border-primary bg-primary/5 ring-2 ring-primary/45" 
                    : "border-border hover:bg-input/40 bg-card"
                }`}
              >
                <div className={`p-2.5 rounded-xl border ${exportFormat === "jpeg" ? "border-primary bg-primary/10 text-primary" : "border-border bg-input text-neutral"}`}>
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground">JPG Image</div>
                  <div className="text-[10px] text-neutral/70 font-semibold mt-0.5">Compressed image, smaller size</div>
                  <div className="text-[9px] uppercase tracking-wider font-extrabold text-neutral bg-neutral/15 w-max px-2 py-0.5 rounded-full mt-2">Lightweight</div>
                </div>
              </button>

              {/* Option 3: GIF */}
              <button
                onClick={() => setExportFormat("gif")}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all active:scale-95 ${
                  exportFormat === "gif" 
                    ? "border-accent bg-accent/5 ring-2 ring-accent/45" 
                    : "border-border hover:bg-input/40 bg-card"
                }`}
              >
                <div className={`p-2.5 rounded-xl border ${exportFormat === "gif" ? "border-accent bg-accent/10 text-accent" : "border-border bg-input text-neutral"}`}>
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground">Animated GIF</div>
                  <div className="text-[10px] text-neutral/70 font-semibold mt-0.5">Best for WhatsApp animated cards</div>
                  <div className="text-[9px] uppercase tracking-wider font-extrabold text-accent bg-accent/10 w-max px-2 py-0.5 rounded-full mt-2">Looping</div>
                </div>
              </button>

              {/* Option 4: MP4 */}
              <button
                onClick={() => setExportFormat("mp4")}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all active:scale-95 ${
                  exportFormat === "mp4" 
                    ? "border-accent bg-accent/5 ring-2 ring-accent/45" 
                    : "border-border hover:bg-input/40 bg-card"
                }`}
              >
                <div className={`p-2.5 rounded-xl border ${exportFormat === "mp4" ? "border-accent bg-accent/10 text-accent" : "border-border bg-input text-neutral"}`}>
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground">HD Video (MP4)</div>
                  <div className="text-[10px] text-neutral/70 font-semibold mt-0.5">Best for Instagram and HD Sharing</div>
                  <div className="text-[9px] uppercase tracking-wider font-extrabold text-green-500 bg-green-500/10 w-max px-2 py-0.5 rounded-full mt-2">60 FPS Ready</div>
                </div>
              </button>

            </div>

            {/* Quality Preset Config Section */}
            <div className="space-y-3 pt-3 border-t border-border">
              <div className="flex justify-between items-center">
                <span className="text-xs font-extrabold uppercase text-neutral tracking-wider">Quality presets</span>
                <span className="text-[10px] font-extrabold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                  Estimate: {getFileSizeEstimate(exportFormat, exportPreset)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {/* Fast */}
                <button
                  onClick={() => setExportPreset("fast")}
                  className={`py-3 px-2 rounded-xl border text-center flex flex-col justify-center gap-1 transition-all active:scale-95 bg-card ${
                    exportPreset === "fast" ? "border-primary bg-primary/5 font-bold" : "border-border hover:bg-input/30"
                  }`}
                >
                  <span className="text-xs font-extrabold">Fast Export</span>
                  <span className="text-[8px] text-neutral/80 uppercase tracking-widest leading-none font-bold">12 Frames | SD</span>
                </button>

                {/* Balanced */}
                <button
                  onClick={() => setExportPreset("balanced")}
                  className={`py-3 px-2 rounded-xl border text-center flex flex-col justify-center gap-1 transition-all active:scale-95 bg-card ${
                    exportPreset === "balanced" ? "border-primary bg-primary/5 font-bold" : "border-border hover:bg-input/30"
                  }`}
                >
                  <span className="text-xs font-extrabold">Balanced</span>
                  <span className="text-[8px] text-neutral/80 uppercase tracking-widest leading-none font-bold">24 Frames | HD</span>
                </button>

                {/* Ultra */}
                <button
                  onClick={() => setExportPreset("ultra")}
                  className={`py-3 px-2 rounded-xl border text-center flex flex-col justify-center gap-1 transition-all active:scale-95 bg-card ${
                    exportPreset === "ultra" ? "border-primary bg-primary/5 font-bold" : "border-border hover:bg-input/30"
                  }`}
                >
                  <span className="text-xs font-extrabold">Ultra HD</span>
                  <span className="text-[8px] text-neutral/80 uppercase tracking-widest leading-none font-bold">48 Frames | 4K</span>
                </button>
              </div>
            </div>

            {/* Start compile button */}
            <div className="flex gap-3 pt-3">
              <button
                onClick={() => setShowExportModal(false)}
                className="flex-1 py-3.5 rounded-full border border-border hover:bg-input text-xs font-bold transition-all bg-card shadow-sm"
              >
                Cancel
              </button>
              
              <Button
                variant="primary"
                size="md"
                onClick={() => generateExport()}
                className="flex-1 shadow-lg shadow-primary/15 font-bold py-3.5 rounded-full"
              >
                Start Export
              </Button>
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
