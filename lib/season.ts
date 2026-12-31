"use client";
import { useEffect, useState } from "react";

/** Date windows for seasonal touches, in IST (UTC+5:30). Everything here turns itself off; no deploy needed. */
export const JAN_2027_END = Date.UTC(2027, 0, 31, 18, 30); // Feb 1 2027, 00:00 IST

/** True only after mount and only before `end`, so server HTML never depends on the date (no hydration mismatch). */
export function useBefore(end: number) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const left = end - Date.now();
    if (left <= 0) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), Math.min(left, 2 ** 31 - 1));
    return () => clearTimeout(t);
  }, [end]);
  return on;
}

export const NY_WEEK_END = Date.UTC(2027, 0, 7, 18, 30); // Jan 8 2027, 00:00 IST
