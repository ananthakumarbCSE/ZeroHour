import React, { useState, useRef, useEffect } from "react";
import { Maximize2, ZoomIn, ZoomOut, Move } from "lucide-react";

interface InteractiveCanvasProps {
  children: React.ReactNode;
  canvasWidth?: number;
  canvasHeight?: number;
}

export default function InteractiveCanvas({ 
  children, 
  canvasWidth = 2000, 
  canvasHeight = 2000 
}: InteractiveCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Transform States
  const [pan, setPan] = useState({ x: -400, y: -400 }); // Center initial offset
  const [zoom, setZoom] = useState(0.8);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = 0.08;
    let newZoom = zoom;

    if (e.deltaY < 0) {
      newZoom = Math.min(2.0, zoom + zoomFactor);
    } else {
      newZoom = Math.max(0.3, zoom - zoomFactor);
    }
    
    setZoom(newZoom);
  };

  // Drag to pan triggers
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag on left click or middle click
    if (e.button !== 0 && e.button !== 1) return;
    
    // Ignore if clicking on input forms or buttons
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("input") || target.closest("select") || target.closest("textarea")) {
      return;
    }

    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setPan({ x: -400, y: -400 });
    setZoom(0.8);
  };

  return (
    <div 
      ref={containerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className={`relative w-full h-[620px] bg-[#03060a] border border-[#1e293b]/60 rounded-3xl overflow-hidden select-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Interactive Galactic background Grid matching zoom scale */}
      <div 
        className="absolute inset-0 bg-cyber-grid pointer-events-none transition-all duration-75"
        style={{
          backgroundPosition: `${pan.x}px ${pan.y}px`,
          backgroundSize: `${40 * zoom}px ${40 * zoom}px`,
          opacity: 0.12 * zoom
        }}
      />

      {/* Infinite Canvas Container Wrapper */}
      <div 
        className="absolute inset-0 origin-top-left transition-transform duration-75 ease-out"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          width: `${canvasWidth}px`,
          height: `${canvasHeight}px`
        }}
      >
        {children}
      </div>

      {/* Grid Coordinates Display */}
      <div className="absolute top-4 left-4 bg-slate-950/75 border border-[#1e293b]/50 px-3 py-1.5 rounded-xl font-mono text-[9px] text-slate-500 flex items-center gap-2 backdrop-blur z-20">
        <Move className="w-3 h-3 text-cyan-400" />
        <span>COGNITIVE CANVAS: X={Math.round(pan.x)}, Y={Math.round(pan.y)}</span>
        <span>|</span>
        <span>ZOOM: {Math.round(zoom * 100)}%</span>
      </div>

      {/* Floating Canvas UI Controls */}
      <div className="absolute bottom-4 right-4 flex gap-1.5 z-20">
        <button 
          onClick={() => setZoom(prev => Math.min(2.0, prev + 0.15))}
          className="w-8 h-8 rounded-xl bg-slate-950/80 border border-[#1e293b] text-slate-350 hover:text-cyan-400 flex items-center justify-center cursor-pointer hover:bg-slate-900 transition"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button 
          onClick={() => setZoom(prev => Math.max(0.3, prev - 0.15))}
          className="w-8 h-8 rounded-xl bg-slate-950/80 border border-[#1e293b] text-slate-350 hover:text-cyan-400 flex items-center justify-center cursor-pointer hover:bg-slate-900 transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button 
          onClick={resetView}
          className="w-8 h-8 rounded-xl bg-slate-950/80 border border-[#1e293b] text-slate-350 hover:text-cyan-400 flex items-center justify-center cursor-pointer hover:bg-slate-900 transition"
          title="Recenter Canvas"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Infinite Boundaries Warning */}
      <div className="absolute bottom-4 left-4 text-[9px] text-slate-650 font-mono">
        Hold left-click to drag/pan. Use scroll wheel to zoom.
      </div>
    </div>
  );
}
