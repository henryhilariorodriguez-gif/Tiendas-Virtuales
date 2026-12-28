import "server-only";

import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient as createServerClient } from "@/lib/supabase/server";

const ESTADOS_PERMITIDOS = [
  "pendiente",
  "confirmado",
  "preparando",
  "listo",
  "enviado",
  "entregado",
  "cancelado",
] as const;

type EstadoPedido = (typeof ESTADOS_PERMITIDOS)[number];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function obtenerClienteAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.SUPABASE_SECRET_KEY;

  if (!url || !clave) return null;

  return createSupabaseAdmin(url, clave, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

async function obtenerTiendaAdministrador(): Promise<string | null> {
  const supabase = await createServerClient();

  const {
    data: { user },
    error: errorAuth,
  } = await supabase.auth.getUser();

  if (errorAuth || !user) return null;

  const { data: perfil, error: errorPerfil } = await supabase
    .from("perfiles")
    .select("rol, activo, tienda_id")
    .eq("id", user.id)
    .maybeSingle();

  if (
    errorPerfil ||
    !perfil ||
    !perfil.activo ||
    perfil.rol !== "administrador_tienda" ||
    !perfil.tienda_id
  ) {
    return null;
  }

  const { data: tienda, error: errorTienda } = await supabase
    .from("tiendas")
    .select("estado")
    .eq("id", perfil.tienda_id)
    .maybeSingle();

  if (errorTienda || !tienda || tienda.estado !== "activa") {
    return null;
  }

  return perfil.tienda_id;
}

export async function GET() {
  try {
    const tiendaId = await obtenerTiendaAdministrador();

    if (!tiendaId) {
      return NextResponse.json(
        { error: "No tienes autorización para consultar estos pedidos." },
        { status: 403 }
      );
    }

    const supabaseAdmin = obtenerClienteAdmin();

    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "No está configurada la conexión segura." },
        { status: 500 }
      );
    }

    const { data: pedidos, error: errorPedidos } = await supabaseAdmin
      .from("pedidos")
      .select("*")
      .eq("tienda_id", tiendaId)
      .order("created_at", { ascending: false })
      .limit(100);

    if (errorPedidos) {
      console.error("Error consultando pedidos:", errorPedidos);

      return NextResponse.json(
        { error: "No se pudieron consultar los pedidos." },
        { status: 500 }
      );
    }

    if (!pedidos || pedidos.length === 0) {
      return NextResponse.json({ pedidos: [] });
    }

    const pedidoIds = pedidos.map((pedido) => pedido.id);

    const { data: detalles, error: errorDetalles } = await supabaseAdmin
      .from("pedido_detalles")
      .select("*")
      .eq("tienda_id", tiendaId)
      .in("pedido_id", pedidoIds);

    if (errorDetalles) {
      console.error("Error consultando detalles:", errorDetalles);

      return NextResponse.json(
        { error: "No se pudieron recuperar los productos de los pedidos." },
        { status: 500 }
      );
    }

    const detalleIds = (detalles ?? []).map((detalle) => detalle.id);

    let arreglos: Record<string, unknown>[] = [];

    if (detalleIds.length > 0) {
      const { data, error: errorArreglos } = await supabaseAdmin
        .from("pedido_detalle_arreglos")
        .select("*")
        .eq("tienda_id", tiendaId)
        .in("pedido_detalle_id", detalleIds);

      if (errorArreglos) {
        console.error("Error consultando personalizaciones:", errorArreglos);

        return NextResponse.json(
          { error: "No se pudieron recuperar las personalizaciones." },
          { status: 500 }
        );
      }

      arreglos = (data ?? []) as Record<string, unknown>[];
    }

    const pedidosCompletos = pedidos.map((pedido) => ({
      ...pedido,
      detalles: (detalles ?? [])
        .filter((detalle) => detalle.pedido_id === pedido.id)
        .map((detalle) => ({
          ...detalle,
          arreglos: arreglos.filter(
            (arreglo) => arreglo.pedido_detalle_id === detalle.id
          ),
        })),
    }));

    return NextResponse.json({ pedidos: pedidosCompletos });
  } catch (error) {
    console.error("Error en consulta administrativa de pedidos:", error);

    return NextResponse.json(
      { error: "Ocurrió un error al consultar los pedidos." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const tiendaId = await obtenerTiendaAdministrador();

    if (!tiendaId) {
      return NextResponse.json(
        { error: "No tienes autorización para modificar pedidos." },
        { status: 403 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "La solicitud no es válida." },
        { status: 400 }
      );
    }

    const datos = body as Record<string, unknown>;
    const pedidoId = datos.pedidoId;
    const estado = datos.estado;

    if (
      typeof pedidoId !== "string" ||
      !UUID_REGEX.test(pedidoId) ||
      typeof estado !== "string" ||
      !ESTADOS_PERMITIDOS.includes(estado as EstadoPedido)
    ) {
      return NextResponse.json(
        { error: "El pedido o el estado indicado no son válidos." },
        { status: 400 }
      );
    }

    const supabaseAdmin = obtenerClienteAdmin();

    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "No está configurada la conexión segura." },
        { status: 500 }
      );
    }

    const { data: pedido, error } = await supabaseAdmin
      .from("pedidos")
      .update({
        estado,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pedidoId)
      .eq("tienda_id", tiendaId)
      .select("id, numero_pedido, estado")
      .maybeSingle();

    if (error) {
      console.error("Error actualizando estado del pedido:", error);

      return NextResponse.json(
        { error: "No se pudo actualizar el estado del pedido." },
        { status: 500 }
      );
    }

    if (!pedido) {
      return NextResponse.json(
        { error: "No se encontró el pedido autorizado." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      pedido,
    });
  } catch (error) {
    console.error("Error en actualización de pedido:", error);

    return NextResponse.json(
      { error: "Ocurrió un error al actualizar el pedido." },
      { status: 500 }
    );
  }
}
