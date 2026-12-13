"use client";
import Image from "next/image";
import { useState } from "react";

/**
 * Draggable before/after comparison. The control is a native range input stretched over the images,
 * so it works with mouse, touch and keyboard (arrow keys, Home/End) and is announced by screen readers.
 */
export function BeforeAfter({ before, after, title }: { before: string; after: string; title: string }) {
  const [pos, setPos] = useState(50);
  return (
    <figure>
      <div className="relative aspect-[16/10] select-none overflow-hidden border border-line bg-elev">
        <Image src={after} alt={`${title} website after the redesign`} fill sizes="(min-width:1024px) 60vw, 92vw" className="object-cover object-top" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={before} alt={`${title} website before the redesign`} fill sizes="(min-width:1024px) 60vw, 92vw" className="object-cover object-top" />
        </div>
        {/* divider + handle (visual only; the range input below does the work) */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-sig" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sig text-sig-fg shadow-lg">↔</span>
        </div>
        <span className="mono pointer-events-none absolute left-3 top-3 bg-bg/85 px-2 py-1 text-xs">Before</span>
        <span className="mono pointer-events-none absolute right-3 top-3 bg-bg/85 px-2 py-1 text-xs">After</span>
        <input
          type="range" min={0} max={100} step={1} value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`Compare ${title} before and after: move to reveal more of the before version`}
          aria-valuetext={`${pos}% before`}
          className="absolute inset-0 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0 focus-visible:opacity-0"
        />
      </div>
      <figcaption className="mono mt-3 text-muted">Drag the handle, or use the arrow keys, to compare.</figcaption>
    </figure>
  );
}
