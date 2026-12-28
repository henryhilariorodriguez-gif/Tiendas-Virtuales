import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConfigurarAccesoForm from "./ConfigurarAccesoForm";

export const instant = false;

export default async function ConfigurarAccesoPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email) {
    redirect("/login?error=invitacion_sesion");
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("perfiles")
    .select("rol, activo, tienda_id")
    .eq("id", user.id)
    .maybeSingle();

  if (
    perfilError ||
    !perfil ||
    perfil.rol !== "administrador_tienda" ||
    !perfil.activo ||
    !perfil.tienda_id
  ) {
    redirect("/login?error=acceso_no_valido");
  }

  const { data: tienda, error: tiendaError } = await supabase
    .from("tiendas")
    .select("nombre, estado")
    .eq("id", perfil.tienda_id)
    .maybeSingle();

  if (tiendaError || !tienda) {
    redirect("/login?error=tienda_no_encontrada");
  }

  return (
    <ConfigurarAccesoForm
      correo={user.email}
      nombreTienda={tienda.nombre}
      estadoTienda={tienda.estado}
    />
  );
}
