"use client";
import { useEffect, useState } from "react";

/** The current year. Pages are prerendered, so the build year is the first guess and the visitor's clock corrects it. */
export function Year({ initial }: { initial: number }) {
  const [y, setY] = useState(initial);
  useEffect(() => setY(new Date().getFullYear()), []);
  return <>{y}</>;
}
