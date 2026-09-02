"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login gagal");
        return;
      }

      if (!data.user) {
        setError("Data pengguna tidak ditemukan");
        return;
      }

      switch (data.user.role) {
        case "ADMIN":
          router.push("/admin");
          break;

        case "GURU":
          router.push("/guru");
          break;

        case "MURID":
          router.push("/murid");
          break;

        case "WAKAKURI":
          router.push("/wakakur");
          break;

        case "KEPSEK":
          router.push("/kepsek");
          break;

        default:
          setError("Role pengguna tidak dikenali");
      }

    } catch (error) {
      console.error("Login error:", error);
      setError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">

      <div className="login-wrapper">

        {/* ==================================================
            LEFT SIDE
        ================================================== */}

        <section className="login-visual">

          {/* Logo / Brand */}

          <div className="visual-header">

            <div className="visual-brand">

              <div className="visual-logo">
                <Image
                  src="/logo-sekola.png"
                  alt="Logo Sekolah"
                  width={48}
                  height={48}
                  priority
                />
              </div>

              <div>
                <h3>LMS Sekolah</h3>

                <span>
                  Learning Management System
                </span>
              </div>

            </div>

          </div>


          {/* Hero */}

          <div className="visual-content">

            <div className="small-label">
              SMART EDUCATION PLATFORM
            </div>

            <h1>
              Belajar.
              <br />

              Berkembang.
              <br />

              <span>Berprestasi.</span>
            </h1>

            <p>
              Satu platform untuk mengelola
              pembelajaran, materi, tugas,
              dan perkembangan siswa.
            </p>

          </div>


          {/* ==================================================
              3D OBJECT
          ================================================== */}

          <div className="scene">

            {/* Back platform */}

            <div className="platform-back"></div>


            {/* Main platform */}

            <div className="platform-main">

              <div className="platform-screen">

                <div className="screen-top">

                  <div className="screen-brand">
                    LMS
                  </div>

                  <div className="screen-menu">
                    •••
                  </div>

                </div>


                <div className="screen-title">
                  Dashboard
                </div>


                <div className="screen-line large"></div>

                <div className="screen-line"></div>

                <div className="screen-line short"></div>


                <div className="screen-cards">

                  <div className="screen-card">
                    <span></span>
                    <b></b>
                  </div>

                  <div className="screen-card">
                    <span></span>
                    <b></b>
                  </div>

                  <div className="screen-card">
                    <span></span>
                    <b></b>
                  </div>

                </div>

              </div>

            </div>


            {/* Floating Card 1 */}

            <div className="floating-card floating-card-one">

              <div className="floating-icon">
                ✓
              </div>

              <div>
                <strong>Materi</strong>
                <small>Terbaru</small>
              </div>

            </div>


            {/* Floating Card 2 */}

            <div className="floating-card floating-card-two">

              <div className="floating-icon">
                ★
              </div>

              <div>
                <strong>Progress</strong>
                <small>Belajar</small>
              </div>

            </div>


            {/* Orb */}

            <div className="floating-orb"></div>

          </div>


          {/* Footer */}

          <div className="visual-footer">
            © 2026 LMS Sekolah
          </div>

        </section>


        {/* ==================================================
            RIGHT SIDE
        ================================================== */}

        <section className="login-section">

          <div className="login-form">


            {/* ==================================================
                LOGO CENTER
            ================================================== */}

            <div className="login-logo">

              <Image
                src="/logo-sekola.png"
                alt="Logo Sekolah"
                width={76}
                height={76}
                priority
              />

            </div>


            {/* ==================================================
                HEADING
            ================================================== */}

            <div className="login-heading">

              <span className="login-label">
                LOGIN
              </span>

              <h2>
                Selamat datang
              </h2>

              <p>
                Masuk untuk melanjutkan ke LMS Sekolah.
              </p>

            </div>


            {/* ==================================================
                FORM
            ================================================== */}

            <form onSubmit={handleLogin}>


              {/* EMAIL */}

              <div className="field">

                <label htmlFor="email">
                  Email
                </label>

                <div className="input-box">

                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >

                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                    />

                    <path d="m3 7 9 6 9-6" />

                  </svg>


                  <input
                    id="email"
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    required
                  />

                </div>

              </div>


              {/* PASSWORD */}

              <div className="field">

                <div className="label-row">

                  <label htmlFor="password">
                    Password
                  </label>

                  <button
                    type="button"
                    className="forgot"
                    onClick={() =>
                      alert(
                        "Silakan hubungi administrator sekolah."
                      )
                    }
                  >
                    Lupa password?
                  </button>

                </div>


                <div className="input-box">

                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >

                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="11"
                      rx="2"
                    />

                    <path
                      d="M8 10V7a4 4 0 0 1 8 0v3"
                    />

                  </svg>


                  <input
                    id="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    required
                  />


                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >

                    {showPassword
                      ? "Sembunyikan"
                      : "Lihat"}

                  </button>

                </div>

              </div>


              {/* ERROR */}

              {error && (

                <div className="login-error">

                  <span>!</span>

                  {error}

                </div>

              )}


              {/* LOGIN BUTTON */}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk
                    <span className="button-arrow">
                      →
                    </span>
                  </>
                )}

              </button>

            </form>


            {/* ==================================================
                SECURITY
            ================================================== */}

            <div className="security">

              <span className="security-dot"></span>

              Sistem LMS Sekolah

              <span className="security-separator">
                •
              </span>

              Secure Login

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}