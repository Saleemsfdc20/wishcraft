import { CardTemplate } from "./templates";

export interface CanvasElement {
  id: string;
  type: "text" | "sticker" | "photo";
  content: string; // Text content, emoji, or Base64/url image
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
  animation?: "none" | "fade-in" | "bounce" | "typing" | "cinematic" | "zoom" | "glow" | "floating" | "float-image" | "collage" | "reveal";
}

export const FONT_FAMILY_MAP: Record<string, string> = {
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

// Global Image Cache for rendering Base64/uploaded images without lagging
const imageCache: Record<string, HTMLImageElement> = {};

export const drawCardToCanvas = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  template: CardTemplate,
  elements: CanvasElement[],
  frameOffset: number,
  totalFrames: number,
  animationEffect: string
): Promise<void> => {
  return new Promise((resolve) => {
    // 1. Draw Background
    drawBackground(ctx, template.backgroundStyle, w, h);

    // 2. Draw Templates/Decorations
    drawDecorations(ctx, template, w, h);

    // 3. Draw Custom Elements sequentially
    const imageLoadPromises: Promise<void>[] = [];

    elements.forEach((el) => {
      ctx.save();

      // Apply element animation transforms based on frameOffset
      applyElementAnimations(ctx, el, w, h, frameOffset, totalFrames);

      // Translate to element position
      ctx.translate((el.x / 100) * w, (el.y / 100) * h);
      ctx.rotate((el.rotation * Math.PI) / 180);

      const elWidth = (el.width / 100) * w;
      const scale = w / 360;

      if (el.type === "text") {
        ctx.fillStyle = el.color;
        const fontName = FONT_FAMILY_MAP[el.fontFamily] || "sans-serif";
        ctx.font = `${el.fontSize * scale}px ${fontName}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // Text animations: Glow shadow properties
        if (el.animation === "glow") {
          const glowPulse = 8 + Math.sin((frameOffset / totalFrames) * Math.PI * 2) * 6;
          ctx.shadowColor = el.color;
          ctx.shadowBlur = glowPulse * scale;
        }

        // Wrap text to element width, supporting manual newlines (\n)
        const contentToDraw = getAnimatedTextContent(el, frameOffset, totalFrames);
        const paragraphs = contentToDraw.split("\n");
        const lines: string[] = [];
        const maxLineWidth = elWidth;

        paragraphs.forEach((para) => {
          const words = para.split(" ");
          let line = "";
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
        });

        const lineHeight = el.fontSize * scale * 1.25;
        const startY = -((lines.length - 1) * lineHeight) / 2;

        lines.forEach((l, index) => {
          ctx.fillText(l.trim(), 0, startY + index * lineHeight);
        });

        ctx.restore();
      } else if (el.type === "sticker") {
        ctx.font = `${48 * scale}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(el.content, 0, 0);
        ctx.restore();
      } else if (el.type === "photo") {
        // Load or pull from cache
        let img = imageCache[el.content];
        if (!img) {
          img = new Image();
          img.src = el.content;
          imageCache[el.content] = img;
        }

        const drawImageElement = () => {
          const aspect = img.height / img.width;
          const elHeight = elWidth * aspect;

          // Apply filters
          if (el.filter) {
            ctx.filter = `brightness(${el.filter.brightness}%) contrast(${el.filter.contrast}%) ${el.filter.grayscale ? "grayscale(100%)" : ""}`;
          }

          ctx.drawImage(img, -elWidth / 2, -elHeight / 2, elWidth, elHeight);
        };

        if (img.complete) {
          drawImageElement();
          ctx.restore();
        } else {
          const p = new Promise<void>((res) => {
            img.onload = () => {
              drawImageElement();
              ctx.restore();
              res();
            };
            img.onerror = () => {
              ctx.restore();
              res(); // Resolve anyway to not block
            };
          });
          imageLoadPromises.push(p);
        }
      }
    });

    // Wait for all outstanding image draws to finish, then draw overlays
    Promise.all(imageLoadPromises).then(() => {
      // 4. Draw Particles Overlays
      drawParticles(ctx, animationEffect, w, h, frameOffset, totalFrames);
      resolve();
    });
  });
};

