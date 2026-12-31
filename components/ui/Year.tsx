"use client";
import { useEffect, useState } from "react";

/** The current year in India (the site's home time zone), never earlier than `initial`. Pages are prerendered, so the visitor's clock corrects it. */
export function Year({ initial }: { initial: number }) {
  const [y, setY] = useState(initial);
  useEffect(() => {
    const ist = Number(new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date()));
    setY(Math.max(initial, ist || 0));
  }, [initial]);
  return <>{y}</>;
}
