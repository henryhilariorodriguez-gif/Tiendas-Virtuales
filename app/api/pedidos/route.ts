
import "server-only";

import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { obtenerTiendaPublicaPorSlug } from "@/lib/tienda-publica";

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

type DatosArregloEntrada = {
  destinatario: string;
  telefonoDestinatario: string;
  dedicatoria: string;
  remitente: string;
  remitenteSecreto: boolean;
};

type DatosEntregaEntrada = {
  nombre: string;
  telefono: string;
  departamento: string;
  provincia: string;
  distrito: string;
  direccion: string;
  referencia: string;
  fecha: string;
  horario: string;
};

function esTexto(valor: unknown): valor is string {
  return typeof valor === "string";
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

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

    const body: unknown = await request.json();

    if (!esObjeto(body)) {
      return NextResponse.json(
        { error: "La solicitud del pedido no es válida." },
        { status: 500 }
     );
    }

    const claveIdempotencia = body.claveIdempotencia;
    const datos = body.datos;
    const articulos = body.articulos;
    const slug = body.slug;

    if (typeof slug !== "string" || !slug.trim()) {
      return NextResponse.json(
        { error: "No se indicó la tienda del pedido." },
        { status: 400 }
      );
    }

    const tienda = await obtenerTiendaPublicaPorSlug(slug);

    if (!tienda) {
      return NextResponse.json(
        { error: "La tienda no existe o no está activa." },
        { status: 404 }
      );
    }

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
      !esObjeto(datos) ||
      !Array.isArray(articulos) ||
      articulos.length === 0 ||
      articulos.length > 50
    ) {
      return NextResponse.json(
        { error: "Los datos del pedido están incompletos." },
        { status: 400 }
      );
    }

        const camposEntrega = [
      "nombre",
      "telefono",
      "departamento",
      "provincia",
      "distrito",
      "direccion",
      "referencia",
      "fecha",
      "horario",
    ] as const;

    if (!camposEntrega.every((campo) => esTexto(datos[campo]))) {
      return NextResponse.json(
        { error: "Los datos de entrega no tienen un formato válido." },
        { status: 400 }
      );
    }

    const datosEntrega: DatosEntregaEntrada = {
      nombre: datos.nombre as string,
      telefono: datos.telefono as string,
      departamento: datos.departamento as string,
      provincia: datos.provincia as string,
      distrito: datos.distrito as string,
      direccion: datos.direccion as string,
      referencia: datos.referencia as string,
      fecha: datos.fecha as string,
      horario: datos.horario as string,
    };

    const items: {
      producto_id: string;
      cantidad: number;
      datos_arreglo: DatosArregloEntrada[];
    }[] = [];

    for (const articulo of articulos) {
      if (
        !esObjeto(articulo) ||
        typeof articulo.productoId !== "string" ||
        !UUID_REGEX.test(articulo.productoId) ||
        !Number.isInteger(articulo.cantidad) ||
        (articulo.cantidad as number) < 1 ||
        (articulo.cantidad as number) > 100 ||
        !Array.isArray(articulo.datosArreglo) ||
        articulo.datosArreglo.length !== articulo.cantidad
      ) {
        return NextResponse.json(
          { error: "Hay un producto con datos inválidos." },
          { status: 400 }
        );
      }

      const datosArreglo: DatosArregloEntrada[] = [];

      for (const arreglo of articulo.datosArreglo) {
        if (
          !esObjeto(arreglo) ||
          !esTexto(arreglo.destinatario) ||
          !esTexto(arreglo.telefonoDestinatario) ||
          !esTexto(arreglo.dedicatoria) ||
          !esTexto(arreglo.remitente) ||
          typeof arreglo.remitenteSecreto !== "boolean"
        ) {
          return NextResponse.json(
            {
              error:
                "Los datos de personalización de un producto no son válidos.",
            },
            { status: 400 }
          );
        }

        datosArreglo.push({
          destinatario: arreglo.destinatario,
          telefonoDestinatario: arreglo.telefonoDestinatario,
          dedicatoria: arreglo.dedicatoria,
          remitente: arreglo.remitente,
          remitenteSecreto: arreglo.remitenteSecreto,
        });
      }

      items.push({
        producto_id: articulo.productoId,
        cantidad: articulo.cantidad as number,
        datos_arreglo: datosArreglo,
      });
    }

    const { data: resultado, error } = await supabaseAdmin.rpc(
      "crear_pedido_transaccional",
      {
        p_tienda_id: tienda.id,
        p_clave_idempotencia: claveIdempotencia,
        p_cliente_nombre: datosEntrega.nombre,
        p_cliente_telefono: datosEntrega.telefono,
        p_departamento: datosEntrega.departamento,
        p_provincia: datosEntrega.provincia,
        p_distrito: datosEntrega.distrito,
        p_direccion: datosEntrega.direccion,
        p_referencia: datosEntrega.referencia,
        p_fecha_entrega: datosEntrega.fecha,
        p_horario_entrega: datosEntrega.horario,
        p_items: items,
      }
    );

    if (error) {
      console.error("Error registrando pedido:", error);

      return NextResponse.json(
        {
          error:
            "No se pudo registrar el pedido. Verifica los datos e intenta nuevamente.",
        },
        { status: 400 }
      );
    }

    const pedido = resultado as {
        ok: boolean;
        pedido_id: string;
        numero_pedido: number | string;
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
        .eq("tienda_id", tienda.id);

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
    const unidades = (detalles ?? []).reduce(
      (total, detalle) => total + Number(detalle.cantidad),
      0
    );

    return NextResponse.json({
      ok: true,
      pedidoId: pedido.pedido_id,
      numeroPedido: pedido.numero_pedido,
      unidades: unidades,
      subtotal: Number(pedido.subtotal),
      total: Number(pedido.total),
      duplicado: pedido.duplicado,
      detalles: detalles ?? [],
    });
  } catch (error) {
    console.error("Error en API de pedidos:", error);

    return NextResponse.json(
      {
        error: "Ocurrió un error al procesar el pedido.",
      },
      { status: 500 }
   );
  }
}
