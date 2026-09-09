"use client";

import { X, MessageCircle, Clock } from "lucide-react";

const WA_NUMBER = "6281389573425";
const WA_DISPLAY = "0813-8957-3425";
const JAM_OPERASIONAL = "Senin - Jumat, 07.00 - 15.30 WIB";
const PESAN_WA =
  "Halo admin, saya lupa password akun LMS Fondamic. Mohon bantuannya.";
const LINK_WA =
  "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(PESAN_WA);

export default function ContactAdminModal({
  onClose,
}: {
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-[#1c3d34] mb-1">
          Lupa Password?
        </h2>
        <p className="text-sm text-gray-500 mb-5">
          Hubungi admin sekolah untuk reset password akun kamu.
        </p>

        <div className="flex items-start gap-3 mb-4">
          <div className="bg-green-100 p-2 rounded-lg">
            <MessageCircle size={18} className="text-green-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1c3d34]">
              WhatsApp Operator Sekolah
            </p>
            <p className="text-sm text-gray-600">{WA_DISPLAY}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 mb-6">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Clock size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1c3d34]">
              Jam Operasional
            </p>
            <p className="text-sm text-gray-600">{JAM_OPERASIONAL}</p>
          </div>
        </div>

        <a
          href={LINK_WA}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition"
        >
          <MessageCircle size={18} />
          Chat via WhatsApp
        </a>
      </div>
    </div>
  );
}