const drawBackground = (ctx: CanvasRenderingContext2D, bgStyle: string, w: number, h: number) => {
  ctx.save();
  if (bgStyle.includes("linear-gradient")) {
    // Parse linear gradient
    // Extract colors e.g. linear-gradient(135deg, #0A0A0B 0%, #1A1A1F 50%)
    const hexMatches = bgStyle.match(/#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}/g);
    if (hexMatches && hexMatches.length >= 2) {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, hexMatches[0]);
      if (hexMatches.length === 3) {
        grad.addColorStop(0.5, hexMatches[1]);
        grad.addColorStop(1, hexMatches[2]);
      } else {
        grad.addColorStop(1, hexMatches[1]);
      }
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = "#1e293b";
    }
  } else {
    ctx.fillStyle = bgStyle;
  }
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
};

const drawDecorations = (ctx: CanvasRenderingContext2D, template: CardTemplate, w: number, h: number) => {
  const scale = w / 360;
  template.decorations.forEach((deco) => {
    ctx.save();
    if (deco === "gold-frame") {
      ctx.strokeStyle = template.textColor;
      ctx.lineWidth = 3 * scale;
      ctx.strokeRect(16 * scale, 16 * scale, w - 32 * scale, h - 32 * scale);
      
      // Elegant inner border
      ctx.strokeStyle = template.subtextColor;
      ctx.lineWidth = 1 * scale;
      ctx.strokeRect(20 * scale, 20 * scale, w - 40 * scale, h - 40 * scale);
    } else if (deco === "lanterns") {
      // Draw hanging lanterns
      const lColors = [template.textColor, template.subtextColor];
      const spacing = w / 4;
      for (let i = 1; i <= 3; i++) {
        const lx = spacing * i;
        const ly = 0;
        const ropeLen = (i === 2 ? 45 : 30) * scale;
        
        ctx.strokeStyle = template.textColor;
        ctx.lineWidth = 1.5 * scale;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ropeLen);
        ctx.stroke();

        // Lantern Body
        ctx.fillStyle = lColors[i % 2];
        ctx.beginPath();
        ctx.arc(lx, ropeLen + 10 * scale, 8 * scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = template.textColor;
        ctx.fillRect(lx - 5 * scale, ropeLen + 6 * scale, 10 * scale, 8 * scale);
        // Tassel
        ctx.strokeStyle = template.subtextColor;
        ctx.beginPath();
        ctx.moveTo(lx, ropeLen + 18 * scale);
        ctx.lineTo(lx, ropeLen + 26 * scale);
        ctx.stroke();
      }
    } else if (deco === "diyas") {
      // Draw 2 traditional oil lamps (diyas) at the bottom corners
      const diyaY = h - 45 * scale;
      const positions = [w * 0.2, w * 0.8];
      positions.forEach((diyaX) => {
        ctx.save();
        ctx.fillStyle = "#B45309";
        // Clay bowl
        ctx.beginPath();
        ctx.arc(diyaX, diyaY, 15 * scale, 0, Math.PI);
        ctx.fill();
        // Flame
        const grad = ctx.createRadialGradient(diyaX, diyaY - 6 * scale, 1, diyaX, diyaY - 6 * scale, 8 * scale);
        grad.addColorStop(0, "#FFFFD0");
        grad.addColorStop(0.4, "#F59E0B");
        grad.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(diyaX, diyaY - 18 * scale);
        ctx.quadraticCurveTo(diyaX + 6 * scale, diyaY - 6 * scale, diyaX, diyaY);
        ctx.quadraticCurveTo(diyaX - 6 * scale, diyaY - 6 * scale, diyaX, diyaY - 18 * scale);
        ctx.fill();
        ctx.restore();
      });
    } else if (deco === "snowflakes") {
      // Draw static border snowflakes
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.font = `${14 * scale}px sans-serif`;
      ctx.fillText("❄", w * 0.1, h * 0.15);
      ctx.fillText("❄", w * 0.88, h * 0.12);
      ctx.fillText("❄", w * 0.15, h * 0.85);
      ctx.fillText("❄", w * 0.82, h * 0.88);
    } else if (deco === "floral-corners") {
      // Corner brackets
      ctx.strokeStyle = template.textColor;
      ctx.lineWidth = 2.5 * scale;
      // Top Left
      ctx.beginPath();
      ctx.moveTo(25 * scale, 45 * scale);
      ctx.lineTo(25 * scale, 25 * scale);
      ctx.lineTo(45 * scale, 25 * scale);
      ctx.stroke();
      // Bottom Right
      ctx.beginPath();
      ctx.moveTo(w - 25 * scale, h - 45 * scale);
      ctx.lineTo(w - 25 * scale, h - 25 * scale);
      ctx.lineTo(w - 45 * scale, h - 25 * scale);
      ctx.stroke();
    }
    ctx.restore();
  });
};

