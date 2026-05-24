"use client";

import React, { useRef, useEffect } from "react";
import { RotateCw } from "lucide-react";
import { CardTemplate } from "@/utils/templates";

export interface CanvasElement {
  id: string;
  type: "text" | "sticker" | "photo";
  content: string; // text content, emoji, or Base64 image
  x: number; // percentage from left
  y: number; // percentage from top
  width: number; // percentage of canvas width
  rotation: number; // degrees
  fontSize: number; // pt scale
  color: string; // HEX
  fontFamily: string;
  filter?: {
    brightness: number;
    contrast: number;
    grayscale: boolean;
  };
}

interface CanvasProps {
  template: CardTemplate;
  elements: CanvasElement[];
  selectedId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  animationEffect: "hearts" | "snow" | "sparkles" | "balloons" | "flowers" | "fireworks" | "confetti" | "stars" | "none";
}

export const Canvas: React.FC<CanvasProps> = ({
  template,
  elements,
  selectedId,
  onSelectElement,
  onUpdateElement,
  animationEffect,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const animationCanvasRef = useRef<HTMLCanvasElement>(null);

  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);
  const resizeStartRef = useRef<{ clientX: number; clientY: number; startWidth: number; startFontSize: number } | null>(null);
  const rotateStartRef = useRef<{ clientX: number; clientY: number; startRotation: number; centerX: number; centerY: number } | null>(null);

  // 1. Drag, Resize, and Rotate Gesture Handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, el: CanvasElement) => {
    e.stopPropagation();
    onSelectElement(el.id);

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    dragStartRef.current = {
      clientX,
      clientY,
      startX: el.x,
      startY: el.y,
    };
  };

  const handleResizeStart = (e: React.MouseEvent | React.TouchEvent, el: CanvasElement) => {
    e.stopPropagation();
    e.preventDefault();

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    resizeStartRef.current = {
      clientX,
      clientY,
      startWidth: el.width,
      startFontSize: el.fontSize,
    };
  };

  const handleRotateStart = (e: React.MouseEvent | React.TouchEvent, el: CanvasElement) => {
    e.stopPropagation();
    e.preventDefault();

    if (!canvasRef.current) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const elementNode = document.getElementById(`element-${el.id}`);
    if (!elementNode) return;
    const rect = elementNode.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    rotateStartRef.current = {
      clientX,
      clientY,
      startRotation: el.rotation,
      centerX,
      centerY,
    };
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      if (!canvasRef.current) return;
      const canvasRect = canvasRef.current.getBoundingClientRect();

      if (dragStartRef.current && selectedId) {
        const dx = ((clientX - dragStartRef.current.clientX) / canvasRect.width) * 100;
        const dy = ((clientY - dragStartRef.current.clientY) / canvasRect.height) * 100;
        const nextX = Math.max(0, Math.min(100, dragStartRef.current.startX + dx));
        const nextY = Math.max(0, Math.min(100, dragStartRef.current.startY + dy));
        onUpdateElement(selectedId, { x: nextX, y: nextY });
      }

      if (resizeStartRef.current && selectedId) {
        const el = elements.find(item => item.id === selectedId);
        if (el) {
          const dx = ((clientX - resizeStartRef.current.clientX) / canvasRect.width) * 100;
          const nextWidth = Math.max(10, Math.min(100, resizeStartRef.current.startWidth + dx));
          
          if (el.type === "text") {
            const ratio = nextWidth / resizeStartRef.current.startWidth;
            const nextFontSize = Math.max(8, Math.min(120, resizeStartRef.current.startFontSize * ratio));
            onUpdateElement(selectedId, { width: nextWidth, fontSize: nextFontSize });
          } else {
            onUpdateElement(selectedId, { width: nextWidth });
          }
        }
      }

      if (rotateStartRef.current && selectedId) {
        const dx = clientX - rotateStartRef.current.centerX;
        const dy = clientY - rotateStartRef.current.centerY;
        const angleRad = Math.atan2(dy, dx);
        let angleDeg = (angleRad * 180) / Math.PI;
        angleDeg = (angleDeg + 360) % 360;
        onUpdateElement(selectedId, { rotation: Math.round(angleDeg) });
      }
    };

    const handleEnd = () => {
      dragStartRef.current = null;
      resizeStartRef.current = null;
      rotateStartRef.current = null;
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("touchend", handleEnd);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [selectedId, elements, onUpdateElement]);

  // 2. GPU-Accelerated 2D Particle Loop for Animated Greetings
  useEffect(() => {
    const canvas = animationCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let particles: any[] = [];
    const colors = ["#FF6B9D", "#A29BFE", "#6C5CE7", "#00B894", "#FFE600", "#FF7E5F"];

    // Resize draw buffers
    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * 2; // Double resolution
      canvas.height = rect.height * 2;
    };
    handleResize();

    const w = canvas.width;
    const h = canvas.height;

    // Initialize particles based on chosen effect
    const initParticles = () => {
      particles = [];
      const numParticles = 40;

      for (let i = 0; i < numParticles; i++) {
        if (animationEffect === "snow") {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 4 + 1.5,
            d: Math.random() * w,
            speedY: Math.random() * 2 + 1,
            speedX: Math.random() * 1 - 0.5,
          });
        } else if (animationEffect === "hearts") {
          particles.push({
            x: Math.random() * w,
            y: h + Math.random() * 200,
            size: Math.random() * 12 + 6,
            speedY: -(Math.random() * 2 + 1),
            sway: Math.random() * 2,
            swaySpeed: Math.random() * 0.02 + 0.01,
            color: colors[Math.floor(Math.random() * 2)], // pinks/accent
            alpha: Math.random() * 0.5 + 0.5,
          });
        } else if (animationEffect === "confetti") {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * -100,
            w: Math.random() * 8 + 4,
            h: Math.random() * 12 + 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 4 - 2,
          });
        } else if (animationEffect === "stars" || animationEffect === "sparkles") {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            size: Math.random() * 8 + 4,
            alpha: Math.random(),
            speedAlpha: (Math.random() * 0.02 + 0.01) * (Math.random() > 0.5 ? 1 : -1),
          });
        } else if (animationEffect === "balloons") {
          particles.push({
            x: Math.random() * w,
            y: h + Math.random() * 300,
            r: Math.random() * 18 + 10,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: -(Math.random() * 1.5 + 1),
            sway: Math.random() * 2,
            swaySpeed: Math.random() * 0.01 + 0.005,
          });
        } else if (animationEffect === "flowers") {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * -100,
            size: Math.random() * 14 + 6,
            speedY: Math.random() * 1.5 + 1,
            speedX: Math.random() * 1 - 0.5,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 2 - 1,
          });
        }
      }
    };
    initParticles();

    // Fireworks helper
    const fireworksExplosions: any[] = [];
    const launchFirework = () => {
      const fx = Math.random() * w;
      const fy = h * 0.3 + Math.random() * (h * 0.3);
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        fireworksExplosions.push({
          x: fx,
          y: fy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          alpha: 1,
          decay: Math.random() * 0.02 + 0.01,
        });
      }
    };

    let fireworkTimer = 0;

    const drawHeart = (x: number, y: number, size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - size / 2, y - size / 2, x - size, y + size / 3, x, y + size);
      ctx.bezierCurveTo(x + size, y + size / 3, x + size / 2, y - size / 2, x, y);
      ctx.fill();
      ctx.restore();
    };

    const drawTwinkle = (x: number, y: number, size: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#FFD700";
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.3, y - size * 0.3);
      ctx.lineTo(x + size, y);
      ctx.lineTo(x + size * 0.3, y + size * 0.3);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.3, y + size * 0.3);
      ctx.lineTo(x - size, y);
      ctx.lineTo(x - size * 0.3, y - size * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawBalloon = (x: number, y: number, r: number, color: string) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Tie knot at bottom
      ctx.beginPath();
      ctx.moveTo(x, y + r * 1.25);
      ctx.lineTo(x - 4, y + r * 1.25 + 6);
      ctx.lineTo(x + 4, y + r * 1.25 + 6);
      ctx.closePath();
      ctx.fill();

      // String line
      ctx.beginPath();
      ctx.moveTo(x, y + r * 1.25 + 6);
      ctx.bezierCurveTo(x - 10, y + r * 1.25 + 26, x + 10, y + r * 1.25 + 46, x, y + r * 1.25 + 66);
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    };

    const drawRosePetal = (x: number, y: number, size: number, rotation: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#E11D48";
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Add a darker vein
      ctx.strokeStyle = "#9F1239";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(size, 0);
      ctx.stroke();
      ctx.restore();
    };

    const renderLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (animationEffect === "none") return;

      const cw = canvas.width;
      const ch = canvas.height;

      // 1. Snow Effect rendering
      if (animationEffect === "snow") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        particles.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, true);
          ctx.fill();

          p.y += p.speedY;
          p.x += p.speedX;

          if (p.y > ch) {
            p.y = -10;
            p.x = Math.random() * cw;
          }
        });
      }

      // 2. Hearts rendering
      if (animationEffect === "hearts") {
        particles.forEach((p) => {
          drawHeart(p.x, p.y, p.size, p.color, p.alpha);
          p.y += p.speedY;
          p.x += Math.sin(p.sway) * 0.5;
          p.sway += p.swaySpeed;

          if (p.y < -50) {
            p.y = ch + Math.random() * 100;
            p.x = Math.random() * cw;
          }
        });
      }

      // 3. Confetti rendering
      if (animationEffect === "confetti") {
        particles.forEach((p) => {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();

          p.y += p.speedY;
          p.x += p.speedX;
          p.rotation += p.rotationSpeed;

          if (p.y > ch) {
            p.y = -20;
            p.x = Math.random() * cw;
          }
        });
      }

      // 4. Stars & Sparkles rendering
      if (animationEffect === "stars" || animationEffect === "sparkles") {
        particles.forEach((p) => {
          drawTwinkle(p.x, p.y, p.size, p.alpha);
          p.alpha += p.speedAlpha;
          if (p.alpha > 1 || p.alpha < 0) {
            p.speedAlpha = -p.speedAlpha;
            p.alpha = Math.max(0, Math.min(1, p.alpha));
          }
        });
      }

      // 5. Balloons rendering
      if (animationEffect === "balloons") {
        particles.forEach((p) => {
          drawBalloon(p.x, p.y, p.r, p.color);
          p.y += p.speedY;
          p.x += Math.sin(p.sway) * 0.4;
          p.sway += p.swaySpeed;

          if (p.y < -100) {
            p.y = ch + Math.random() * 200;
            p.x = Math.random() * cw;
          }
        });
      }

      // 6. Flowers rendering
      if (animationEffect === "flowers") {
        particles.forEach((p) => {
          drawRosePetal(p.x, p.y, p.size, p.rotation, 0.9);
          p.y += p.speedY;
          p.x += p.speedX;
          p.rotation += p.rotationSpeed;

          if (p.y > ch) {
            p.y = -20;
            p.x = Math.random() * cw;
          }
        });
      }

      // 7. Fireworks rendering (Independent triggers)
      if (animationEffect === "fireworks") {
        fireworkTimer++;
        if (fireworkTimer > 35) {
          launchFirework();
          fireworkTimer = 0;
        }

        // Draw and update explosion sparks
        fireworksExplosions.forEach((p, idx) => {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, p.vx * 0.3 + 2), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08; // gravity
          p.alpha -= p.decay;

          if (p.alpha <= 0) {
            fireworksExplosions.splice(idx, 1);
          }
        });
      }

      animId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [animationEffect]);

  // Occasions Background SVGs & overlays
  const renderDecorations = () => {
    return template.decorations.map((deco, idx) => {
      switch (deco) {
        case "gold-frame":
          return (
            <div 
              key={idx} 
              className="absolute inset-4 border-[3px] border-double pointer-events-none rounded-[10px]" 
              style={{ borderColor: template.textColor, opacity: 0.6 }}
            />
          );
        case "lanterns":
          return (
            <div key={idx} className="absolute top-0 inset-x-0 h-16 flex justify-around pointer-events-none z-20">
              <svg className="w-10 h-16 opacity-80" viewBox="0 0 40 70" fill="none">
                <line x1="20" y1="0" x2="20" y2="40" stroke={template.textColor} strokeWidth="1.5" />
                <path d="M12 40 C12 30 28 30 28 40 L26 55 C26 58 14 58 14 55 Z" fill={template.textColor} />
                <polygon points="20,53 16,63 24,63" fill={template.subtextColor} />
              </svg>
              <svg className="w-8 h-12 opacity-50" viewBox="0 0 40 70" fill="none">
                <line x1="20" y1="0" x2="20" y2="30" stroke={template.textColor} strokeWidth="1.5" />
                <path d="M14 30 C14 22 26 22 26 30 L24 45 C24 48 16 48 16 45 Z" fill={template.textColor} />
              </svg>
              <svg className="w-10 h-16 opacity-80" viewBox="0 0 40 70" fill="none">
                <line x1="20" y1="0" x2="20" y2="40" stroke={template.textColor} strokeWidth="1.5" />
                <path d="M12 40 C12 30 28 30 28 40 L26 55 C26 58 14 58 14 55 Z" fill={template.textColor} />
                <polygon points="20,53 16,63 24,63" fill={template.subtextColor} />
              </svg>
            </div>
          );
        case "diyas":
          return (
            <div key={idx} className="absolute bottom-4 inset-x-0 h-12 flex justify-around pointer-events-none z-20">
              <svg className="w-14 h-12 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" viewBox="0 0 50 40" fill="none">
                <path d="M5 25 C10 38 40 38 45 25 C45 25 35 28 25 28 C15 28 5 25 5 25 Z" fill="#D97706" />
                <path d="M25 25 C25 25 28 15 25 5 C22 15 25 25 25 25 Z" fill="#F59E0B" />
                <circle cx="25" cy="12" r="3" fill="#EF4444" />
              </svg>
              <svg className="w-14 h-12 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" viewBox="0 0 50 40" fill="none">
                <path d="M5 25 C10 38 40 38 45 25 C45 25 35 28 25 28 C15 28 5 25 5 25 Z" fill="#B45309" />
                <path d="M25 25 C25 25 28 15 25 5 C22 15 25 25 25 25 Z" fill="#FBBF24" />
              </svg>
            </div>
          );
        case "snowflakes":
          return (
            <div key={idx} className="absolute inset-0 pointer-events-none overflow-hidden opacity-20 z-20">
              <div className="absolute top-12 left-12 text-white text-xl">❄</div>
              <div className="absolute top-28 right-16 text-white text-lg">❄</div>
              <div className="absolute bottom-24 left-20 text-white text-2xl">❄</div>
              <div className="absolute bottom-12 right-24 text-white text-xl">❄</div>
            </div>
          );
        case "hearts":
          return (
            <div key={idx} className="absolute inset-0 pointer-events-none overflow-hidden opacity-30 z-20">
              <div className="absolute top-8 right-10 text-red-400 text-3xl animate-bounce">♥</div>
              <div className="absolute bottom-16 left-8 text-pink-400 text-4xl">♥</div>
              <div className="absolute top-1/3 left-12 text-red-500 text-xl">♥</div>
            </div>
          );
        case "floral-corners":
          return (
            <div key={idx} className="absolute inset-0 pointer-events-none z-20">
              <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 rounded-tl-xl" style={{ borderColor: template.textColor, opacity: 0.3 }} />
              <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 rounded-br-xl" style={{ borderColor: template.textColor, opacity: 0.3 }} />
            </div>
          );
        default:
          return null;
      }
    });
  };

  return (
    <div 
      ref={canvasRef}
      id="wishcraft-card-canvas"
      onClick={() => onSelectElement(null)}
      className="relative w-full aspect-[3/4] rounded-card shadow-2xl overflow-hidden select-none border border-border"
      style={{ background: template.backgroundStyle }}
    >
      {/* 2D Particle Animation Canvas Layer */}
      <canvas
        ref={animationCanvasRef}
        id="wishcraft-animation-canvas"
        className="absolute inset-0 w-full h-full pointer-events-none z-15"
      />

      {/* Decorative Canvas Overlays */}
      {renderDecorations()}

      {/* Render Element layers */}
      {elements.map((el) => {
        const isSelected = selectedId === el.id;
        
        const filterStyle = el.type === "photo" && el.filter ? {
          filter: `brightness(${el.filter.brightness}%) contrast(${el.filter.contrast}%) ${el.filter.grayscale ? "grayscale(100%)" : ""}`
        } : {};

        return (
          <div
            key={el.id}
            id={`element-${el.id}`}
            onMouseDown={(e) => handleDragStart(e, el)}
            onTouchStart={(e) => handleDragStart(e, el)}
            style={{
              position: "absolute",
              left: `${el.x}%`,
              top: `${el.y}%`,
              width: `${el.width}%`,
              transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
              cursor: isSelected ? "move" : "pointer",
              zIndex: isSelected ? 40 : 10,
            }}
            className={`group/el relative ${isSelected ? "ring-2 ring-accent rounded-sm shadow-md" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectElement(el.id);
            }}
          >
            {el.type === "text" && (
              <p
                style={{ 
                  color: el.color,
                  textAlign: "center",
                  wordWrap: "break-word"
                }}
                className={`${el.fontFamily} ${el.fontSize} w-full leading-normal`}
              >
                {el.content}
              </p>
            )}

            {el.type === "sticker" && (
              <div className="w-full flex items-center justify-center">
                <span className="text-6xl drop-shadow-md">{el.content}</span>
              </div>
            )}

            {el.type === "photo" && (
              <div className="w-full h-full rounded-component overflow-hidden border border-white/20">
                <img
                  src={el.content}
                  alt="Uploaded Asset"
                  style={filterStyle}
                  className="w-full h-full object-cover pointer-events-none"
                />
              </div>
            )}

            {isSelected && (
              <>
                {/* Resize Handle */}
                <div
                  onMouseDown={(e) => handleResizeStart(e, el)}
                  onTouchStart={(e) => handleResizeStart(e, el)}
                  className="absolute -bottom-2 -right-2 w-6 h-6 bg-accent border border-white rounded-full flex items-center justify-center shadow cursor-se-resize z-50 hover:scale-110 active:scale-95 transition-transform"
                >
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>

                {/* Rotate Handle */}
                <div
                  onMouseDown={(e) => handleRotateStart(e, el)}
                  onTouchStart={(e) => handleRotateStart(e, el)}
                  className="absolute -top-10 left-1/2 -translate-x-1/2 w-6 h-6 bg-primary border border-white rounded-full flex items-center justify-center shadow cursor-grab z-50 hover:scale-110 active:scale-95 transition-transform"
                >
                  <RotateCw className="w-3.5 h-3.5 text-white" />
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};
