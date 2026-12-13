
"use client";

import Menu from "../components/Menu";
import { useState } from "react";
import { productos } from "../productos";
import GaleriaProducto from "../components/GaleriaProducto";

export default function Catalogo() {
  const [categoriaAbierta, setCategoriaAbierta] = useState("");
  const [subcategoriaSeleccionada, setSubcategoriaSeleccionada] = useState("");

  const cambiarCategoria = (categoria: string) => {
    setCategoriaAbierta(
      categoriaAbierta === categoria ? "" : categoria
    );
  };
  const productosFiltrados = productos.filter(
  (producto) => producto.categoria === subcategoriaSeleccionada.toLowerCase()
);

  return (
      <>
        <Menu />

        <main className="min-h-screen bg-pink-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">

        <h1 className="mb-3 text-center text-4xl font-bold text-pink-800">
          Nuestro Catálogo
        </h1>

        <p className="mb-10 text-center text-gray-600">
          Encuentra el arreglo floral perfecto para cada ocasión.
        </p>

        {subcategoriaSeleccionada && (
  <div className="mb-8 rounded-xl bg-white p-5 text-center shadow">
    <h2 className="text-2xl font-bold text-pink-800">
      {subcategoriaSeleccionada}
    </h2>

    {productosFiltrados.length > 0 ? (
  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {productosFiltrados.map((producto) => (
      <div
        key={producto.id}
        className="overflow-hidden rounded-xl bg-white shadow-md"
      >
       <GaleriaProducto
          imagenes={producto.imagenes}
          nombre={producto.nombre}
       />  

        <div className="p-5">
          <h3 className="text-xl font-bold text-pink-800">
            {producto.nombre}
          </h3>

          <p className="mt-2 text-gray-600">
            {producto.descripcion}
          </p>

          <p className="mt-3 text-lg font-bold text-pink-700">
            S/ {producto.precio.toFixed(2)}
          </p>
        </div>
      </div>
    ))}
  </div>
) : (
  <p className="mt-4 text-gray-500">
    Todavía no tenemos productos en esta categoría.
  </p>
)}

    <button
      onClick={() => setSubcategoriaSeleccionada("")}
      className="mt-3 text-sm text-pink-700 underline"
    >
      Limpiar selección
    </button>
  </div>
)}

        {/* CATEGORÍA OCASIONES */}
        <section className="mb-6">
          <button
            onClick={() => cambiarCategoria("ocasiones")}
            className="flex w-full items-center justify-between rounded-xl bg-white p-5 text-left text-xl font-semibold text-pink-800 shadow"
          >
            Ocasiones
            <span>{categoriaAbierta === "ocasiones" ? "−" : "+"}</span>
          </button>

          {categoriaAbierta === "ocasiones" && (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                "Cumpleaños",
                "Aniversarios",
                "Funerarios",
                "Amor",
              ].map((nombre) => (
                <button
  key={nombre}
  onClick={() => setSubcategoriaSeleccionada(nombre)}
  className="rounded-lg bg-pink-100 p-4 text-gray-700 hover:bg-pink-200"
>
  {nombre}
</button>
              ))}
            </div>
          )}
        </section>

        {/* CATEGORÍA BODAS */}
        <section className="mb-6">
          <button
            onClick={() => cambiarCategoria("bodas")}
            className="flex w-full items-center justify-between rounded-xl bg-white p-5 text-left text-xl font-semibold text-pink-800 shadow"
          >
            Bodas
            <span>{categoriaAbierta === "bodas" ? "−" : "+"}</span>
          </button>

          {categoriaAbierta === "bodas" && (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                "Paquetes de novias",
                "Decoración de iglesias",
                "Decoración de locales de recepción",
              ].map((nombre) => (
                <button
                  key={nombre}
                  onClick={() => setSubcategoriaSeleccionada(nombre)}
                  className="rounded-lg bg-pink-100 p-4 text-gray-700 hover:bg-pink-200"
                >
                  {nombre}
                </button>
              ))}
            </div>
          )}
        </section>

      </div>
          </main>
    </>
  );
}
