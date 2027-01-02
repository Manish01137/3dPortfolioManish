"use client";
import { usePathname } from "next/navigation";
/** Site chrome that the home page replaces with its own (see components/night/NightHome.tsx). */
export function OffHome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/" ? null : <>{children}</>;
}
