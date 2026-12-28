
"use client";

import Menu from "../components/Menu";
import { useEffect, useState } from "react";
import GaleriaProducto from "../components/GaleriaProducto";
import { createClient } from "@/lib/supabase/client";
import { useCarrito } from "../context/CarritoProvider";

const WHATSAPP = "51997013430";

function normalizarTexto(texto: string) {
  return texto
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}
// ID temporal de Tienda Admin Prueba.
// Después lo cambiaremos para seleccionar la tienda correspondiente.
const TIENDA_ID = "33333333-3333-4333-8333-333333333333";

const categoriasOcasiones = [
  "Cumpleaños",
  "Aniversarios",
  "Funerarios",
  "Amor",
];

const categoriasBodas = [
  "Paquetes de novias",
  "Decoración de iglesias",
  "Decoración de locales de recepción",
];

type CategoriaDB = {
  id: string;
  nombre: string;
};

type ProductoDB = {
  id: string;
  codigo_producto: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria_id: string;
};

type ImagenDB = {
  producto_id: string;
  imagen_url: string;
  es_principal: boolean;
  orden: number;
};

type ProductoCatalogo = {
  id: string;
  codigo_producto: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagenes: string[];
};

export default function Catalogo() {
  const { agregarProducto } = useCarrito();
  const [categoriaAbierta, setCategoriaAbierta] = useState("");
  const [subcategoriaSeleccionada, setSubcategoriaSeleccionada] =
    useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categorias, setCategorias] = useState<CategoriaDB[]>([]);
  const [productos, setProductos] = useState<ProductoCatalogo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Cargar productos, categorías e imágenes desde Supabase.
  useEffect(() => {
    const cargarCatalogo = async () => {
      const supabase = createClient();

      setCargando(true);
      setError("");

      const [
        resultadoProductos,
        resultadoCategorias,
        resultadoImagenes,
      ] = await Promise.all([
        supabase
          .from("productos")
          .select("id, codigo_producto, nombre, descripcion, precio, categoria_id")
          .eq("tienda_id", TIENDA_ID)
          .eq("activo", true)
          .order("orden", { ascending: true }),

        supabase
          .from("categorias")
          .select("id, nombre")
          .eq("tienda_id", TIENDA_ID)
          .eq("activo", true)
          .order("orden", { ascending: true }),

        supabase
          .from("producto_imagenes")
          .select("producto_id, imagen_url, es_principal, orden")
          .eq("tienda_id", TIENDA_ID)
          .order("es_principal", { ascending: false })
          .order("orden", { ascending: true }),
      ]);

      if (
        resultadoProductos.error ||
        resultadoCategorias.error ||
        resultadoImagenes.error
      ) {
        console.error(
          "Error al cargar el catálogo:",
          resultadoProductos.error,
          resultadoCategorias.error,
          resultadoImagenes.error
        );

        setError(
          "No pudimos cargar el catálogo. Verifica la conexión y los permisos de Supabase."
        );
        setCargando(false);
        return;
      }

      const listaProductos =
        (resultadoProductos.data ?? []) as ProductoDB[];

      const listaCategorias =
        (resultadoCategorias.data ?? []) as CategoriaDB[];

      const listaImagenes =
        (resultadoImagenes.data ?? []) as ImagenDB[];

      const categoriasPorId = new Map(
        listaCategorias.map((categoria) => [
          categoria.id,
          categoria.nombre,
        ])
      );

      const imagenesPorProducto = new Map<string, string[]>();

      listaImagenes.forEach((imagen) => {
        if (!imagen.imagen_url) return;

        const actuales =
          imagenesPorProducto.get(imagen.producto_id) ?? [];

        actuales.push(imagen.imagen_url);

        imagenesPorProducto.set(imagen.producto_id, actuales);
      });

      const productosPreparados: ProductoCatalogo[] =
        listaProductos.map((producto) => ({
          id: producto.id,
          codigo_producto: producto.codigo_producto,
          nombre: producto.nombre,
          descripcion: producto.descripcion ?? "",
          precio: Number(producto.precio),
          categoria:
            categoriasPorId.get(producto.categoria_id) ??
            "Sin categoría",
          imagenes: imagenesPorProducto.get(producto.id) ?? [],
        }));

      setCategorias(listaCategorias);
      setProductos(productosPreparados);
      setCargando(false);
    };

    cargarCatalogo();
  }, []);

  // Leer la categoría enviada desde el menú.
  useEffect(() => {
    const parametros = new URLSearchParams(window.location.search);
    const categoria = parametros.get("categoria");

    if (categoria) {
      setSubcategoriaSeleccionada(categoria);

      if (categoriasOcasiones.includes(categoria)) {
        setCategoriaAbierta("ocasiones");
      } else if (categoriasBodas.includes(categoria)) {
        setCategoriaAbierta("bodas");
      } else {
        setCategoriaAbierta("otras");
      }
    }
  }, []);

  const cambiarCategoria = (categoria: string) => {
    setCategoriaAbierta(
      categoriaAbierta === categoria ? "" : categoria
    );
  };

  const seleccionarSubcategoria = (nombre: string) => {
    setSubcategoriaSeleccionada(nombre);
  };

  const limpiarSeleccion = () => {
    setSubcategoriaSeleccionada("");
    window.history.replaceState(null, "", "/catalogo");
  };

  const palabrasIgnoradas = new Set([
  "de",
  "del",
  "la",
  "las",
  "el",
  "los",
  "en",
  "con",
  "y",
  "para",
  "por",
  "un",
  "una",
]);

