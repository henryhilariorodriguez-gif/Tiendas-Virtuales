
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  
 useEffect(() => {
  const parametros = new URLSearchParams(window.location.search);

  if (parametros.get("limpiar") === "1") {
    setCorreo("");
    setContrasena("");
    setMostrarContrasena(false);
    setError("");
    setCargando(false);

    window.history.replaceState(null, "", "/login");
  }
 }, []);


  async function iniciarSesion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCargando(true);

    const supabase = createClient();

    try {
      const { error: errorAcceso } = await supabase.auth.signInWithPassword({
        email: correo.trim(),
        password: contrasena,
      });

      if (errorAcceso) {
        throw new Error(errorAcceso.message);
      }

      const {
        data: { user },
        error: errorUsuario,
      } = await supabase.auth.getUser();

      if (errorUsuario || !user) {
        await supabase.auth.signOut();
        throw new Error("No pudimos identificar tu cuenta. Intenta nuevamente.");
      }

      const { data: perfil, error: errorPerfil } = await supabase
        .from("perfiles")
        .select("rol, activo, tienda_id")
        .eq("id", user.id)
        .maybeSingle();

      if (errorPerfil) {
        await supabase.auth.signOut();
        throw new Error("No pudimos verificar los permisos de tu cuenta.");
      }

      if (!perfil || !perfil.activo) {
        await supabase.auth.signOut();
        throw new Error("Tu cuenta no tiene un perfil activo. Consulta con el propietario de la plataforma.");
      }

      let destino = "";

      if (perfil.rol === "propietario_plataforma") {
        destino = "/superadmin";
      } else if (
        perfil.rol === "administrador_tienda" &&
        perfil.tienda_id
      ) {
        destino = "/admin";
      } else if (
        perfil.rol === "empleado" &&
        perfil.tienda_id
      ) {
        destino = "/empleado";
      } else {
        await supabase.auth.signOut();
        throw new Error("Tu cuenta no tiene un rol o una tienda correctamente asignados.");
      }

      router.replace(destino);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Intenta nuevamente."
      );
      setCargando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] px-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <p className="text-4xl">🌷</p>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#405C46]">
            Florería Ángela
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Acceso administrativo
          </p>
        </div>

        <form onSubmit={iniciarSesion} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 caret-gray-900 outline-none focus:border-[#405C46]"
              placeholder="correo@ejemplo.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Contraseña
            </label>

            <div className="relative">
              <input
                type={mostrarContrasena ? "text" : "password"}
                required
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-gray-900 caret-gray-900 outline-none focus:border-[#405C46]"
                placeholder="Tu contraseña"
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

            <div className="mt-2 text-right">
              <Link
                href="/recuperar-contrasena"
                className="text-sm font-medium text-[#405C46] hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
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
            {cargando ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-[#405C46] hover:underline">
            ← Volver a la tienda
          </Link>
        </div>
      </div>
    </main>
  );
}


