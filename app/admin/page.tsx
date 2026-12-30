export const instant = false;

import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminPanel from "./AdminPanel";

export default async function AdminPage() {
    await connection();

  const supabase = await createClient();

  // Comprobar la identidad real del usuario
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Consultar el perfil del usuario autenticado
  const { data: perfil, error: perfilError } = await supabase
    .from("perfiles")
    .select("rol, activo, tienda_id")
    .eq("id", user.id)
    .maybeSingle();

  if (perfilError || !perfil || !perfil.activo) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-[#405C46]">
            Acceso no autorizado
          </h1>
          <p className="mt-4 text-gray-600">
            Tu usuario no tiene un perfil activo habilitado para esta sección.
          </p>
        </div>
      </main>
    );
  }

  // El propietario ingresa directamente al panel global
if (perfil.rol === "propietario_plataforma") {
  redirect("/superadmin");
}

  // Solo el administrador de tienda puede entrar en este panel
  if (perfil.rol !== "administrador_tienda" || !perfil.tienda_id) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-[#405C46]">
            Acceso restringido
          </h1>
          <p className="mt-4 text-gray-600">
            Tu perfil no tiene permisos para administrar esta tienda.
          </p>
        </div>
      </main>
    );
  }

  // Comprobar que la tienda del administrador esté activa
  const { data: tienda, error: tiendaError } = await supabase
    .from("tiendas")
    .select("estado")
    .eq("id", perfil.tienda_id)
    .maybeSingle();

  if (tiendaError || !tienda) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-[#405C46]">
            No se pudo verificar la tienda
          </h1>
          <p className="mt-4 text-gray-600">
            No podemos habilitar el panel en este momento.
          </p>
        </div>
      </main>
    );
  }

  if (tienda.estado !== "activa") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-[#405C46]">
            Tienda pendiente de aprobación
          </h1>
          <p className="mt-4 text-gray-600">
            Tu cuenta está registrada, pero la tienda todavía no ha sido
            habilitada por el propietario de la plataforma.
          </p>
        </div>
      </main>
    );
  }

  return <AdminPanel tiendaId={perfil.tienda_id} />;
}


