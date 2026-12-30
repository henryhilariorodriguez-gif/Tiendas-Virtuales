"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCarrito } from "../../context/CarritoProvider";



type DatosEntrega = {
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

export default function CheckoutPage() {
  const {
    articulos,
    cantidadTotal,
    subtotal,
    vaciarCarrito,
    slug,
    whatsapp,
    nombreTienda,
  } = useCarrito();

  const [procesando, setProcesando] = useState(false);
  const [claveIdempotencia, setClaveIdempotencia] = useState<string | null>(null);

  const [datos, setDatos] = useState<DatosEntrega>({
    nombre: "",
    telefono: "",
    departamento: "",
    provincia: "",
    distrito: "",
    direccion: "",
    referencia: "",
    fecha: "",
    horario: "",
  });

  const formatoPrecio = (precio: number) =>
    `S/ ${precio.toFixed(2)}`;

  const actualizar = (campo: keyof DatosEntrega, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }));
  };

  
  const confirmarPedido = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (procesando) return;

    const camposObligatorios = [
      datos.nombre,
      datos.telefono,
      datos.departamento,
      datos.provincia,
      datos.distrito,
      datos.direccion,
      datos.referencia,
      datos.fecha,
      datos.horario,
    ];

    if (camposObligatorios.some((campo) => !campo.trim())) {
      alert("Completa todos los datos obligatorios de entrega.");
      return;
    }

    if (!/^[0-9]{9}$/.test(datos.telefono)) {
      alert("El teléfono debe tener exactamente 9 dígitos.");
      return;
    }

    const fechaHoy = new Date(
      Date.now() - new Date().getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    if (datos.fecha < fechaHoy) {
      alert("La fecha de entrega no puede ser anterior al día de hoy.");
      return;
    }

    if (!["Mañana", "Tarde", "Noche"].includes(datos.horario)) {
      alert("Selecciona un horario válido para la entrega.");
      return;
    }

    setProcesando(true);

    const clave = claveIdempotencia ?? crypto.randomUUID();
    setClaveIdempotencia(clave);

    try {
      const respuesta = await fetch("/api/pedidos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          claveIdempotencia: clave,
          slug,
          datos,
          articulos: articulos.map((articulo) => ({
            productoId: articulo.productoId,
            cantidad: articulo.cantidad,
            datosArreglo: articulo.datosArreglo,
          })),
        }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado?.ok) {
        throw new Error(
          resultado?.error || "No se pudo registrar el pedido."
        );
      }

      // Datos recuperados directamente de los detalles guardados.
      type DetallePedido = {
        producto_id: string;
        nombre_producto: string;
        codigo_producto: string;
        precio_unitario: number | string;
        cantidad: number;
        subtotal: number | string;
      };

      const detalles: DetallePedido[] = resultado.detalles ?? [];

      if (detalles.length === 0) {
        throw new Error(
          "El pedido fue registrado, pero no se recuperaron sus productos. Puedes volver a intentar sin generar otro pedido."
        );
      }

      // Agrupamos productos repetidos y recuperamos sus personalizaciones.
      const agrupados = new Map<
        string,
        {
          producto_id: string;
          nombre_producto: string;
          codigo_producto: string;
          precio_unitario: number;
          cantidad: number;
          subtotal: number;
        }
      >();

      for (const detalle of detalles) {
        const existente = agrupados.get(detalle.producto_id);

        if (existente) {
          existente.cantidad += Number(detalle.cantidad);
          existente.subtotal += Number(detalle.subtotal);
        } else {
          agrupados.set(detalle.producto_id, {
            producto_id: detalle.producto_id,
            nombre_producto: detalle.nombre_producto,
            codigo_producto: detalle.codigo_producto,
            precio_unitario: Number(detalle.precio_unitario),
            cantidad: Number(detalle.cantidad),
            subtotal: Number(detalle.subtotal),
          });
        }
      }

      const lineas = Array.from(agrupados.values()).map((detalle) => {
        const personalizaciones = articulos
          .filter(
            (articulo) => articulo.productoId === detalle.producto_id
          )
          .flatMap((articulo) => articulo.datosArreglo);

        const textoPersonalizaciones = personalizaciones
          .map((arreglo, indice) =>
            [
              `  Arreglo ${indice + 1}:`,
              `  Destinatario: ${arreglo.destinatario || "No indicado"}`,
              `  Teléfono: ${arreglo.telefonoDestinatario || "No indicado"}`,
              `  Dedicatoria: ${arreglo.dedicatoria || "Sin dedicatoria"}`,
              `  Remitente: ${
                arreglo.remitenteSecreto
                  ? "Secreto"
                  : arreglo.remitente || "No indicado"
              }`,
            ].join("\n")
          )
          .join("\n");

        return [
          `${detalle.nombre_producto} x ${detalle.cantidad}`,
          `Código: ${detalle.codigo_producto}`,
          `Precio unitario: ${formatoPrecio(detalle.precio_unitario)}`,
          `Subtotal: ${formatoPrecio(detalle.subtotal)}`,
          textoPersonalizaciones,
        ].join("\n");
      });

      const unidadesPedido = detalles.reduce(
        (total: number, detalle: DetallePedido) =>
          total + Number(detalle.cantidad),
        0
      );

      const subtotalPedido = Number(resultado.subtotal);
      const totalPedido = Number(resultado.total);

      const mensaje = [
        `Hola, ${nombreTienda}. Deseo confirmar mi pedido:`,
        "",
        `NÚMERO DE PEDIDO: ${resultado.numeroPedido}`,
        `Estado: Pendiente de confirmación`,
        "",
        "PRODUCTOS",
        "",
        ...lineas,
        "",
        "DATOS DE ENTREGA",
        `Nombre de contacto: ${datos.nombre}`,
        `Teléfono: ${datos.telefono}`,
        `Departamento: ${datos.departamento}`,
        `Provincia: ${datos.provincia}`,
        `Distrito: ${datos.distrito}`,
        `Dirección: ${datos.direccion}`,
        `Referencia: ${datos.referencia || "Sin referencia"}`,
        `Fecha preferida: ${datos.fecha}`,
        `Horario preferido: ${datos.horario}`,
        "",
        `Unidades: ${unidadesPedido}`,
        `Subtotal: ${formatoPrecio(subtotalPedido)}`,
        "Delivery: Por confirmar",
        `Total provisional: ${formatoPrecio(totalPedido)}`,
        "",
        "Quedo atento(a) a la confirmación del costo de entrega.",
      ].join("\n");

      // El pedido ya está confirmado en Supabase.
      // Ahora podemos vaciar el carrito y abrir WhatsApp.
      vaciarCarrito();
      setClaveIdempotencia(null);

      window.location.href =
        `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(mensaje)}`;

    } catch (error) {
      console.error("Error al confirmar pedido:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al registrar el pedido. Intenta nuevamente."
      );
    } finally {
      setProcesando(false);
    }
  };


  if (articulos.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F9F5EF] px-5">
        <section className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#405C46]">
            Tu carrito está vacío
          </h1>
          <p className="mt-3 text-sm text-[#796B6D]">
            Agrega productos antes de continuar con tu compra.
          </p>
          <Link
            href={`/${slug}/catalogo`}
            className="mt-6 inline-flex rounded-full bg-[#405C46] px-7 py-3 font-semibold text-white"
          >
            Explorar catálogo
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F9F5EF]">
      <div className="mx-auto max-w-5xl px-5 py-10 md:px-8">

        <Link
          href={`/${slug}/carrito`}
          className="text-sm font-medium text-[#A66B79] hover:underline"
        >
          ← Volver al carrito
        </Link>

        <h1 className="mt-5 font-serif text-3xl font-semibold text-[#405C46] md:text-4xl">
          Finalizar compra
        </h1>

        <p className="mt-2 text-sm text-[#796B6D]">
          Completa los datos para coordinar la entrega de tu pedido.
        </p>

        <form
          onSubmit={confirmarPedido}
          className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]"
        >
          <section className="space-y-7">

            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="font-serif text-xl font-semibold text-[#405C46]">
                Datos de contacto
              </h2>

              <p className="mt-1 text-sm text-[#927A75]">
                ¿Con quién coordinaremos la entrega?
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-sm text-[#405C46] sm:col-span-2">
                  Nombre completo
                  <input
                    required
                    value={datos.nombre}
                    onChange={(e) => actualizar("nombre", e.target.value)}
                    placeholder="Nombre de quien realiza el pedido"
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>

                <label className="text-sm text-[#405C46] sm:col-span-2">
                  Teléfono de contacto
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{9}"
                    maxLength={9}
                    value={datos.telefono}
                    onChange={(e) =>
                      actualizar("telefono", e.target.value.replace(/\D/g, "").slice(0, 9))
                    }
                    placeholder="Ej. 997013430"
                    title="Ingresa un teléfono peruano de 9 dígitos"
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="font-serif text-xl font-semibold text-[#405C46]">
                Dirección de entrega
              </h2>

              <p className="mt-1 text-sm text-[#927A75]">
                Indica dónde debemos entregar tu pedido.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-sm text-[#405C46]">
                  Departamento
                  <input
                    required
                    value={datos.departamento}
                    onChange={(e) => actualizar("departamento", e.target.value)}
                    placeholder="Ej. Lima"
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>

                <label className="text-sm text-[#405C46]">
                  Provincia
                  <input
                    required
                    value={datos.provincia}
                    onChange={(e) => actualizar("provincia", e.target.value)}
                    placeholder="Ej. Lima"
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>

                <label className="text-sm text-[#405C46] sm:col-span-2">
                  Distrito
                  <input
                    required
                    value={datos.distrito}
                    onChange={(e) => actualizar("distrito", e.target.value)}
                    placeholder="Ej. Miraflores"
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>

                <label className="text-sm text-[#405C46] sm:col-span-2">
                  Dirección exacta
                  <input
                    required
                    value={datos.direccion}
                    onChange={(e) => actualizar("direccion", e.target.value)}
                    placeholder="Avenida, calle, número, interior..."
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>

                <label className="text-sm text-[#405C46] sm:col-span-2">
                  Referencia para llegar
                  <textarea
                    required
                    value={datos.referencia}
                    onChange={(e) => actualizar("referencia", e.target.value)}
                    rows={3}
                    placeholder="Urbanización, edificio, piso, color de fachada..."
                    className="mt-2 w-full resize-y rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="font-serif text-xl font-semibold text-[#405C46]">
                Programación de entrega
              </h2>

              <p className="mt-1 text-sm text-[#927A75]">
                Podemos coordinar estos detalles al confirmar tu pedido.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-sm text-[#405C46]">
                  Fecha preferida
                  <input
                    required
                    type="date"
                    value={datos.fecha}
                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)}
                    onChange={(e) => actualizar("fecha", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  />
                </label>

                <label className="text-sm text-[#405C46]">
                  Horario preferido
                  <select
                    required
                    value={datos.horario}
                    onChange={(e) => actualizar("horario", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                   >
                    <option value="" disabled>Selecciona un horario</option>
                    <option value="Mañana">Mañana</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noche">Noche</option>
                  </select>
                </label>
              </div>
            </div>

          </section>

          <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="font-serif text-xl font-semibold text-[#405C46]">
              Resumen de compra
            </h2>

            <div className="mt-5 space-y-4">
              {articulos.map((articulo) => (
                <div
                  key={articulo.clave}
                  className="flex justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="text-[#796B6D]">
                      {articulo.nombre} × {articulo.cantidad}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#71856F]">
                      Código: {articulo.codigo_producto}
                    </p>
                  </div>
                  <span className="shrink-0 font-medium text-[#405C46]">
                    {formatoPrecio(articulo.precio * articulo.cantidad)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-[#EEE7DF] pt-5">
              <div className="flex justify-between text-sm text-[#796B6D]">
                <span>Unidades</span>
                <span>{cantidadTotal}</span>
              </div>

              <div className="mt-3 flex justify-between text-sm text-[#796B6D]">
                <span>Subtotal</span>
                <span>{formatoPrecio(subtotal)}</span>
              </div>

              <div className="mt-3 flex justify-between text-sm text-[#796B6D]">
                <span>Delivery</span>
                <span>Por confirmar</span>
              </div>

              <div className="my-5 border-t border-[#EEE7DF]" />

              <div className="flex justify-between">
                <span className="font-semibold text-[#405C46]">
                  Total provisional
                </span>
                <span className="text-xl font-bold text-[#405C46]">
                  {formatoPrecio(subtotal)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-[#927A75]">
              El costo de delivery se confirmará según la zona de entrega.
            </p>

            <button
              type="submit"
              disabled={procesando}
              className="mt-7 w-full rounded-full bg-[#405C46] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#314936] disabled:cursor-not-allowed disabled:opacity-60"
              >
              {procesando
                ? "Registrando tu pedido..."
                : "Confirmar pedido por WhatsApp"}
            </button>

            <Link
              href={`/${slug}/carrito`}
              className="mt-4 block text-center text-sm text-[#A66B79] hover:underline"
            >
              Volver a modificar mi carrito
            </Link>
          </aside>
        </form>
      </div>
    </main>
  );
}
