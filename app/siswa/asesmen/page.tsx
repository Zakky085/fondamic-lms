"use client";

export default function SiswaAsesmenPage() {
  return (
    <main
      className="min-h-screen p-6"
      style={{
        backgroundColor: "var(--main-bg)",
        color: "var(--text-main)",
      }}
    >
      <div
        className="max-w-5xl mx-auto rounded-2xl p-6 border"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--border-color)",
        }}
      >
        <h1 className="text-xl font-bold" style={{ color: "var(--primary)" }}>
          Asesmen Siswa
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Daftar kuis, ujian, dan tugas yang tersedia.
        </p>
      </div>
    </main>
  );
}