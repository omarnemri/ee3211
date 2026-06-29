import React, { useRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface BlenderSliderProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (val: number) => void;
  className?: string;
  isColor?: boolean;
  colorHex?: string;
}

export function BlenderSlider({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  className,
  isColor,
  colorHex
}: BlenderSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const handleInteract = (e: React.MouseEvent | MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const newPercent = x / rect.width;
    const newValue = min + newPercent * (max - min);
    
    // Snap to step
    const stepped = Math.round(newValue / step) * step;
    onChange(Number(stepped.toFixed(3)));
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) handleInteract(e);
    };
    const onMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDragging, min, max, step, onChange]);

  if (isColor) {
    return (
      <div className={cn("flex items-center gap-2 mb-1 group", className)}>
        <span className="w-24 text-[12px] text-muted-foreground group-hover:text-foreground">{label}:</span>
        <div 
          className="flex-1 h-5 rounded-sm border border-border flex items-center px-1 cursor-pointer blender-inset-shadow"
          style={{ backgroundColor: colorHex || '#C0392B' }}
        >
          <span className="text-[10px] text-white mix-blend-difference font-mono ml-auto">
            {colorHex || '#C0392B'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2 mb-1 group", className)}>
      <span className="w-24 text-[12px] text-muted-foreground group-hover:text-foreground">{label}:</span>
      <div 
        ref={containerRef}
        className="relative flex-1 h-5 bg-[#1a1a1a] rounded-sm overflow-hidden cursor-ew-resize border border-[#111] group-hover:border-[#4d8dff]/50"
        onMouseDown={(e) => {
          setIsDragging(true);
          handleInteract(e);
        }}
      >
        {/* Fill track */}
        <div 
          className="absolute left-0 top-0 bottom-0 bg-[#3d3d3d] group-hover:bg-[#4a4a4a] transition-colors"
          style={{ width: `${percentage}%` }}
        />
        
        {/* Fill highlight line */}
        <div 
          className="absolute left-0 top-0 bottom-0 w-[2px] bg-accent"
          style={{ left: `${percentage}%`, transform: 'translateX(-50%)' }}
        />

        {/* Embedded value */}
        <span className="absolute right-2 top-[50%] -translate-y-[50%] text-[11px] font-mono text-foreground drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
          {value.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
