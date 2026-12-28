"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ConfirmarInvitacionPage() {
  const router = useRouter();
  const iniciado = useRef(false);
  const [mensaje, setMensaje] = useState(
    "Estamos verificando tu invitación..."
  );
  const [error, setError] = useState(false);

  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;

    async function confirmar() {
      const parametros = new URLSearchParams(
        window.location.hash.substring(1)
      );

      const errorDescripcion = parametros.get("error_description");
      const accessToken = parametros.get("access_token");
      const refreshToken = parametros.get("refresh_token");

      if (errorDescripcion) {
        setMensaje(
          "El enlace de invitación no pudo validarse. Puede haber vencido o ya haber sido utilizado."
        );
        setError(true);
        return;
      }

      if (!accessToken || !refreshToken) {
        setMensaje(
          "No encontramos una sesión válida. Abre nuevamente el enlace de invitación que recibiste."
        );
        setError(true);
        return;
      }

      const supabase = createClient();

      const { error: errorSesion } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (errorSesion) {
        console.error(
          "[CONFIRMACION DE INVITACION]",
          errorSesion.message
        );

        setMensaje(
          "No se pudo validar tu invitación. Inténtalo nuevamente con un enlace válido."
        );
        setError(true);
        return;
      }

      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );

      router.replace("/configurar-acceso");
      router.refresh();
    }

    confirmar().catch((errorDesconocido) => {
      console.error("[CONFIRMACION DE INVITACION]", errorDesconocido);
      setMensaje("Ocurrió un problema al verificar tu invitación.");
      setError(true);
    });
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-lg">
        <p className="text-4xl">🌷</p>

        <h1 className="mt-5 font-serif text-2xl font-bold text-[#405C46]">
          Tiendas Virtuales
        </h1>

        <p className="mt-4 text-sm leading-6 text-gray-600">
          {mensaje}
        </p>

        {error && (
          <Link
            href="/login"
            className="mt-6 block rounded-xl bg-[#405C46] px-5 py-3 font-semibold text-white"
          >
            Ir al inicio de sesión
          </Link>
        )}
      </div>
    </main>
  );
}