const applyElementAnimations = (
  ctx: CanvasRenderingContext2D,
  el: CanvasElement,
  w: number,
  h: number,
  frameOffset: number,
  totalFrames: number
) => {
  if (!el.animation || el.animation === "none") return;
  const t = (frameOffset % totalFrames) / totalFrames;
  const scale = w / 360;

  switch (el.animation) {
    case "fade-in":
      // Smooth fade-in over the first half
      ctx.globalAlpha = Math.min(1, t * 2);
      break;

    case "bounce":
      // Sine wave bouncing
      const bounceY = -Math.abs(Math.sin(t * Math.PI * 3)) * 24 * scale;
      ctx.translate(0, bounceY);
      break;

    case "cinematic":
      // Gentle fade in + scale zoom out
      ctx.globalAlpha = Math.min(1, t * 2.5);
      const cinZoom = 0.94 + Math.min(1, t * 1.5) * 0.06;
      ctx.scale(cinZoom, cinZoom);
      break;

    case "zoom":
      // Pulsing zoom scale loop
      const zPulse = 1 + Math.sin(t * Math.PI * 2) * 0.08;
      ctx.scale(zPulse, zPulse);
      break;

    case "floating":
    case "float-image":
      // Elegant floating sway
      const floatY = Math.sin(t * Math.PI * 2) * 12 * scale;
      const floatX = Math.cos(t * Math.PI * 2) * 6 * scale;
      ctx.translate(floatX, floatY);
      break;

    case "collage":
      // Tiny scale + angle roll
      const colRot = Math.sin(t * Math.PI * 2) * 0.03; // rad
      const colScale = 1.02 + Math.cos(t * Math.PI * 2) * 0.02;
      ctx.rotate(colRot);
      ctx.scale(colScale, colScale);
      break;

    case "reveal":
      // Fade in + slide up transition
      ctx.globalAlpha = Math.min(1, t * 2);
      const slideUp = (1 - Math.min(1, t * 2)) * 30 * scale;
      ctx.translate(0, slideUp);
      break;
  }
};

const getAnimatedTextContent = (el: CanvasElement, frameOffset: number, totalFrames: number): string => {
  if (el.animation === "typing") {
    const t = (frameOffset % totalFrames) / totalFrames;
    const progress = Math.min(1, t * 1.8); // finish typing in 50% of the timeline
    const length = Math.floor(progress * el.content.length);
    return el.content.slice(0, length);
  }
  return el.content;
};

// Shape rendering helpers
const drawHeartShape = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha: number) => {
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

const drawTwinkleShape = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, alpha: number) => {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#FFE600";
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

const drawBalloonShape = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.25, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tie knot at bottom
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.25);
  ctx.lineTo(x - 4, y + r * 1.25 + 5);
  ctx.lineTo(x + 4, y + r * 1.25 + 5);
  ctx.closePath();
  ctx.fill();
  // String line
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.25 + 5);
  ctx.bezierCurveTo(x - 10, y + r * 1.25 + 20, x + 10, y + r * 1.25 + 35, x, y + r * 1.25 + 50);
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
};

const drawRosePetalShape = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, alpha: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#E11D48";
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

