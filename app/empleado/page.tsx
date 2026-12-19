

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BotonCerrarSesion from "@/app/components/BotonCerrarSesion";

export const instant = false;

export default async function EmpleadoPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("perfiles")
    .select("rol, activo, tienda_id")
    .eq("id", user.id)
    .maybeSingle();

  if (perfilError || !perfil || !perfil.activo) {
    redirect("/login");
  }

  if (perfil.rol === "propietario_plataforma") {
    redirect("/superadmin");
  }

  if (perfil.rol === "administrador_tienda") {
    redirect("/admin");
  }

  if (perfil.rol !== "empleado" || !perfil.tienda_id) {
    redirect("/login");
  }

  const { data: tienda, error: tiendaError } = await supabase
    .from("tiendas")
    .select("estado")
    .eq("id", perfil.tienda_id)
    .maybeSingle();

  if (tiendaError || !tienda || tienda.estado !== "activa") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-[#405C46]">
            Tienda no disponible
          </h1>
          <p className="mt-3 text-gray-600">
            La tienda todavía no está activa. Consulta con el administrador.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F9F5EF] p-6">
      <div className="mx-auto max-w-5xl">
        <header className="rounded-2xl bg-white p-8 shadow-sm">
          <p className="text-3xl">🌷</p>
          <h1 className="mt-3 text-3xl font-bold text-[#405C46]">
            Panel del empleado
          </h1>
          <p className="mt-2 text-gray-600">
            Bienvenido. Has ingresado con permisos de empleado.
          </p>
          <span className="mt-5 inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800">
            Cuenta activa
          </span>
          <div className="mt-6">
           <BotonCerrarSesion />
          </div>
        </header>

        <section className="mt-6 rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-[#405C46]">
            Área de trabajo
          </h2>
          <p className="mt-3 text-gray-600">
            Este espacio estará destinado a las funciones autorizadas para los
            empleados de la tienda.
          </p>
        </section>

        <div className="mt-6">
          <a
            href="/"
            className="font-medium text-[#405C46] hover:underline"
          >
            ← Volver a la tienda
          </a>
        </div>
      </div>
    </main>
  );
}