const palabrasBusqueda = normalizarTexto(busqueda)
  .split(/\s+/)
  .filter(Boolean);

const terminosBusqueda = palabrasBusqueda.filter(
  (palabra) => !palabrasIgnoradas.has(palabra)
);

const terminosFinales =
  terminosBusqueda.length > 0
    ? terminosBusqueda
    : palabrasBusqueda;

const productosFiltrados = productos.filter((producto) => {
  const coincideCategoria =
    !subcategoriaSeleccionada ||
    normalizarTexto(producto.categoria) ===
      normalizarTexto(subcategoriaSeleccionada);

  const textoProducto = normalizarTexto(
    `${producto.nombre} ${producto.codigo_producto} ${producto.categoria}`
  );

  const coincideBusqueda = terminosFinales.every((termino) =>
    textoProducto.includes(termino)
  );

  return coincideCategoria && coincideBusqueda;
});

const mostrarResultados =
  Boolean(busqueda.trim()) || Boolean(subcategoriaSeleccionada);

  const categoriasOtras = categorias.filter(
    (categoria) =>
      !categoriasOcasiones.includes(categoria.nombre) &&
      !categoriasBodas.includes(categoria.nombre)
  );

  return (
    <>
      <Menu />

      <main className="min-h-screen bg-[#F9F5EF] px-6 py-10">
        <div className="mx-auto max-w-7xl">

          <h1 className="mb-3 text-center font-serif text-4xl text-[#405C46]">
            Nuestro Catálogo
          </h1>

          <p className="mb-10 text-center text-[#796B6D]">
            Encuentra el arreglo floral perfecto para cada ocasión.
          </p>
          <div className="mx-auto mb-8 max-w-2xl">
            <label
              htmlFor="buscador-productos"
              className="mb-2 block font-medium text-[#405C46]"
            >
              ¿Qué producto estás buscando?
            </label>

            <div className="flex gap-2">
              <input
                id="buscador-productos"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Ej.: girasoles, canasta, ramo de rosas..."
                className="min-w-0 flex-1 rounded-full border border-[#DCCFC5] bg-white px-5 py-3 text-[#405C46] outline-none focus:border-[#A77E86]"
              />

              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  className="rounded-full bg-[#E8C9CF]/50 px-5 py-3 text-sm font-medium text-[#55464A] hover:bg-[#E8C9CF]"
                >
                  Limpiar
                </button>
              )}
            </div>

            <p className="mt-2 text-sm text-[#796B6D]">
              Puedes buscar por el tipo de producto, flor, presentación o código.
            </p>
          </div>

          {cargando && (
            <p className="py-10 text-center text-[#796B6D]">
              Cargando productos...
            </p>
          )}

          {error && (
            <p className="mb-8 rounded-xl bg-red-50 p-5 text-center text-red-700">
              {error}
            </p>
          )}

          {!cargando && !error && mostrarResultados && (
            <div className="mb-8 rounded-2xl bg-white p-6 text-center shadow-sm">

              <h2 className="text-2xl font-semibold text-[#405C46]">
                {busqueda.trim()
                  ? "Resultados de búsqueda"
                  : subcategoriaSeleccionada}
              </h2>

              {busqueda.trim() && (
                <p className="mt-2 text-sm text-[#796B6D]">
                  Buscando: {busqueda}
                </p>
              )}

              {productosFiltrados.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                  {productosFiltrados.map((producto) => {
                    const mensaje = `¡Hola! Estoy interesado(a) en el producto ${producto.nombre}, código ${producto.codigo_producto}, cuyo precio es S/ ${producto.precio.toFixed(2)}. ¿Podrían brindarme más información?`;

                    const enlaceWhatsApp = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;

                    return (
                      <div
                        key={producto.id}
                        className="overflow-hidden rounded-2xl border border-[#E9E1D8] bg-[#F9F5EF] shadow-sm"
                      >
                        <GaleriaProducto
                          imagenes={producto.imagenes}
                          nombre={producto.nombre}
                        />

                        <div className="p-5">
                          <h3 className="font-serif text-xl font-semibold text-[#405C46]">
                            {producto.nombre}
                          </h3>

                          <p className="mt-1 text-xs font-semibold tracking-wide text-[#A77E86]">
                            Código: {producto.codigo_producto}
                          </p>

                          <p className="mt-2 text-[#796B6D]">
                            {producto.descripcion}
                          </p>

                          <p className="mt-3 text-lg font-semibold text-[#A77E86]">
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
                                imagen: producto.imagenes[0] ?? "",
                              })
                            }
                            className="mt-5 block w-full rounded-full border border-[#A4B5A0] px-4 py-3 text-center font-semibold text-[#405C46] transition hover:bg-[#E8C9CF]/30"
                          >
                            Agregar al carrito
                          </button>

                          <a
                            href={enlaceWhatsApp}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 block rounded-full bg-[#405C46] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#314936]"
                          >
                            Consultar por WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })}

                </div>
              ) : (
                <p className="mt-4 text-[#796B6D]">
                  {busqueda.trim()
                    ? "No encontramos productos que coincidan con tu búsqueda."
                    : "Todavía no tenemos productos en esta categoría."}
                </p>
              )}

              <button
                onClick={() => {
                  setBusqueda("");
                  limpiarSeleccion();
                }}
                className="mt-6 text-sm font-medium text-[#405C46] underline"
              >
                Limpiar filtros
              </button>
            </div>
          )}

          {/* OCASIONES */}
          <section className="mb-6">
            <button
              onClick={() => cambiarCategoria("ocasiones")}
              className="flex w-full items-center justify-between rounded-xl bg-white p-5 text-left text-xl font-semibold text-[#405C46] shadow-sm"
            >
              Ocasiones
              <span>
                {categoriaAbierta === "ocasiones" ? "−" : "+"}
              </span>
            </button>

            {categoriaAbierta === "ocasiones" && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {categoriasOcasiones.map((nombre) => (
                  <button
                    key={nombre}
                    onClick={() => seleccionarSubcategoria(nombre)}
                    className="rounded-xl bg-[#E8C9CF]/40 p-4 text-[#55464A] transition hover:bg-[#E8C9CF]/70"
                  >
                    {nombre}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* BODAS */}
          <section className="mb-6">
            <button
              onClick={() => cambiarCategoria("bodas")}
              className="flex w-full items-center justify-between rounded-xl bg-white p-5 text-left text-xl font-semibold text-[#405C46] shadow-sm"
            >
              Bodas
              <span>
                {categoriaAbierta === "bodas" ? "−" : "+"}
              </span>
            </button>

            {categoriaAbierta === "bodas" && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {categoriasBodas.map((nombre) => (
                  <button
                    key={nombre}
                    onClick={() => seleccionarSubcategoria(nombre)}
                    className="rounded-xl bg-[#E8C9CF]/40 p-4 text-[#55464A] transition hover:bg-[#E8C9CF]/70"
                  >
                    {nombre}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* OTRAS CATEGORÍAS REGISTRADAS EN SUPABASE */}
          {categoriasOtras.length > 0 && (
            <section className="mb-6">
              <button
                onClick={() => cambiarCategoria("otras")}
                className="flex w-full items-center justify-between rounded-xl bg-white p-5 text-left text-xl font-semibold text-[#405C46] shadow-sm"
              >
                Otras categorías
                <span>
                  {categoriaAbierta === "otras" ? "−" : "+"}
                </span>
              </button>

              {categoriaAbierta === "otras" && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {categoriasOtras.map((categoria) => (
                    <button
                      key={categoria.id}
                      onClick={() =>
                        seleccionarSubcategoria(categoria.nombre)
                      }
                      className="rounded-xl bg-[#E8C9CF]/40 p-4 text-[#55464A] transition hover:bg-[#E8C9CF]/70"
                    >
                      {categoria.nombre}
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

        </div>
      </main>
    </>
  );
}
