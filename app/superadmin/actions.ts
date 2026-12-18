"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function cambiarEstadoTienda(formData: FormData) {
  const tiendaId = String(formData.get("tiendaId") ?? "");
  const nuevoEstado = String(formData.get("estado") ?? "");

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tiendaId) ||
    !["activa", "suspendida"].includes(nuevoEstado)
  ) {
    redirect("/superadmin?resultado=datos_invalidos");
  }

  const supabase = await createClient();

  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("perfiles")
    .select("rol, activo")
    .eq("id", user.id)
    .maybeSingle();

  if (
    perfilError ||
    !perfil ||
    perfil.rol !== "propietario_plataforma" ||
    !perfil.activo
  ) {
    redirect("/superadmin?resultado=sin_permiso");
  }

  const { data, error } = await supabase
    .from("tiendas")
    .update({
      estado: nuevoEstado,
      updated_at: new Date().toISOString(),
    })
    .eq("id", tiendaId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    redirect("/superadmin?resultado=error");
  }

  revalidatePath("/superadmin");
  revalidatePath("/admin");
  revalidatePath("/");

  redirect(
    nuevoEstado === "activa"
      ? "/superadmin?resultado=activada"
      : "/superadmin?resultado=suspendida"
  );
}
