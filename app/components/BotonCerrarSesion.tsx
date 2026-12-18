
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function BotonCerrarSesion() {
  const [cargando, setCargando] = useState(false);
  const router = useRouter();

  async function cerrarSesion() {
    setCargando(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setCargando(false);
      alert("No se pudo cerrar la sesión. Inténtalo nuevamente.");
      return;
    }

    router.replace("/login?limpiar=1");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={cerrarSesion}
      disabled={cargando}
      className="rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {cargando ? "Cerrando sesión..." : "Cerrar sesión"}
    </button>
  );
}
