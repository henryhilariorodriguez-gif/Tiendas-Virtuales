"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function RecuperarContrasenaPage() {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviarEnlace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMensaje("");
    setError("");
    setCargando(true);

    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(correo, {
      redirectTo: `${window.location.origin}/restablecer-contrasena`,
    });

    if (error) {
      setError("No se pudo enviar el correo. Inténtalo nuevamente.");
    } else {
      setMensaje(
        "Si el correo está registrado, recibirás un enlace para recuperar tu contraseña. Revisa también la carpeta de spam."
      );
    }

    setCargando(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] px-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <p className="text-4xl">🌷</p>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#405C46]">
            Recuperar contraseña
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Escribe el correo electrónico asociado a tu cuenta. Te enviaremos
            un enlace para establecer una contraseña nueva.
          </p>
        </div>

        <form onSubmit={enviarEnlace} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#405C46]"
              placeholder="correo@ejemplo.com"
            />
          </div>

          {mensaje && (
            <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
              {mensaje}
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-xl bg-[#405C46] px-5 py-3 font-semibold text-white transition hover:bg-[#314936] disabled:opacity-60"
          >
            {cargando ? "Enviando..." : "Enviar enlace de recuperación"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/login" className="text-sm text-[#405C46] hover:underline">
            ← Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
