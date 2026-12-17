"use client";

import { useEffect, useState } from "react";

export default function RealtimeClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!now) return null;

  const tanggal = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const jam = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div
      style={{
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--border-color)",
        color: "var(--text-main)",
      }}
      className="flex items-center justify-between rounded-xl px-4 py-3 mb-4 border"
    >
      <p className="font-medium text-sm">{tanggal}</p>
      <p className="font-mono font-semibold text-sm">{jam}</p>
    </div>
  );
}