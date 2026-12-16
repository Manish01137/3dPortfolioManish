import Image from "next/image";
import { cn } from "@/lib/utils";

/** A crisp screenshot in a minimal browser window. */
export function BrowserShot({ src, alt, sizes, className }: { src: string; alt: string; sizes: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl bg-[#f4f2ef] shadow-[0_30px_60px_-28px_rgba(0,0,0,.65)]", className)}>
      <div aria-hidden className="flex h-6 items-center gap-1.5 px-3">
        {[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 rounded-full bg-black/15" />)}
      </div>
      <div className="relative aspect-[16/10]"><Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" /></div>
    </div>
  );
}
