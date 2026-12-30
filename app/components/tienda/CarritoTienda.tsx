"use client";

import Link from "next/link";
import Image from "next/image";
import { useCarrito } from "../../context/CarritoProvider";

export default function CarritoPage() {
  const {
    articulos,
    cantidadTotal,
    subtotal,
    quitarProducto,
    cambiarCantidad,
    actualizarDatosArreglo,
    slug,
  } = useCarrito();

  const formatoPrecio = (precio: number) =>
    `S/ ${precio.toFixed(2)}`;

  return (
    <main className="min-h-screen bg-[#F9F5EF]">
      <div className="mx-auto max-w-5xl px-5 py-10 md:px-8">

        <div className="mb-8">
          <Link
            href={`/${slug}/catalogo`}
            className="text-sm font-medium text-[#A66B79] hover:underline"
          >
            ← Seguir comprando
          </Link>

          <h1 className="mt-5 font-serif text-3xl font-semibold text-[#405C46] md:text-4xl">
            Mi carrito
          </h1>

          <p className="mt-2 text-sm text-[#796B6D]">
            Prepara cada detalle para esa persona especial.
          </p>
        </div>

        {articulos.length === 0 ? (
          <section className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F2E7E8] text-4xl">
              ♡
            </div>

            <h2 className="mt-5 font-serif text-2xl font-semibold text-[#405C46]">
              Tu carrito está vacío
            </h2>

            <p className="mt-2 text-sm text-[#796B6D]">
              Descubre nuestros arreglos florales y elige tu favorito.
            </p>

            <Link
              href={`/${slug}/catalogo`}
              className="mt-7 inline-flex rounded-full bg-[#405C46] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#314936]"
            >
              Explorar catálogo
            </Link>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">

            <section className="space-y-6">
              {articulos.map((articulo) => (
                <article
                  key={articulo.clave}
                  className="rounded-3xl bg-white p-5 shadow-sm md:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">

                    <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-2xl bg-[#F3EEE7] sm:w-40">
                      {articulo.imagen ? (
                        <Image
                          src={articulo.imagen}
                          alt={articulo.nombre}
                          fill
                          unoptimized
                          sizes="160px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl text-[#A66B79]">
                          ♡
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-serif text-xl font-semibold text-[#405C46]">
                            {articulo.nombre}
                          </h2>
                          <p className="mt-1 text-xs font-semibold tracking-wide text-[#71856F]">
                            Código: {articulo.codigo_producto}
                          </p>

                          <p className="mt-1 text-sm text-[#A66B79]">
                            {formatoPrecio(articulo.precio)} por arreglo
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => quitarProducto(articulo.clave)}
                          className="text-sm text-[#A66B79] transition hover:text-red-600"
                          aria-label={`Eliminar ${articulo.nombre}`}
                        >
                          Eliminar
                        </button>
                      </div>

                      <div className="mt-5 flex items-center justify-between">
                        <div className="flex items-center gap-3 rounded-full border border-[#E9E1D8] px-3 py-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              cambiarCantidad(
                                articulo.clave,
                                articulo.cantidad - 1
                              )
                            }
                            disabled={articulo.cantidad <= 1}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-lg text-[#405C46] disabled:opacity-30"
                            aria-label="Disminuir cantidad"
                          >
                            −
                          </button>

                          <span className="min-w-5 text-center text-sm font-semibold text-[#405C46]">
                            {articulo.cantidad}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              cambiarCantidad(
                                articulo.clave,
                                articulo.cantidad + 1
                              )
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-full text-lg text-[#405C46]"
                            aria-label="Aumentar cantidad"
                          >
                            +
                          </button>
                        </div>

                        <p className="font-semibold text-[#405C46]">
                          {formatoPrecio(
                            articulo.precio * articulo.cantidad
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 border-t border-[#EEE7DF] pt-6">
                    <h3 className="font-serif text-lg font-semibold text-[#405C46]">
                      Datos de cada arreglo
                    </h3>

                    <p className="mt-1 text-xs text-[#927A75]">
                      Puedes personalizar cada unidad por separado.
                    </p>

                    <div className="mt-5 space-y-6">
                      {articulo.datosArreglo.map((datos, indice) => (
                        <div
                          key={`${articulo.clave}-${indice}`}
                          className="rounded-2xl bg-[#FAF7F2] p-4 md:p-5"
                        >
                          <h4 className="mb-4 text-sm font-semibold text-[#A66B79]">
                            Arreglo {indice + 1}
                          </h4>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <label className="text-sm text-[#405C46]">
                              Nombre del destinatario
                              <input
                                type="text"
                                value={datos.destinatario}
                                onChange={(e) =>
                                  actualizarDatosArreglo(
                                    articulo.clave,
                                    indice,
                                    { destinatario: e.target.value }
                                  )
                                }
                                placeholder="¿Para quién es?"
                                className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-sm text-[#405C46] outline-none focus:border-[#A66B79]"
                              />
                            </label>

                            <label className="text-sm text-[#405C46]">
                              Teléfono del destinatario
                              <input
                                type="tel"
                                value={datos.telefonoDestinatario}
                                onChange={(e) =>
                                  actualizarDatosArreglo(
                                    articulo.clave,
                                    indice,
                                    { telefonoDestinatario: e.target.value }
                                  )
                                }
                                placeholder="Número de contacto"
                                className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-sm text-[#405C46] outline-none focus:border-[#A66B79]"
                              />
                            </label>

                            <label className="text-sm text-[#405C46] sm:col-span-2">
                              Dedicatoria
                              <textarea
                                value={datos.dedicatoria}
                                onChange={(e) =>
                                  actualizarDatosArreglo(
                                    articulo.clave,
                                    indice,
                                    { dedicatoria: e.target.value }
                                  )
                                }
                                rows={3}
                                placeholder="Escribe el mensaje que acompañará las flores..."
                                className="mt-2 w-full resize-y rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-sm text-[#405C46] outline-none focus:border-[#A66B79]"
                              />
                            </label>

                            <label className="text-sm text-[#405C46] sm:col-span-2">
                              Nombre del remitente
                              <input
                                type="text"
                                value={datos.remitente}
                                onChange={(e) =>
                                  actualizarDatosArreglo(
                                    articulo.clave,
                                    indice,
                                    { remitente: e.target.value }
                                  )
                                }
                                placeholder="¿De parte de quién?"
                                className="mt-2 w-full rounded-xl border border-[#E4DCD3] bg-white px-4 py-3 text-sm text-[#405C46] outline-none focus:border-[#A66B79]"
                              />
                            </label>
                          </div>

                          <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm text-[#405C46]">
                            <input
                              type="checkbox"
                              checked={datos.remitenteSecreto}
                              onChange={(e) =>
                                actualizarDatosArreglo(
                                  articulo.clave,
                                  indice,
                                  { remitenteSecreto: e.target.checked }
                                )
                              }
                              className="h-4 w-4 accent-[#A66B79]"
                            />
                            Mantener mi identidad en secreto
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="font-serif text-xl font-semibold text-[#405C46]">
                Resumen de compra
              </h2>

              <div className="mt-6 flex justify-between text-sm text-[#796B6D]">
                <span>Unidades</span>
                <span>{cantidadTotal}</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-[#796B6D]">
                <span>Subtotal</span>
                <span>{formatoPrecio(subtotal)}</span>
              </div>

              <div className="my-5 border-t border-[#EEE7DF]" />

              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#405C46]">
                  Total
                </span>
                <span className="text-xl font-bold text-[#405C46]">
                  {formatoPrecio(subtotal)}
                </span>
              </div>

              <p className="mt-4 text-xs leading-5 text-[#927A75]">
                El costo de entrega se calculará durante el proceso de compra.
              </p>

              <Link
                href={`/${slug}/checkout`}
                className="mt-7 block w-full rounded-full bg-[#405C46] px-5 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#314936]"
              >
                Continuar con la compra
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

