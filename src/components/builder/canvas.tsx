"use client";

import React, { useRef, useEffect, useState } from "react";
import { RotateCw } from "lucide-react";
import { CardTemplate } from "@/utils/templates";
import { CanvasElement, drawCardToCanvas } from "@/utils/cardRenderer";

interface CanvasProps {
  template: CardTemplate;
  elements: CanvasElement[];
  selectedId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  animationEffect: string;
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

  // Snapping guides state
  const [showGuideX, setShowGuideX] = useState(false);
  const [showGuideY, setShowGuideY] = useState(false);

  // Gesture references
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);
  const resizeStartRef = useRef<{ clientX: number; clientY: number; startWidth: number; startFontSize: number } | null>(null);
  const rotateStartRef = useRef<{ clientX: number; clientY: number; startRotation: number; centerX: number; centerY: number } | null>(null);
  const touchStart2Ref = useRef<{ dist: number; angle: number; startWidth: number; startRotation: number; startFontSize: number } | null>(null);

  // 1. Drag, Resize, and Rotate Gesture Handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, el: CanvasElement) => {
    e.stopPropagation();
    onSelectElement(el.id);

    // Multi-touch check
    if ("touches" in e && e.touches.length === 2) {
      handleMultiTouchStart(e, el);
      return;
    }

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

  const handleMultiTouchStart = (e: React.TouchEvent, el: CanvasElement) => {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    touchStart2Ref.current = {
      dist,
      angle,
      startWidth: el.width,
      startRotation: el.rotation,
      startFontSize: el.fontSize,
    };
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!canvasRef.current || !selectedId) return;
      const canvasRect = canvasRef.current.getBoundingClientRect();

      // Multi-touch gestures (pinch & rotate)
      if ("touches" in e && e.touches.length === 2 && touchStart2Ref.current) {
        const el = elements.find((item) => item.id === selectedId);
        if (!el) return;

        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        const start = touchStart2Ref.current;
        const scaleFactor = dist / start.dist;
        const newWidth = Math.max(10, Math.min(100, start.startWidth * scaleFactor));
        const newRotation = (start.startRotation + (angle - start.angle) + 360) % 360;

        if (el.type === "text") {
          const ratio = newWidth / start.startWidth;
          const newFontSize = Math.max(8, Math.min(120, start.startFontSize * ratio));
          onUpdateElement(selectedId, { width: newWidth, fontSize: newFontSize, rotation: Math.round(newRotation) });
        } else {
          onUpdateElement(selectedId, { width: newWidth, rotation: Math.round(newRotation) });
        }
        return;
      }

      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      // Drag move with snapping guidelines
      if (dragStartRef.current && selectedId) {
        const dx = ((clientX - dragStartRef.current.clientX) / canvasRect.width) * 100;
        const dy = ((clientY - dragStartRef.current.clientY) / canvasRect.height) * 100;
        
        let nextX = dragStartRef.current.startX + dx;
        let nextY = dragStartRef.current.startY + dy;

        // Snapping rules: 50% center X / Y alignment
        if (Math.abs(nextX - 50) < 2.5) {
          nextX = 50;
          setShowGuideX(true);
        } else {
          setShowGuideX(false);
        }

        if (Math.abs(nextY - 50) < 2.5) {
          nextY = 50;
          setShowGuideY(true);
        } else {
          setShowGuideY(false);
        }

        nextX = Math.max(0, Math.min(100, nextX));
        nextY = Math.max(0, Math.min(100, nextY));

        onUpdateElement(selectedId, { x: nextX, y: nextY });
      }

      // Resize move
      if (resizeStartRef.current && selectedId) {
        const el = elements.find((item) => item.id === selectedId);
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

      // Rotate move
      if (rotateStartRef.current && selectedId) {
        const dx = clientX - rotateStartRef.current.centerX;
        const dy = clientY - rotateStartRef.current.centerY;
        const angleRad = Math.atan2(dy, dx);
        let angleDeg = (angleRad * 180) / Math.PI;
        angleDeg = (angleDeg + 360) % 360;
        
        const deltaRotation = angleDeg - rotateStartRef.current.startRotation;
        onUpdateElement(selectedId, { rotation: Math.round(angleDeg) });
      }
    };

    const handleEnd = () => {
      dragStartRef.current = null;
      resizeStartRef.current = null;
      rotateStartRef.current = null;
      touchStart2Ref.current = null;
      setShowGuideX(false);
      setShowGuideY(false);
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

  // 2. Real-time Unified Draw Engine loop
  useEffect(() => {
    const canvas = animationCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    const render = async () => {
      // Force match dimensions
      const rect = canvas.getBoundingClientRect();
      const resolutionScale = 2; // high res double backing
      if (canvas.width !== rect.width * resolutionScale || canvas.height !== rect.height * resolutionScale) {
        canvas.width = rect.width * resolutionScale;
        canvas.height = rect.height * resolutionScale;
      }

      ctx.save();
      // Scale coordinates to double resolution
      ctx.scale(resolutionScale, resolutionScale);
      
      // Draw standard templates, layouts, custom elements & particles via unified rendering engine
      await drawCardToCanvas(
        ctx,
        rect.width,
        rect.height,
        template,
        elements,
        frame,
        75, // 75 frames total
        animationEffect
      );

      ctx.restore();
      frame = (frame + 1) % 75;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [template, elements, animationEffect]);

  return (
    <div 
      ref={canvasRef}
      id="wishcraft-card-canvas-container"
      onClick={() => onSelectElement(null)}
      className="relative w-full aspect-[3/4] rounded-card shadow-2xl overflow-hidden select-none border border-border"
      style={{ 
        background: template.backgroundStyle,
        containerType: "inline-size" // enables cqw scaling container queries
      }}
    >
      {/* 2D Canvas Layer drawing everything in real-time WYSIWYG */}
      <canvas
        ref={animationCanvasRef}
        id="wishcraft-card-canvas"
        className="absolute inset-0 w-full h-full z-10"
      />

      {/* Snap Guides */}
      {showGuideX && (
        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 border-l border-dashed border-accent/80 z-30 pointer-events-none" />
      )}
      {showGuideY && (
        <div className="absolute left-0 right-0 top-1/2 h-0.5 border-t border-dashed border-accent/80 z-30 pointer-events-none" />
      )}

      {/* Interactive, transparent HTML overlays for editing select borders/handles */}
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
              zIndex: isSelected ? 40 : 20,
            }}
            className={`group/el relative ${isSelected ? "ring-2 ring-accent rounded-sm shadow-md" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectElement(el.id);
            }}
          >
            {/* Transparent placeholder elements matching layout heights */}
            <div className="opacity-0 pointer-events-none select-none w-full">
              {el.type === "text" && (
                <p
                  style={{ 
                    textAlign: "center",
                    wordWrap: "break-word",
                    fontSize: `${el.fontSize / 3.6}cqw` // Match responsive sizing
                  }}
                  className={`${el.fontFamily} w-full leading-normal`}
                >
                  {el.content || "Placeholder"}
                </p>
              )}

              {el.type === "sticker" && (
                <div className="w-full flex items-center justify-center">
                  <span className="text-6xl">✨</span>
                </div>
              )}

              {el.type === "photo" && (
                <div className="w-full rounded-component border border-white/20">
                  <img
                    src={el.content}
                    alt=""
                    style={filterStyle}
                    className="w-full h-auto object-cover opacity-0"
                  />
                </div>
              )}
            </div>

            {/* Selection Handles */}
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