// Deterministic drawing for all 11 particle overlays
const drawParticles = (
  ctx: CanvasRenderingContext2D,
  effect: string,
  w: number,
  h: number,
  frameOffset: number,
  totalFrames: number
) => {
  if (!effect || effect === "none") return;
  const scale = w / 360;
  const confColors = ["#A29BFE", "#FF6B9D", "#00B894", "#FFE600", "#FF7E5F"];

  switch (effect) {
    case "snow": {
      const numSnow = 30;
      for (let i = 0; i < numSnow; i++) {
        const px = ((Math.sin(i * 123.45 + frameOffset * 0.03) * 0.5 + 0.5) * w + i * (w / numSnow)) % w;
        const py = (frameOffset * 2.0 + i * (h / numSnow)) % h;
        const size = (Math.sin(i) * 1.5 + 2) * scale;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.fill();
      }
      break;
    }

    case "hearts": {
      const numHearts = 18;
      for (let i = 0; i < numHearts; i++) {
        const px = ((Math.cos(i * 78.9 + frameOffset * 0.025) * 0.4 + 0.5) * w + i * (w / numHearts)) % w;
        const py = (h - (frameOffset * 2.0 + i * (h / numHearts)) % h);
        const size = (Math.sin(i) * 3 + 7) * scale;
        const alpha = 0.4 + Math.abs(Math.sin(frameOffset * 0.06 + i)) * 0.4;
        drawHeartShape(ctx, px, py, size, "#FF6B9D", alpha);
      }
      break;
    }

    case "confetti": {
      const numConf = 25;
      for (let i = 0; i < numConf; i++) {
        const px = ((Math.sin(i * 45.6 + frameOffset * 0.04) * 0.5 + 0.5) * w + i * (w / numConf)) % w;
        const py = (frameOffset * 3.0 + i * (h / numConf)) % h;
        const sizeW = (Math.sin(i) * 2 + 4) * scale;
        const sizeH = (Math.cos(i) * 3 + 7) * scale;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((frameOffset * 3 + i * 20) * Math.PI / 180);
        ctx.fillStyle = confColors[i % confColors.length];
        ctx.fillRect(-sizeW/2, -sizeH/2, sizeW, sizeH);
        ctx.restore();
      }
      break;
    }

    case "stars":
    case "sparkles": {
      const numStars = 20;
      for (let i = 0; i < numStars; i++) {
        const px = (Math.abs(Math.sin(i * 98.7 + 12)) * 0.9 + 0.05) * w;
        const py = (Math.abs(Math.cos(i * 43.2 + 84)) * 0.9 + 0.05) * h;
        const size = (Math.abs(Math.sin(i)) * 4 + 6) * scale;
        const alpha = Math.abs(Math.sin(frameOffset * 0.12 + i));
        drawTwinkleShape(ctx, px, py, size, alpha);
      }
      break;
    }

    case "balloons": {
      const numBalloons = 6;
      for (let i = 0; i < numBalloons; i++) {
        const px = ((Math.sin(i * 50 + frameOffset * 0.015) * 0.35 + 0.5) * w + i * (w / numBalloons)) % w;
        const py = (h + 100 - (frameOffset * 1.5 + i * (h / numBalloons)) % (h + 200));
        const r = (Math.sin(i) * 3 + 12) * scale;
        drawBalloonShape(ctx, px, py, r, confColors[i % confColors.length]);
      }
      break;
    }

    case "flowers": {
      const numFlowers = 12;
      for (let i = 0; i < numFlowers; i++) {
        const px = ((Math.sin(i * 30 + frameOffset * 0.02) * 0.4 + 0.5) * w + i * (w / numFlowers)) % w;
        const py = (frameOffset * 1.8 + i * (h / numFlowers)) % h;
        const size = (Math.sin(i) * 3 + 7) * scale;
        const rot = frameOffset * 2.0 + i * 30;
        drawRosePetalShape(ctx, px, py, size, rot, 0.8);
      }
      break;
    }

    case "fireworks": {
      const numBursts = 3;
      for (let b = 0; b < numBursts; b++) {
        const burstSeed = b * 888;
        const cycle = 25; // frames per burst cycle
        const localFrame = (frameOffset + b * 8) % cycle;
        const tLocal = localFrame / cycle;
        
        const bx = (Math.sin(burstSeed) * 0.35 + 0.5) * w;
        const by = (Math.cos(burstSeed + 456) * 0.2 + 0.35) * h;
        const maxRadius = 110 * scale * tLocal;
        const alpha = 1 - tLocal;
        const color = confColors[b % confColors.length];
        
        if (alpha > 0) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          const sparks = 12;
          for (let i = 0; i < sparks; i++) {
            const angle = (i * Math.PI * 2) / sparks;
            const sx = bx + Math.cos(angle) * maxRadius;
            const sy = by + Math.sin(angle) * maxRadius + tLocal * tLocal * 30 * scale;
            ctx.beginPath();
            ctx.arc(sx, sy, 2.5 * scale, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      break;
    }

    case "glitter": {
      const numGlitter = 40;
      for (let i = 0; i < numGlitter; i++) {
        const px = (Math.abs(Math.sin(i * 123 + 456)) * 0.9 + 0.05) * w;
        const py = (Math.abs(Math.cos(i * 789 + 101)) * 0.9 + 0.05) * h;
        const size = (Math.sin(i * 3) * 1 + 2) * scale;
        const alpha = Math.abs(Math.sin(frameOffset * 0.35 + i));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(255, 235, 150, 0.95)";
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "moon-glow": {
      const mx = w * 0.8;
      const my = h * 0.22;
      const pulse = 1 + Math.sin(frameOffset * 0.05) * 0.04;
      const baseRadius = 40 * scale;
      
      ctx.save();
      ctx.shadowColor = "rgba(255, 223, 100, 0.4)";
      ctx.shadowBlur = 24 * pulse;
      ctx.fillStyle = "rgba(255, 235, 180, 0.92)";
      ctx.beginPath();
      ctx.arc(mx, my, baseRadius * pulse, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(mx - 12 * scale, my - 4 * scale, baseRadius * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "candle-flame": {
      const cx = w * 0.5;
      const cy = h * 0.78;
      const baseW = 10 * scale;
      const baseH = 45 * scale;
      const flickerX = Math.sin(frameOffset * 0.3) * 2;
      const flickerY = Math.cos(frameOffset * 0.5) * 1.5;
      
      ctx.save();
      // Draw candle
      ctx.fillStyle = "#E11D48";
      ctx.fillRect(cx - baseW/2, cy, baseW, baseH);
      
      // Wick
      ctx.strokeStyle = "#4A0E17";
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + flickerX * 0.2, cy - 6 * scale);
      ctx.stroke();
      
      // Flame
      const fx = cx + flickerX;
      const fy = cy - 6 * scale + flickerY;
      const grad = ctx.createRadialGradient(fx, fy, 2 * scale, fx, fy, 14 * scale);
      grad.addColorStop(0, "#FFFFE0");
      grad.addColorStop(0.3, "#FFA500");
      grad.addColorStop(1, "rgba(255, 69, 0, 0)");
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(fx, fy - 14 * scale);
      ctx.quadraticCurveTo(fx + 6 * scale, fy - 3 * scale, fx, fy);
      ctx.quadraticCurveTo(fx - 6 * scale, fy - 3 * scale, fx, fy - 14 * scale);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "magic-particles": {
      const numMagic = 16;
      const mColors = ["#8EFCFF", "#FFB5E8", "#B5FFFC", "#ECEAE4", "#E2F0CB"];
      for (let i = 0; i < numMagic; i++) {
        const progress = (frameOffset * 1.4 + i * (h / numMagic)) % h;
        const px = ((Math.sin(i * 12 + frameOffset * 0.02) * 0.22 + 0.45) * w + Math.sin(progress * 0.05) * 25 * scale) % w;
        const py = (h - progress) % h;
        const size = (Math.sin(i) * 1.5 + 3.5) * scale;
        const alpha = 0.4 + Math.abs(Math.sin(frameOffset * 0.08 + i)) * 0.4;
        
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = mColors[i % mColors.length];
        ctx.shadowColor = mColors[i % mColors.length];
        ctx.shadowBlur = 8 * scale;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
  }
};
