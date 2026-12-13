
"use client";

import { useState } from "react";
import Image from "next/image";
import { productos } from "./productos";
import Menu from "./components/Menu";
import Link from "next/link";

const WHATSAPP = "51997013430";

export default function Home() {
  const [productoSeleccionado, setProductoSeleccionado] =
    useState<(typeof productos)[number] | null>(null);

  return (
    <main className="min-h-screen bg-[#fffaf9] text-[#513b40]">

      <Menu />

      <section className="flex min-h-[480px] flex-col items-center justify-center px-6 text-center">
        <p className="mb-4 uppercase tracking-[4px] text-[#b76e79]">
          Un detalle para cada ocasión
        </p>

        <h2 className="max-w-3xl text-4xl font-bold md:text-6xl">
          Flores que expresan tus sentimientos
        </h2>

        <p className="mt-6 max-w-xl text-lg text-[#92777c]">
          Creamos arreglos florales especiales para convertir
          cada momento en un recuerdo inolvidable.
        </p>

        <Link
          href="/catalogo"
          className="mt-9 rounded-full bg-[#b76e79] px-9 py-4 text-white hover:bg-[#9f5b67]"
        >
          Ver catálogo
        </Link>
      </section>

      <section id="catalogo" className="bg-white px-6 py-20">
        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">
            <p className="uppercase tracking-[3px] text-[#b76e79]">
              Nuestros productos
            </p>
            <h2 className="mt-3 text-3xl font-bold">
              Encuentra el detalle perfecto
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">

            {productos.map((producto) => {
              const mensaje = encodeURIComponent(
                `Hola, Florería Ángela. Me interesa ${producto.nombre} de S/ ${producto.precio}. ¿Podrían brindarme información?`
              );

              return (
                <article
                  key={producto.id}
                  className="overflow-hidden rounded-2xl border border-pink-100 bg-[#fffaf9] shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setProductoSeleccionado(producto)}
                    className="group relative block h-52 w-full cursor-zoom-in"
                    aria-label={`Ampliar imagen de ${producto.nombre}`}
                  >
                    <Image
                      src={producto.imagen}
                      alt={producto.nombre}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />

                    <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs text-[#513b40] shadow">
                      Ver imagen
                    </span>
                  </button>

                  <div className="p-5">
                    <h3 className="text-lg font-bold">
                      {producto.nombre}
                    </h3>

                    <p className="mt-2 min-h-12 text-sm text-[#92777c]">
                      {producto.descripcion}
                    </p>

                    <p className="mt-4 text-xl font-bold text-[#b76e79]">
                      S/ {producto.precio.toFixed(2)}
                    </p>

                    <a
                      href={`https://wa.me/${WHATSAPP}?text=${mensaje}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 block rounded-full bg-[#b76e79] px-4 py-3 text-center text-sm font-medium text-white hover:bg-[#9f5b67]"
                    >
                      Pedir por WhatsApp
                    </a>
                  </div>
                </article>
              );
            })}

          </div>
        </div>
      </section>

      <section id="nosotros" className="px-8 py-20 text-center">
        <h2 className="text-3xl font-bold">Sobre nosotros</h2>
        <p className="mx-auto mt-5 max-w-xl text-[#92777c]">
          En Florería Ángela creemos que cada flor tiene
          una historia y cada regalo transmite un sentimiento.
        </p>
      </section>

      <footer id="contacto" className="bg-[#513b40] px-8 py-10 text-center text-white">
        <h2 className="text-2xl font-bold">Florería Ángela</h2>
        <p className="mt-3 text-sm text-pink-100">
          Gracias por elegirnos para tus momentos especiales.
        </p>
        <p className="mt-6 text-xs text-pink-200">
          © 2026 Florería Ángela
        </p>
      </footer>

      {/* VENTANA PARA VER LA FOTOGRAFÍA COMPLETA */}

      
{/* VENTANA DE DETALLE DEL PRODUCTO */}

{productoSeleccionado && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    onClick={() => setProductoSeleccionado(null)}
  >
    <div
      className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setProductoSeleccionado(null)}
        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white text-3xl text-[#513b40] shadow-md hover:bg-pink-100"
        aria-label="Cerrar ventana"
      >
        ×
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2">

        {/* FOTOGRAFÍA */}
        <div className="relative min-h-[320px] bg-[#fffaf9] md:min-h-[520px]">
          <Image
            src={productoSeleccionado.imagen}
            alt={productoSeleccionado.nombre}
            fill
            className="object-contain p-3"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        {/* INFORMACIÓN DEL PRODUCTO */}
        <div className="flex flex-col justify-center p-7 md:p-10">

          <p className="text-sm font-semibold uppercase tracking-[3px] text-[#b76e79]">
            Florería Ángela
          </p>

          <h2 className="mt-4 text-3xl font-bold text-[#513b40]">
            {productoSeleccionado.nombre}
          </h2>

          <p className="mt-5 text-3xl font-bold text-[#b76e79]">
            S/ {productoSeleccionado.precio.toFixed(2)}
          </p>

          <div className="my-6 border-t border-pink-100" />

          <h3 className="text-lg font-semibold text-[#513b40]">
            Descripción
          </h3>

          <p className="mt-3 leading-7 text-[#92777c]">
            {productoSeleccionado.descripcion}
          </p>

          <div className="mt-8 rounded-xl bg-[#fff4f3] p-4">
            <p className="text-sm text-[#92777c]">
              ¿Te gustaría regalar este arreglo?
            </p>

            <p className="mt-1 font-semibold text-[#b76e79]">
              Estamos listos para atenderte.
            </p>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
              `Hola, Florería Ángela. Me interesa ${productoSeleccionado.nombre} de S/ ${productoSeleccionado.precio}. ¿Podrían brindarme información?`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 block rounded-full bg-[#b76e79] px-6 py-4 text-center font-semibold text-white transition hover:bg-[#9f5b67]"
          >
            Pedir por WhatsApp
          </a>

          <button
            type="button"
            onClick={() => setProductoSeleccionado(null)}
            className="mt-3 rounded-full border border-pink-200 px-6 py-3 text-sm font-medium text-[#92777c] hover:bg-pink-50"
          >
            Seguir viendo productos
          </button>

        </div>
      </div>
    </div>
  </div>
)}


    </main>
  );
}
