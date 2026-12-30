"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Menu from "./Menu";
import { useCarrito } from "../context/CarritoProvider";
import { createClient } from "@/lib/supabase/client";



type ProductoDB = {
  id: string;
  codigo_producto: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
};

type ImagenDB = {
  producto_id: string;
  imagen_url: string;
  es_principal: boolean;
  orden: number;
};

type ProductoInicio = {
  id: string;
  codigo_producto: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
};

export default function VitrinaTienda() {
  const { agregarProducto, tiendaId, nombreTienda, slug, whatsapp } = useCarrito();
  const rutaTienda = slug ? `/${slug}` : "";
  const whatsappNumero = whatsapp.replace(/\D/g, "");

  const [productos, setProductos] = useState<ProductoInicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [productoSeleccionado, setProductoSeleccionado] =
    useState<ProductoInicio | null>(null);

  const [indiceDestacado, setIndiceDestacado] = useState(0);
  useEffect(() => {
    let cancelado = false;

    async function cargarConfiguracionTienda() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("configuracion_tienda")
          .select("configuracion")
          .eq("tienda_id", tiendaId)
          .maybeSingle();

        if (error) throw error;
        if (cancelado || !data?.configuracion) return;

        const config = data.configuracion as unknown as {
          identidad?: {
            nombre?: string;
            descripcion?: string;
            eslogan?: string;
            whatsapp?: string;
          };
          portada?: {
            titulo?: string;
            descripcion?: string;
          };
        };

        setConfiguracionTienda((actual) => ({
          ...actual,
          nombre: config.identidad?.nombre?.trim() || actual.nombre,
          descripcion:
            config.identidad?.descripcion?.trim() || actual.descripcion,
          eslogan: config.identidad?.eslogan?.trim() || actual.eslogan,
          whatsapp:
            config.identidad?.whatsapp?.replace(/\D/g, "") || actual.whatsapp,
          tituloPortada:
            config.portada?.titulo?.trim() || actual.tituloPortada,
          descripcionPortada:
            config.portada?.descripcion?.trim() || actual.descripcionPortada,
        }));
      } catch (error) {
        console.error("Error al cargar configuración pública:", error);
      }
    }

    cargarConfiguracionTienda();

    return () => {
      cancelado = true;
    };
  }, [tiendaId]);
  const [configuracionTienda, setConfiguracionTienda] = useState({
    nombre: nombreTienda || "Tienda",
    descripcion:
      "En Florería Ángela creemos que las flores son una forma especial de expresar lo que sentimos. Creamos cada arreglo con cariño para acompañarte en tus momentos más importantes.",
    eslogan: "Cada flor cuenta una historia...",
    whatsapp: whatsappNumero,
    tituloPortada: "Flores que expresan tus sentimientos",
    descripcionPortada:
      "Creamos arreglos florales especiales para convertir cada momento en un recuerdo inolvidable.",
  });

  // CARGAR PRODUCTOS DESDE SUPABASE
  useEffect(() => {
    let cancelado = false;

    const cargarProductos = async () => {
      setCargando(true);
      setError("");

      try {
        const supabase = createClient();

        const [resultadoProductos, resultadoImagenes] =
          await Promise.all([
            supabase
              .from("productos")
              .select("id, codigo_producto, nombre, descripcion, precio")
              .eq("tienda_id", tiendaId)
              .eq("activo", true)
              .order("orden", { ascending: true }),

            supabase
              .from("producto_imagenes")
              .select(
                "producto_id, imagen_url, es_principal, orden"
              )
              .eq("tienda_id", tiendaId)
              .order("es_principal", { ascending: false })
              .order("orden", { ascending: true }),
          ]);

        if (resultadoProductos.error || resultadoImagenes.error) {
          console.error(
            "Error al cargar productos:",
            resultadoProductos.error,
            resultadoImagenes.error
          );

          throw new Error("No se pudieron cargar los productos.");
        }

        const listaProductos =
          (resultadoProductos.data ?? []) as ProductoDB[];

        const listaImagenes =
          (resultadoImagenes.data ?? []) as ImagenDB[];

        const imagenesPorProducto = new Map<string, string>();

        listaImagenes.forEach((imagen) => {
          if (!imagen.imagen_url) return;

          if (!imagenesPorProducto.has(imagen.producto_id)) {
            imagenesPorProducto.set(
              imagen.producto_id,
              imagen.imagen_url
            );
          }
        });

        const productosPreparados: ProductoInicio[] =
          listaProductos.map((producto) => ({
            id: producto.id,
            codigo_producto: producto.codigo_producto,
            nombre: producto.nombre,
            descripcion: producto.descripcion ?? "",
            precio: Number(producto.precio),
            imagen:
              imagenesPorProducto.get(producto.id) ?? "",
          }));

        if (!cancelado) {
          setProductos(productosPreparados);
          setIndiceDestacado(0);
        }
      } catch (error) {
        console.error(error);

        if (!cancelado) {
          setError(
            "No pudimos cargar nuestros productos. Intenta nuevamente."
          );
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    };

    cargarProductos();

    return () => {
      cancelado = true;
    };
  }, [tiendaId]);

  const productoDestacado = productos[indiceDestacado] ?? null;

  // CARRUSEL AUTOMÁTICO
  useEffect(() => {
    if (productos.length <= 1) return;

    const intervalo = window.setInterval(() => {
      setIndiceDestacado((actual) =>
        (actual + 1) % productos.length
      );
    }, 5000);

    return () => window.clearInterval(intervalo);
  }, [productos.length]);

  const anterior = () => {
    setIndiceDestacado((actual) =>
      actual === 0 ? productos.length - 1 : actual - 1
    );
  };

  const siguiente = () => {
    setIndiceDestacado((actual) =>
      (actual + 1) % productos.length
    );
  };

  const mensajeWhatsApp = (producto: ProductoInicio) =>
    encodeURIComponent(
      `Hola, ${configuracionTienda.nombre}. Me interesa el producto ${producto.nombre}, código ${producto.codigo_producto}, de S/ ${producto.precio.toFixed(2)}. ¿Podrían brindarme información?`
    );

    return (
      <main className="min-h-screen bg-[#F9F5EF] text-[#55464A]">

      <Menu />

      {/* PORTADA */}
      <section className="relative overflow-hidden px-6 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">

          <div className="order-2 text-center md:order-1 md:text-left">

            <p className="mb-5 text-sm font-semibold uppercase tracking-[4px] text-[#8A9C83]">
              Un detalle para cada ocasión
            </p>

            <h1 className="font-serif text-4xl leading-tight text-[#405C46] md:text-6xl">{configuracionTienda.tituloPortada}</h1>

            <p className="mx-auto mt-6 max-w-lg text-lg leading-8 text-[#796B6D] md:mx-0">{configuracionTienda.descripcionPortada}</p>

            <div className="mt-9 flex flex-wrap justify-center gap-4 md:justify-start">

              <Link
                href={`${rutaTienda}/catalogo`}
                className="rounded-full bg-[#405C46] px-8 py-4 font-medium text-white shadow-md transition hover:bg-[#314936]"
              >
                Descubrir catálogo
              </Link>

              {whatsappNumero && (
              <a
                href={`https://wa.me/${whatsappNumero}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#A4B5A0] px-8 py-4 font-medium text-[#405C46] transition hover:bg-[#E8C9CF]/40"
              >
                Contáctanos
              </a>
              )}

            </div>

            <p className="mt-10 font-serif text-lg italic text-[#A77E86]">{configuracionTienda.eslogan}</p>

          </div>

          {/* CARRUSEL */}
          <div className="order-1 md:order-2">

            <div className="relative mx-auto max-w-xl">

              <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-[#E8C9CF]/50">

                {productoDestacado?.imagen ? (
                  <Image
                    key={productoDestacado.id}
                    src={productoDestacado.imagen}
                    alt={productoDestacado.nombre}
                    fill
                    priority
                    className="object-cover transition-opacity duration-700"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-center text-[#796B6D]">
                    {cargando
                      ? "Cargando nuestros arreglos..."
                      : "Próximamente nuevas fotografías"}
                  </div>
                )}

                {productoDestacado && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#26382A]/80 via-[#26382A]/20 to-transparent p-8 pt-24 text-white">

                    <p className="text-sm uppercase tracking-[3px] text-[#F1DDE0]">
                      Nuestra selección
                    </p>

                    <h2 className="mt-2 font-serif text-3xl">
                      {productoDestacado.nombre}
                    </h2>

                    <p className="mt-2 text-lg">
                      S/ {productoDestacado.precio.toFixed(2)}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setProductoSeleccionado(productoDestacado)
                      }
                      className="mt-5 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#405C46] transition hover:bg-[#F9F5EF]"
                    >
                      Descubrir arreglo
                    </button>

                  </div>
                )}

              </div>

              {productos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={anterior}
                    aria-label="Fotografía anterior"
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-[#405C46] shadow-lg transition hover:bg-white"
                  >
                    ‹
                  </button>

                  <button
                    type="button"
                    onClick={siguiente}
                    aria-label="Fotografía siguiente"
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-[#405C46] shadow-lg transition hover:bg-white"
                  >
                    ›
                  </button>
                </>
              )}

            </div>

            {productos.length > 1 && (
              <div className="mt-6 flex justify-center gap-3">
                {productos.map((producto, indice) => (
                  <button
                    key={producto.id}
                    type="button"
                    onClick={() => setIndiceDestacado(indice)}
                    aria-label={`Mostrar ${producto.nombre}`}
                    aria-current={indice === indiceDestacado}
                    className={`h-2.5 rounded-full transition-all ${
                      indice === indiceDestacado
                        ? "w-9 bg-[#405C46]"
                        : "w-2.5 bg-[#C9B9B6] hover:bg-[#A4B5A0]"
                    }`}
                  />
                ))}
              </div>
            )}

          </div>

        </div>
      </section>

      {/* PRODUCTOS */}
      <section id="catalogo" className="bg-white px-6 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">

            <p className="text-sm font-semibold uppercase tracking-[3px] text-[#8A9C83]">
              Nuestros productos
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#405C46] md:text-4xl">
              Encuentra el detalle perfecto
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-[#796B6D]">
              Descubre nuestros arreglos y encuentra ese regalo
              especial para alguien importante.
            </p>

          </div>

          {cargando && (
            <p className="py-12 text-center text-[#796B6D]">
              Cargando nuestros productos...
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 p-5 text-center text-red-700">
              {error}
            </p>
          )}

          {!cargando && !error && productos.length === 0 && (
            <div className="rounded-2xl bg-[#F9F5EF] p-10 text-center">
              <p className="font-serif text-2xl text-[#405C46]">
                Estamos preparando algo especial.
              </p>
              <p className="mt-3 text-[#796B6D]">
                Próximamente encontrarás nuestros arreglos florales.
              </p>
            </div>
          )}

          {!cargando && !error && productos.length > 0 && (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">

              {productos.map((producto) => (
                <article
                  key={producto.id}
                  className="group overflow-hidden rounded-2xl border border-[#E9E1D8] bg-[#F9F5EF] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >

                  <button
                    type="button"
                    onClick={() => setProductoSeleccionado(producto)}
                    className="group relative flex h-80 w-full items-center justify-center bg-white sm:h-96"
                    aria-label={`Ver detalles de ${producto.nombre}`}
                  >
                    {producto.imagen ? (
                      <Image
                        src={producto.imagen}
                        alt={producto.nombre}
                        fill
                        className="object-contain transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <span className="text-sm text-[#796B6D]">
                        Fotografía próximamente
                      </span>
                    )}

                    <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-4 py-2 text-xs font-medium text-[#405C46] shadow">
                      Ver detalles
                    </span>
                  </button>

                  <div className="p-5">

                    <h3 className="font-serif text-xl font-semibold text-[#405C46]">
                      {producto.nombre}
                    </h3>
                    <p className="mt-1 text-xs font-semibold tracking-wide text-[#A77E86]">
                      Código: {producto.codigo_producto}
                    </p>

                    <p className="mt-3 min-h-12 text-sm leading-6 text-[#796B6D]">
                      {producto.descripcion}
                    </p>

                    <p className="mt-4 text-xl font-semibold text-[#A77E86]">
                      S/ {producto.precio.toFixed(2)}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        agregarProducto({
                          productoId: producto.id,
                          codigo_producto: producto.codigo_producto,
                          nombre: producto.nombre,
                          precio: producto.precio,
                          imagen: producto.imagen,
                        })
                      }
                      className="mt-5 block w-full rounded-full border border-[#A4B5A0] px-4 py-3 text-center text-sm font-semibold text-[#405C46] transition hover:bg-[#E8C9CF]/30"
                    >
                      Agregar al carrito
                    </button>

                    {whatsappNumero && (
                    <a
                      href={`https://wa.me/${whatsappNumero}?text=${mensajeWhatsApp(producto)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 block rounded-full bg-[#405C46] px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-[#314936]"
                    >
                      Pedir por WhatsApp
                    </a>
                    )}

                  </div>
                </article>
              ))}

            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              href={`${rutaTienda}/catalogo`}
              className="inline-block rounded-full border border-[#A4B5A0] px-8 py-3 font-medium text-[#405C46] transition hover:bg-[#E8C9CF]/30"
            >
              Ver todos los productos
            </Link>
          </div>

        </div>
      </section>

      {/* NOSOTROS */}
      <section
        id="nosotros"
        className="px-6 py-20 text-center"
      >
        <div className="mx-auto max-w-3xl">

          <p className="text-sm font-semibold uppercase tracking-[3px] text-[#8A9C83]">
            Nuestra esencia
          </p>

          <h2 className="mt-3 font-serif text-3xl text-[#405C46] md:text-4xl">
            Sobre nosotros
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#796B6D]">{configuracionTienda.descripcion}</p>

        </div>
      </section>

      {/* CONTACTO */}
      <footer
        id="contacto"
        className="bg-[#405C46] px-6 py-12 text-center text-white"
      >

        <h2 className="font-serif text-3xl">{configuracionTienda.nombre}</h2>

        <p className="mt-4 text-sm text-[#E8C9CF]">{configuracionTienda.eslogan}</p>

        {whatsappNumero && (
        <a
          href={`https://wa.me/${whatsappNumero}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-7 inline-block rounded-full bg-[#F9F5EF] px-8 py-3 font-semibold text-[#405C46] transition hover:bg-white"
        >
          Escríbenos por WhatsApp
        </a>
        )}

        <p className="mt-10 text-xs text-[#D9E1D6]">
          © 2026 {configuracionTienda.nombre}. Todos los derechos reservados.
        </p>

      </footer>

      {/* VENTANA DE DETALLE */}
      {productoSeleccionado && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setProductoSeleccionado(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-[#F9F5EF] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >

            <button
              type="button"
              onClick={() => setProductoSeleccionado(null)}
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white text-3xl text-[#405C46] shadow-md hover:bg-[#E8C9CF]"
              aria-label="Cerrar ventana"
            >
              ×
            </button>

            <div className="grid grid-cols-1 md:grid-cols-[1.25fr_0.75fr]">

              {/* FOTOGRAFÍA */}
              <div className="relative flex h-[55vh] min-h-[380px] max-h-[760px] items-center justify-center bg-white md:h-[78vh]">

                {productoSeleccionado.imagen ? (
                  <Image
                    src={productoSeleccionado.imagen}
                    alt={productoSeleccionado.nombre}
                    fill
                    className="object-contain p-3"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <p className="text-[#796B6D]">
                    Fotografía próximamente
                  </p>
                )}

              </div>

              {/* INFORMACIÓN */}
              <div className="flex flex-col justify-center p-7 md:p-10">

                <p className="text-sm font-semibold uppercase tracking-[3px] text-[#8A9C83]">{configuracionTienda.nombre}</p>

                <h2 className="mt-4 font-serif text-3xl font-semibold text-[#405C46]">
                  {productoSeleccionado.nombre}
                </h2>
                <p className="mt-2 text-sm font-semibold tracking-wide text-[#A77E86]">
                  Código: {productoSeleccionado.codigo_producto}
                </p>

                <p className="mt-5 text-3xl font-semibold text-[#A77E86]">
                  S/ {productoSeleccionado.precio.toFixed(2)}
                </p>

                <div className="my-6 border-t border-[#E8C9CF]" />

                <h3 className="font-semibold text-[#405C46]">
                  Descripción
                </h3>

                <p className="mt-3 leading-7 text-[#796B6D]">
                  {productoSeleccionado.descripcion}
                </p>

                <div className="mt-8 rounded-xl bg-white p-4">
                  <p className="text-sm text-[#796B6D]">
                    ¿Te gustaría regalar este arreglo?
                  </p>

                  <p className="mt-1 font-semibold text-[#405C46]">
                    Estamos listos para atenderte.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    agregarProducto({
                      productoId: productoSeleccionado.id,
                      codigo_producto: productoSeleccionado.codigo_producto,
                      nombre: productoSeleccionado.nombre,
                      precio: productoSeleccionado.precio,
                      imagen: productoSeleccionado.imagen,
                    });

                    setProductoSeleccionado(null);
                  }}
                  className="mt-7 block w-full rounded-full bg-[#A77E86] px-6 py-4 text-center font-semibold text-white transition hover:bg-[#916B73]"
                >
                  Agregar al carrito
                </button>

                {whatsappNumero && (
                <a
                  href={`https://wa.me/${whatsappNumero}?text=${mensajeWhatsApp(productoSeleccionado)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 block rounded-full bg-[#405C46] px-6 py-4 text-center font-semibold text-white transition hover:bg-[#314936]"
                >
                  Pedir por WhatsApp
                </a>
                )}

                <button
                  type="button"
                  onClick={() => setProductoSeleccionado(null)}
                  className="mt-3 rounded-full border border-[#A4B5A0] px-6 py-3 text-sm font-medium text-[#405C46] transition hover:bg-white"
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
