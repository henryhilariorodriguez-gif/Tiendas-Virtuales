
import "server-only";

import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { TIENDA_ID } from "@/lib/tienda";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SECRET_KEY
    ) {
      return NextResponse.json(
        { error: "Falta configurar la conexión segura con Supabase." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const {
      claveIdempotencia,
      datos,
      articulos,
    } = body;

    if (
      typeof claveIdempotencia !== "string" ||
      !UUID_REGEX.test(claveIdempotencia)
    ) {
      return NextResponse.json(
        { error: "La solicitud del pedido no es válida." },
        { status: 400 }
      );
    }

    if (
      !datos ||
      !Array.isArray(articulos) ||
      articulos.length === 0 ||
      articulos.length > 50
    ) {
      return NextResponse.json(
        { error: "Los datos del pedido están incompletos." },
        { status: 400 }
      );
    }

    const items = articulos.map((articulo: any) => {
      if (
        !UUID_REGEX.test(String(articulo.productoId)) ||
        !Number.isInteger(articulo.cantidad) ||
        articulo.cantidad < 1 ||
        articulo.cantidad > 100 ||
        !Array.isArray(articulo.datosArreglo)
      ) {
        throw new Error("Hay un producto con datos inválidos.");
      }

      return {
        producto_id: articulo.productoId,
        cantidad: articulo.cantidad,
        datos_arreglo: articulo.datosArreglo.map((arreglo: any) => ({
          destinatario: String(arreglo.destinatario ?? ""),
          telefonoDestinatario: String(
            arreglo.telefonoDestinatario ?? ""
          ),
          dedicatoria: String(arreglo.dedicatoria ?? ""),
          remitente: String(arreglo.remitente ?? ""),
          remitenteSecreto: arreglo.remitenteSecreto === true,
        })),
      };
    });

    const { data: resultado, error } = await supabaseAdmin.rpc(
      "crear_pedido_transaccional",
      {
        p_tienda_id: TIENDA_ID,
        p_clave_idempotencia: claveIdempotencia,
        p_cliente_nombre: String(datos.nombre ?? ""),
        p_cliente_telefono: String(datos.telefono ?? ""),
        p_departamento: String(datos.departamento ?? ""),
        p_provincia: String(datos.provincia ?? ""),
        p_distrito: String(datos.distrito ?? ""),
        p_direccion: String(datos.direccion ?? ""),
        p_referencia: String(datos.referencia ?? ""),
        p_fecha_entrega: datos.fecha,
        p_horario_entrega: datos.horario,
        p_items: items,
      }
    );

    if (error) {
      console.error("Error registrando pedido:", error);

      return NextResponse.json(
        { error: error.message || "No se pudo registrar el pedido." },
        { status: 400 }
      );
    }

    const pedido = resultado as {
      ok: boolean;
      pedido_id: string;
      numero_pedido: number | string;
      unidades: number;
      subtotal: number;
      total: number;
      duplicado: boolean;
    };

    if (!pedido?.ok || !pedido.pedido_id) {
      return NextResponse.json(
        { error: "Supabase no confirmó el registro del pedido." },
        { status: 500 }
      );
    }

    // Recuperamos los detalles reales guardados en Supabase.
    const { data: detalles, error: errorDetalles } =
      await supabaseAdmin
        .from("pedido_detalles")
        .select(
          "producto_id, nombre_producto, codigo_producto, precio_unitario, cantidad, subtotal"
        )
        .eq("pedido_id", pedido.pedido_id)
        .eq("tienda_id", TIENDA_ID);

    if (errorDetalles) {
      console.error("Error consultando detalles del pedido:", errorDetalles);

      return NextResponse.json(
        {
          error:
            "El pedido se registró, pero no pudimos recuperar su detalle. Puedes volver a intentar sin generar otro pedido.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      pedidoId: pedido.pedido_id,
      numeroPedido: pedido.numero_pedido,
      unidades: pedido.unidades,
      subtotal: Number(pedido.subtotal),
      total: Number(pedido.total),
      duplicado: pedido.duplicado,
      detalles: detalles ?? [],
    });
  } catch (error) {
    console.error("Error en API de pedidos:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Ocurrió un error al procesar el pedido.",
      },
      { status: 400 }
    );
  }
}
