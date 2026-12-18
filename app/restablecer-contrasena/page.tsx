
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function RestablecerContrasenaPage() {
  const [contrasena, setContrasena] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [validando, setValidando] = useState(true);
  const [sesionValida, setSesionValida] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    async function comprobarSesion() {
      const supabase = createClient();

      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        setError(
          "El enlace no es válido o ha vencido. Solicita uno nuevo para recuperar tu contraseña."
        );
        setSesionValida(false);
      } else {
        setSesionValida(true);
      }

      setValidando(false);
    }

    comprobarSesion();
  }, []);

  async function guardarContrasena(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setMensaje("");

    if (contrasena !== confirmacion) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (contrasena.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setCargando(true);

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password: contrasena,
    });

    if (error) {
      setError(
        "No se pudo actualizar la contraseña. Solicita un nuevo enlace e inténtalo otra vez."
      );
      setCargando(false);
      return;
    }

    await supabase.auth.signOut();

    setContrasena("");
    setConfirmacion("");
    setSesionValida(false);
    setMensaje(
      "Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión con tu nueva contraseña."
    );
    setCargando(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] px-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <p className="text-4xl">🌷</p>

          <h1 className="mt-4 font-serif text-3xl font-bold text-[#405C46]">
            Nueva contraseña
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Establece una contraseña nueva para tu cuenta.
          </p>
        </div>

        {validando && (
          <p className="text-center text-sm text-gray-500">
            Verificando el enlace de recuperación...
          </p>
        )}

        {!validando && sesionValida && (
          <form onSubmit={guardarContrasena} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Nueva contraseña
              </label>

              <div className="relative">
                <input
                  type={mostrarContrasena ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-gray-900 caret-gray-900 outline-none focus:border-[#405C46]"
                  placeholder="Mínimo 8 caracteres"
                />

                <button
                  type="button"
                  onClick={() => setMostrarContrasena(!mostrarContrasena)}
                  aria-label={
                    mostrarContrasena
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xl text-gray-600 hover:bg-gray-100"
                >
                  {mostrarContrasena ? "🐵" : "🙈"}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirmar contraseña
              </label>

              <div className="relative">
                <input
                  type={mostrarConfirmacion ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmacion}
                  onChange={(e) => setConfirmacion(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-gray-900 caret-gray-900 outline-none focus:border-[#405C46]"
                  placeholder="Repite la contraseña"
                />

                <button
                  type="button"
                  onClick={() =>
                    setMostrarConfirmacion(!mostrarConfirmacion)
                  }
                  aria-label={
                    mostrarConfirmacion
                      ? "Ocultar confirmación"
                      : "Mostrar confirmación"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xl text-gray-600 hover:bg-gray-100"
                >
                  {mostrarConfirmacion ? "🐵" : "🙈"}
                </button>
              </div>
            </div>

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
              {cargando ? "Guardando..." : "Guardar nueva contraseña"}
            </button>
          </form>
        )}

        {!validando && !sesionValida && error && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {mensaje && (
          <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
            {mensaje}
          </p>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-[#405C46] hover:underline"
          >
            ← Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
