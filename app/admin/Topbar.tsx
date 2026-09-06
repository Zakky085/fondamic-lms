"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, Grid3x3 } from "lucide-react";

interface SearchResult {
  id: string;
  label: string;
  subtitle: string;
  href: string;
}

export default function Topbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      setResults(await res.json());
      setShowDropdown(true);
    }, 300); // debounce: tunggu 300ms setelah user berhenti ngetik

    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (href: string) => {
    setShowDropdown(false);
    setQuery("");
    router.push(href);
  };

  return (
    <div className="bg-[#3a9fd6] px-6 py-4 flex items-center justify-between relative">
      <div ref={wrapperRef} className="relative w-full max-w-md">
        <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Cari log pengguna, kelas dsb..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
            className="flex-1 outline-none text-sm"
          />
        </div>

        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg overflow-hidden z-50 max-h-80 overflow-y-auto">
            {results.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">
                Tidak ada hasil ditemukan
              </p>
            ) : (
              results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleSelect(r.href)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                >
                  <p className="text-sm font-medium text-[#1c3d34]">
                    {r.label}
                  </p>
                  <p className="text-xs text-gray-500">{r.subtitle}</p>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 text-white">
        <Bell size={20} />
        <Grid3x3 size={20} />
        <div className="w-8 h-8 rounded-full bg-white/70" />
      </div>
    </div>
  );
}
