import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

/**
 * Accessible interactive Before / After Photo Comparison Slider.
 * Works smoothly on mouse drag, touch, and keyboard arrow keys via native range input.
 */
export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Before',
  afterLabel = 'After',
  alt = 'Waste site before and after cleanup comparison',
  className = 'h-[300px] sm:h-[380px]',
}) {
  const [position, setPosition] = useState(50);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 select-none ${className}`}
    >
      {/* After image (full background) */}
      <img
        src={afterSrc}
        alt={`${alt} — ${afterLabel}`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Before image clipped cleanly via clip-path (compositor-friendly) */}
      <img
        src={beforeSrc}
        alt={`${alt} — ${beforeLabel}`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />

      {/* Divider line & drag handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)]"
        style={{ left: `${position}%` }}
      >
        <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0F766E] shadow-lg ring-2 ring-[#0F766E]/25">
          <MoveHorizontal className="w-4 h-4" />
        </span>
      </div>

      {/* Measured contrast corner labels */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-3.5 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs"
      >
        {beforeLabel}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-3.5 rounded-lg bg-[#0F766E]/90 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs"
      >
        {afterLabel}
      </span>

      {/* Transparent accessible range slider overlaying the frame */}
      <input
        type="range"
        min={4}
        max={96}
        value={position}
        aria-label="Drag to compare before and after cleaning photos"
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
