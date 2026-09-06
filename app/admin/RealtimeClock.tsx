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
    <div className="flex items-center justify-between bg-[#eaf3fb] rounded-xl px-4 py-3 mb-4">
      <p className="text-[#1c3d34] font-medium">{tanggal}</p>
      <p className="text-[#1c3d34] font-mono font-semibold">{jam}</p>
    </div>
  );
}