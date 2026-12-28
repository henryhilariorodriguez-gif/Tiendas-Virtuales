"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
function obtenerDestinoInvitacion() {
  const origen = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  return `${origen}/auth/confirm?next=/configurar-acceso`;
}

async function verificarPropietario() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: perfil, error } = await supabase
    .from("perfiles")
    .select("rol, activo")
    .eq("id", user.id)
    .maybeSingle();

  if (
    error ||
    !perfil ||
    perfil.rol !== "propietario_plataforma" ||
    !perfil.activo
  ) {
    redirect("/superadmin?resultado=sin_permiso");
  }

  return user;
}

export async function cambiarEstadoTienda(formData: FormData) {
  await verificarPropietario();

  const tiendaId = String(formData.get("tiendaId") ?? "");
  const nuevoEstado = String(formData.get("estado") ?? "");

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tiendaId) ||
    !["activa", "suspendida"].includes(nuevoEstado)
  ) {
    redirect("/superadmin?resultado=datos_invalidos");
  }

  const supabase = await createClient();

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

export async function crearTienda(formData: FormData) {
  await verificarPropietario();

  const nombre = String(formData.get("nombre") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const codigoTienda = String(formData.get("codigoTienda") ?? "")
    .trim()
    .toUpperCase();
  const nombreAdministrador = String(
    formData.get("nombreAdministrador") ?? ""
  ).trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (
    nombre.length < 2 ||
    nombre.length > 100 ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 100 ||
    !/^[A-Z]{2,3}$/.test(codigoTienda) ||
    nombreAdministrador.length < 2 ||
    nombreAdministrador.length > 120 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    redirect("/superadmin?resultado=registro_datos_invalidos");
  }

  const admin = createAdminClient();

  // Crear primero la tienda en estado pendiente.
  const { data: tienda, error: tiendaError } = await admin
    .from("tiendas")
    .insert({
      nombre,
      slug,
      codigo_tienda: codigoTienda,
      estado: "pendiente",
      activo: true,
    })
    .select("id")
    .single();

  if (tiendaError) {
    console.error("[SUPERADMIN CREAR TIENDA]", {
      code: tiendaError.code,
      message: tiendaError.message,
      details: tiendaError.details,
      hint: tiendaError.hint,
    });
  }

  if (tiendaError || !tienda) {
    const mensaje = tiendaError?.code === "23505"
      ? "registro_duplicado"
      : "registro_error";

    redirect(`/superadmin?resultado=${mensaje}`);
  }

  // Invitar al administrador por correo.
  const { data: invitacion, error: invitacionError } =
    await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: obtenerDestinoInvitacion(),
      data: {
        nombre_completo: nombreAdministrador,
        rol: "administrador_tienda",
        tienda_id: tienda.id,
      },
    });

  if (invitacionError || !invitacion.user) {
    await admin.from("tiendas").delete().eq("id", tienda.id);

    const mensaje =
      invitacionError?.code === "email_exists"
        ? "registro_correo_existente"
        : "registro_invitacion_error";

    redirect(`/superadmin?resultado=${mensaje}`);
  }

  // Crear el perfil relacionado con la cuenta Auth.
  const { error: perfilError } = await admin.from("perfiles").insert({
    id: invitacion.user.id,
    tienda_id: tienda.id,
    nombre_completo: nombreAdministrador,
    rol: "administrador_tienda",
    activo: true,
  });

  if (perfilError) {
    console.error("[SUPERADMIN CREAR PERFIL]", {
      code: perfilError.code,
      message: perfilError.message,
      details: perfilError.details,
      hint: perfilError.hint,
    });
    await admin.auth.admin.deleteUser(invitacion.user.id);
    await admin.from("tiendas").delete().eq("id", tienda.id);

    redirect("/superadmin?resultado=registro_perfil_error");
  }

  revalidatePath("/superadmin");
  revalidatePath("/admin");

  redirect("/superadmin?resultado=tienda_creada");
}



