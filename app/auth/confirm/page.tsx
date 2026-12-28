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
      const consulta = new URLSearchParams(
        window.location.search
      );

      const fragmento = new URLSearchParams(
        window.location.hash.substring(1)
      );

      const errorDescripcion =
        consulta.get("error_description") ||
        fragmento.get("error_description");

      const codigoError =
        consulta.get("error") ||
        fragmento.get("error");

      if (errorDescripcion || codigoError) {
        setMensaje(
          "El enlace de invitación no pudo validarse. Puede haber vencido o ya haber sido utilizado."
        );
        setError(true);
        return;
      }

      const supabase = createClient();

      const { data, error: errorSesion } =
        await supabase.auth.getSession();

      if (errorSesion || !data.session?.user) {
        console.error(
          "[CONFIRMACION DE INVITACION]",
          errorSesion?.message || "No se encontró una sesión."
        );

        setMensaje(
          "No se pudo validar tu invitación. Abre nuevamente el enlace que recibiste o solicita ayuda al propietario de Tiendas Virtuales."
        );
        setError(true);
        return;
      }

      window.history.replaceState(
        null,
        "",
        window.location.pathname
      );

      router.replace("/configurar-acceso");
      router.refresh();
    }

    confirmar().catch((errorDesconocido) => {
      console.error(
        "[CONFIRMACION DE INVITACION]",
        errorDesconocido
      );

      setMensaje(
        "Ocurrió un problema al verificar tu invitación."
      );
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