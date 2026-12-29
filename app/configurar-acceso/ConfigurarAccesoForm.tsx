"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Props = {
  correo: string;
  nombreTienda: string;
  estadoTienda: string;
};

export default function ConfigurarAccesoForm({
  correo,
  nombreTienda,
  estadoTienda,
}: Props) {
  const [contrasena, setContrasena] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [mensajeError, setMensajeError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [completado, setCompletado] = useState(false);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  async function crearAcceso(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensajeError("");

    if (contrasena.length < 8) {
      setMensajeError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (contrasena !== confirmacion) {
      setMensajeError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);

    try {
      const supabase = createClient();

      const { data: sesion, error: errorSesion } =
        await supabase.auth.getUser();

      if (errorSesion || !sesion.user || sesion.user.email !== correo) {
        setMensajeError(
          "La sesión de invitación ya no es válida. Abre nuevamente el enlace que recibiste."
        );
        return;
      }

      const { error: errorActualizacion } =
        await supabase.auth.updateUser({
          password: contrasena,
        });

      if (errorActualizacion) {
        console.error("[CREAR ACCESO]", errorActualizacion.message);

        setMensajeError(
          "No se pudo crear tu contraseña. Inténtalo nuevamente."
        );
        return;
      }

      setContrasena("");
      setConfirmacion("");

      const { error: errorCierre } =
        await supabase.auth.signOut();

      if (errorCierre) {
        console.error(
          "[CIERRE DE SESION]",
          errorCierre.message
        );
      }

      setCompletado(true);

    } catch (errorDesconocido) {
      console.error("[CREAR ACCESO]", errorDesconocido);

      setMensajeError(
        "Ocurrió un problema inesperado. Inténtalo nuevamente."
      );

    } finally {
      setCargando(false);
    }
  }
  if (completado) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] px-5 py-10">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
          <div className="mb-8 text-center">
            <p className="text-5xl">✓</p>
            <h1 className="mt-4 font-serif text-3xl font-bold text-[#405C46]">
              ¡Ya estás registrado!
            </h1>
            <p className="mt-4 text-sm leading-6 text-gray-600">
              Tu cuenta se creó correctamente para {nombreTienda}.
            </p>
          </div>

          {estadoTienda === "pendiente" && (
            <p className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              Tu tienda está pendiente de activación por parte del propietario
              de Tiendas Virtuales. Podrás ingresar a administrar tu tienda
              cuando sea activada.
            </p>
          )}

          {estadoTienda === "activa" && (
            <p className="rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800">
              Tu tienda ya está activa. Puedes iniciar sesión con tu correo y
              la contraseña que acabas de crear.
            </p>
          )}

          {estadoTienda === "suspendida" && (
            <p className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              Tu cuenta está creada, pero tu tienda se encuentra suspendida.
              Contacta al propietario de Tiendas Virtuales.
            </p>
          )}

          <Link
            href="/login"
            className="mt-6 block w-full rounded-xl bg-[#405C46] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#314936]"
          >
            Ir al inicio de sesión
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <p className="text-4xl">🌷</p>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#405C46]">
            Configura tu acceso
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            Estás configurando el acceso administrativo de {nombreTienda}.
            Crea una contraseña personal para tu cuenta.
          </p>
        </div>

        <form onSubmit={crearAcceso} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>
            <input
              type="email"
              value={correo}
              readOnly
              className="w-full rounded-xl border border-gray-300 bg-gray-100 px-4 py-3 text-gray-600"
            />
          </div>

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
                onChange={(event) => setContrasena(event.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-gray-900 outline-none focus:border-[#405C46]"
              />
              <button
                type="button"
                onClick={() => setMostrarContrasena(!mostrarContrasena)}
                aria-label={
                  mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm text-gray-600 hover:bg-gray-100"
              >
                {mostrarContrasena ? "Ocultar" : "Ver"}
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
                onChange={(event) => setConfirmacion(event.target.value)}
                placeholder="Repite tu contraseña"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-gray-900 outline-none focus:border-[#405C46]"
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)}
                aria-label={
                  mostrarConfirmacion ? "Ocultar confirmación" : "Mostrar confirmación"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm text-gray-600 hover:bg-gray-100"
              >
                {mostrarConfirmacion ? "Ocultar" : "Ver"}
              </button>
            </div>
          </div>

          {mensajeError && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {mensajeError}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-xl bg-[#405C46] px-5 py-3 font-semibold text-white transition hover:bg-[#314936] disabled:opacity-60"
          >
            {cargando ? "Creando tu acceso..." : "Crear mi acceso"}
          </button>
        </form>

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