// Recuperar el administrador de una tienda que ya existe.
export async function recuperarAdministradorTienda(formData: FormData) {
  await verificarPropietario();

  const tiendaId = String(formData.get("tiendaId") ?? "").trim();
  const nombreAdministrador = String(
    formData.get("nombreAdministrador") ?? ""
  ).trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tiendaId) ||
    nombreAdministrador.length < 2 ||
    nombreAdministrador.length > 120 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    redirect("/superadmin?resultado=recuperacion_datos_invalidos");
  }

  const admin = createAdminClient();

  // Comprobar que la tienda ya existe y sigue pendiente.
  const { data: tienda, error: tiendaError } = await admin
    .from("tiendas")
    .select("id, nombre, estado")
    .eq("id", tiendaId)
    .maybeSingle();

  if (tiendaError || !tienda) {
    console.error("[RECUPERAR ADMINISTRADOR - TIENDA]", tiendaError);
    redirect("/superadmin?resultado=recuperacion_tienda_error");
  }

  if (tienda.estado !== "pendiente") {
    redirect("/superadmin?resultado=recuperacion_tienda_no_pendiente");
  }

  // Comprobar que no tenga ya un administrador.
  const { data: administradorExistente, error: consultaPerfilError } =
    await admin
      .from("perfiles")
      .select("id")
      .eq("tienda_id", tiendaId)
      .eq("rol", "administrador_tienda")
      .limit(1)
      .maybeSingle();

  if (consultaPerfilError) {
    console.error("[RECUPERAR ADMINISTRADOR - CONSULTA]", consultaPerfilError);
    redirect("/superadmin?resultado=recuperacion_consulta_error");
  }

  if (administradorExistente) {
    redirect("/superadmin?resultado=recuperacion_ya_asignado");
  }

  // Buscar si el correo ya tiene una cuenta en Auth.
  let usuarioAuth = null;
  let pagina = 1;
  let continuar = true;

  while (continuar && pagina <= 100) {
    const { data, error } = await admin.auth.admin.listUsers({
      page: pagina,
      perPage: 1000,
    });

    if (error) {
      console.error("[RECUPERAR ADMINISTRADOR - BUSCAR CUENTA]", error);
      redirect("/superadmin?resultado=recuperacion_busqueda_error");
    }

    const encontrado = data.users.find(
      (usuario) => usuario.email?.toLowerCase() === email
    );

    if (encontrado) {
      usuarioAuth = encontrado;
      continuar = false;
    } else if (data.users.length < 1000) {
      continuar = false;
    } else {
      pagina++;
    }
  }

  // Si no existe, enviar invitación al mismo correo.
  if (!usuarioAuth) {
    const { data: invitacion, error: invitacionError } =
      await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: obtenerDestinoInvitacion(),
      data: {
          nombre_completo: nombreAdministrador,
          rol: "administrador_tienda",
          tienda_id: tiendaId,
        },
      });

    if (invitacionError || !invitacion.user) {
      console.error("[RECUPERAR ADMINISTRADOR - INVITACION]", {
        code: invitacionError?.code,
        message: invitacionError?.message,
      });

      redirect("/superadmin?resultado=recuperacion_invitacion_error");
    }

    usuarioAuth = invitacion.user;
  }

  // No apropiarse de una cuenta que ya tenga otro perfil.
  const { data: perfilUsuario, error: perfilUsuarioError } = await admin
    .from("perfiles")
    .select("id, tienda_id, rol")
    .eq("id", usuarioAuth.id)
    .maybeSingle();

  if (perfilUsuarioError) {
    console.error("[RECUPERAR ADMINISTRADOR - PERFIL EXISTENTE]", perfilUsuarioError);
    redirect("/superadmin?resultado=recuperacion_consulta_error");
  }

  if (perfilUsuario) {
    redirect("/superadmin?resultado=recuperacion_cuenta_vinculada");
  }

  // Asociar la cuenta con la tienda existente.
  const { error: nuevoPerfilError } = await admin.from("perfiles").insert({
    id: usuarioAuth.id,
    tienda_id: tiendaId,
    nombre_completo: nombreAdministrador,
    rol: "administrador_tienda",
    activo: true,
  });

  if (nuevoPerfilError) {
    console.error("[RECUPERAR ADMINISTRADOR - INSERTAR PERFIL]", {
      code: nuevoPerfilError.code,
      message: nuevoPerfilError.message,
      details: nuevoPerfilError.details,
      hint: nuevoPerfilError.hint,
    });

    // No borrar la cuenta ni la tienda. Se podrá reintentar.
    redirect("/superadmin?resultado=recuperacion_perfil_error");
  }

  revalidatePath("/superadmin");
  revalidatePath("/admin");

  redirect("/superadmin?resultado=administrador_recuperado");
}

