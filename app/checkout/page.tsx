"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCarrito } from "../context/CarritoProvider";

const WHATSAPP = "51997013430";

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
  const { articulos, cantidadTotal, subtotal } = useCarrito();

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

  const confirmarPedido = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const lineas = articulos.map((articulo) => {
      const personalizaciones = articulo.datosArreglo
        .map((arreglo, indice) =>
          [
            `  Arreglo ${indice + 1}:`,
            `  Destinatario: ${arreglo.destinatario || "No indicado"}`,
            `  Teléfono: ${arreglo.telefonoDestinatario || "No indicado"}`,
            `  Dedicatoria: ${arreglo.dedicatoria || "Sin dedicatoria"}`,
            `  Remitente: ${arreglo.remitenteSecreto ? "Secreto" : arreglo.remitente || "No indicado"}`,
          ].join("\n")
        )
        .join("\n");

      return [
        `${articulo.nombre} x ${articulo.cantidad}`,
        `Precio: ${formatoPrecio(articulo.precio * articulo.cantidad)}`,
        personalizaciones,
      ].join("\n");
    });

    const mensaje = [
      "Hola, Florería Ángela. Deseo confirmar mi pedido:",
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
      `Fecha preferida: ${datos.fecha || "Por coordinar"}`,
      `Horario preferido: ${datos.horario || "Por coordinar"}`,
      "",
      `Unidades: ${cantidadTotal}`,
      `Subtotal: ${formatoPrecio(subtotal)}`,
      "Delivery: Por confirmar",
      `Total provisional: ${formatoPrecio(subtotal)}`,
      "",
      "Quedo atento(a) a la confirmación del costo de entrega.",
    ].join("\n");

    window.location.href =
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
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
            href="/catalogo"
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
          href="/carrito"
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
                    value={datos.telefono}
                    onChange={(e) => actualizar("telefono", e.target.value)}
                    placeholder="Número para coordinar la entrega"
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
                    value={datos.horario}
                    onChange={(e) => actualizar("horario", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-[#405C46] outline-none focus:border-[#A66B79]"
                  >
                    <option value="">Por coordinar</option>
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
                  <span className="text-[#796B6D]">
                    {articulo.nombre} × {articulo.cantidad}
                  </span>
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
              className="mt-7 w-full rounded-full bg-[#405C46] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#314936]"
            >
              Confirmar pedido por WhatsApp
            </button>

            <Link
              href="/carrito"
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