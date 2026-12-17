"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Video,
  Presentation,
  File,
  Search,
  Download,
  Play,
} from "lucide-react";

interface MateriItem {
  _id: string;
  judul: string;
  format: "PDF" | "Video" | "Slide" | "Dokumen";
  keterangan: string;
  fileName?: string;
  fileUrl?: string;
}

const FORMAT_ICON = {
  PDF: <FileText size={22} className="text-red-500" />,
  Video: <Video size={22} className="text-gray-700" />,
  Slide: <Presentation size={22} className="text-orange-500" />,
  Dokumen: <File size={22} className="text-blue-500" />,
};

export default function MateriSiswaPage() {
  const [materiList, setMateriList] = useState<MateriItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/siswa-materi");
      if (res.ok) setMateriList(await res.json());
    } catch {
      // gagal fetch sesaat, aman diabaikan
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [videoPlaying, setVideoPlaying] = useState<MateriItem | null>(null);

  const handleBuka = (item: MateriItem) => {
    if (!item.fileUrl) return;

    if (item.format === "Video") {
      setVideoPlaying(item);
      return;
    }

    const link = document.createElement("a");
    link.href = item.fileUrl;
    link.download = item.fileName || item.judul;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = materiList.filter((m) =>
    m.judul.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-full px-4 py-2 w-72">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Cari materi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 outline-none text-sm"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500 text-sm">Memuat data...</p>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div key={item._id} className="bg-[#E0F2FE] rounded-xl p-4">
              <div className="mb-2">{FORMAT_ICON[item.format]}</div>
              <p className="text-sm font-semibold text-[#1c3d34]">
                {item.judul}
              </p>
              <p className="text-xs text-gray-500 mb-3">
                {item.format} {item.keterangan ? `- ${item.keterangan}` : ""}
              </p>
              <button
                onClick={() => handleBuka(item)}
                disabled={!item.fileUrl}
                className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium text-[#1c3d34] hover:bg-gray-50 disabled:opacity-50"
              >
                {item.format === "Video" ? (
                  <Play size={14} />
                ) : (
                  <Download size={14} />
                )}
                {item.format === "Video" ? "Putar" : "Unduh"}
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-gray-400 text-sm col-span-3">
              Belum ada materi untuk kelas kamu
            </p>
          )}
        </div>
      )}
      {videoPlaying && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-4 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-[#1c3d34]">
                {videoPlaying.judul}
              </p>
              <button
                onClick={() => setVideoPlaying(null)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
              >
                ✕
              </button>
            </div>
            <video
              src={videoPlaying.fileUrl}
              controls
              autoPlay
              className="w-full rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
