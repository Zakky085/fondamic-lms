import Link from "next/link";

export default function LandingPage() {
  return (
    <main
      id="home"
      className="min-h-screen bg-[#F4F6F9] text-[#1E293B] flex flex-col justify-between scroll-smooth"
    >
      {/* Header / Topbar */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E2E8F0] bg-[#FBFBFD]/95 backdrop-blur-xs">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#home"
            className="font-bold text-base tracking-tight text-[#2F4B75]"
          >
            Fondamic LMS
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-[#475569]">
            <a
              href="#home"
              className="hover:text-[#2F4B75] transition"
            >
              Home
            </a>
            <a
              href="#peran-fitur"
              className="hover:text-[#2F4B75] transition"
            >
              Peran &amp; fitur
            </a>
            <a
              href="#cara-pakai"
              className="hover:text-[#2F4B75] transition"
            >
              Cara pakai
            </a>
          </nav>

          <Link
            href="/login"
            className="px-4 py-2 rounded-xl bg-[#2F4B75] hover:bg-[#243B5E] text-[#FBFBFD] text-xs sm:text-sm font-semibold shadow-xs transition"
          >
            Masuk
          </Link>
        </div>
      </header>

      {/* Konten Utama */}
      <div className="flex-1">
        {/* Hero / Home */}
        <section className="max-w-4xl mx-auto px-6 py-16 text-center space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FBFBFD] border border-[#E2E8F0] text-[#2F4B75] text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#E2B94B]" />
            Learning Management System
          </span>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#2F4B75] leading-tight">
            Kelola Pembelajaran, Materi, dan Asesmen dalam Satu Tempat
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#475569] leading-relaxed">
            Platform pembelajaran terintegrasi untuk mendukung aktivitas belajar
            mengajar dan pemantauan akademik secara terstruktur bagi 5 peran di
            lingkungan sekolah.
          </p>

          <div className="pt-2 flex items-center justify-center gap-3">
            <Link
              href="/login"
              className="px-8 py-3 rounded-xl bg-[#2F4B75] hover:bg-[#243B5E] text-[#FBFBFD] text-sm font-semibold shadow-xs transition"
            >
              Masuk
            </Link>
            <a
              href="#cara-pakai"
              className="px-6 py-3 rounded-xl bg-[#FBFBFD] hover:bg-[#EFF3F8] border border-[#E2B94B] text-[#2F4B75] text-sm font-semibold transition"
            >
              Cara pakai
            </a>
          </div>
        </section>

        {/* Peran & Fitur (5 Role) */}
        <section
          id="peran-fitur"
          className="max-w-5xl mx-auto px-6 py-12 space-y-6"
        >
          <div className="text-center space-y-1.5">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#FBFBFD] border border-[#E2E8F0] text-[#2F4B75] text-xs font-semibold">
              Akses Terstruktur • 5 Peran
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#2F4B75]">
              Peran &amp; fitur
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
            {/* Admin */}
            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-1 rounded-full bg-[#E2B94B]" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-base text-[#2F4B75]">Admin</h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#2F4B75]/10 text-[#2F4B75]">
                  CRUD Sistem
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Mengatur seluruh sistem dan melakukan CRUD data pengguna maupun
                role di Fondamic secara menyeluruh.
              </p>
            </div>

            {/* Guru */}
            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-1 rounded-full bg-[#E2B94B]" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-base text-[#2F4B75]">Guru</h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#2F4B75]/10 text-[#2F4B75]">
                  CRUD Asesmen
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Dibekali akses CRUD untuk mengelola tugas, kuis, ujian online,
                serta tugas &amp; proyek bagi siswa.
              </p>
            </div>

            {/* Siswa */}
            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-1 rounded-full bg-[#E2B94B]" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-base text-[#2F4B75]">Siswa</h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#E2B94B]/20 text-[#2F4B75]">
                  Akses Belajar
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Mengerjakan tugas dan asesmen yang diberikan guru serta mengecek
                status maupun hasil tugas.
              </p>
            </div>

            {/* Kurikulum */}
            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-1 rounded-full bg-[#E2B94B]" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-base text-[#2F4B75]">
                  Kurikulum
                </h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#E2B94B]/20 text-[#2F4B75]">
                  View &amp; Generate
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Hanya memiliki akses lihat (view) serta dapat men-generate nilai
                siswa, prospek guru, dan data jurusan.
              </p>
            </div>

            {/* Kepala Sekolah */}
            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-2 md:col-span-2 lg:col-span-2">
              <div className="w-8 h-1 rounded-full bg-[#E2B94B]" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-base text-[#2F4B75]">
                  Kepala Sekolah
                </h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#E2E8F0] text-[#334155]">
                  Read-Only Lengkap
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Hanya memiliki akses lihat (view) yang lebih lengkap dari
                perspektif kepsek untuk pemantauan, tanpa izin mengubah atau
                menyentuh data apa pun.
              </p>
            </div>
          </div>
        </section>

        {/* Cara Pakai */}
        <section
          id="cara-pakai"
          className="max-w-5xl mx-auto px-6 pt-12 pb-20 space-y-6"
        >
          <div className="text-center space-y-1.5">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#FBFBFD] border border-[#E2E8F0] text-[#2F4B75] text-xs font-semibold">
              Langkah Penggunaan
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#2F4B75]">
              Cara pakai
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-1.5">
              <span className="inline-block px-2 py-0.5 rounded-md bg-[#E2B94B]/20 text-xs font-semibold text-[#2F4B75]">
                01 • Masuk Akun
              </span>
              <h3 className="font-semibold text-base text-[#2F4B75]">
                Login Sesuai Peran
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Klik tombol Masuk lalu gunakan akun Admin, Guru, Siswa,
                Kurikulum, atau Kepala Sekolah untuk membuka dashboard masing-masing.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-1.5">
              <span className="inline-block px-2 py-0.5 rounded-md bg-[#E2B94B]/20 text-xs font-semibold text-[#2F4B75]">
                02 • Kelola &amp; Kerjakan
              </span>
              <h3 className="font-semibold text-base text-[#2F4B75]">
                Materi, Kuis, Ujian &amp; Tugas
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Admin mengatur sistem, guru membuat dan mengelola asesmen, lalu
                siswa mengerjakan serta mengecek tugas sesuai kelasnya.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FBFBFD] border border-[#E2E8F0] space-y-1.5">
              <span className="inline-block px-2 py-0.5 rounded-md bg-[#E2B94B]/20 text-xs font-semibold text-[#2F4B75]">
                03 • Evaluasi &amp; Monitoring
              </span>
              <h3 className="font-semibold text-base text-[#2F4B75]">
                Generate &amp; Pantau Laporan
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Kurikulum men-generate nilai dan prospek guru/jurusan, sementara
                Kepala Sekolah memantau keseluruhan data secara read-only.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#FBFBFD] py-5 px-6 text-center text-xs text-[#64748B]">
        &copy; Fondamic 2026 - Muhammad Zakky.
      </footer>
    </main>
  );
}