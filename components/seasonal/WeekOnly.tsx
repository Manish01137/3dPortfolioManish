"use client";
import { NY_WEEK_END, useBefore } from "@/lib/season";

/** Renders its children only during New Year week (until Jan 7 2027, IST). */
export function WeekOnly({ children }: { children: React.ReactNode }) {
  return useBefore(NY_WEEK_END) ? <>{children}</> : null;
}
