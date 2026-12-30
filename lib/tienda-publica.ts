import "server-only";

import { createClient } from "@/lib/supabase/server";

export type TiendaPublica = {
  id: string;
  nombre: string;
  slug: string;
  estado: "activa";
  whatsapp: string;
};

const SLUG_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function obtenerTiendaPublicaPorSlug(
  slug: string
): Promise<TiendaPublica | null> {
  const slugNormalizado = slug.trim().toLowerCase();

  if (
    !slugNormalizado ||
    slugNormalizado.length > 100 ||
    !SLUG_VALIDO.test(slugNormalizado)
  ) {
    return null;
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tiendas")
    .select("id, nombre, slug, estado")
    .eq("slug", slugNormalizado)
    .eq("estado", "activa")
    .maybeSingle();

  if (error) {
    console.error("[TIENDA PUBLICA]", error);
    throw new Error("No se pudo verificar la tienda.");
  }

  if (!data) {
    return null;
  }

  const { data: configuracionData, error: errorConfiguracion } =
    await supabase
      .from("configuracion_tienda")
      .select("configuracion")
      .eq("tienda_id", data.id)
      .maybeSingle();

  if (errorConfiguracion) {
    console.error("[CONFIGURACION TIENDA PUBLICA]", errorConfiguracion);
    throw new Error("No se pudo cargar la configuración de la tienda.");
  }

  const configuracion = configuracionData?.configuracion as {
    identidad?: {
      nombre?: string;
      whatsapp?: string;
    };
  } | null;

  return {
    id: data.id,
    nombre: configuracion?.identidad?.nombre?.trim() || data.nombre,
    slug: data.slug,
    estado: "activa",
    whatsapp: configuracion?.identidad?.whatsapp?.trim() || "",
  };
}