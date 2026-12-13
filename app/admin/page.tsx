
"use client";

import { useState } from "react";

export default function AdminPage() {
  const [seccion, setSeccion] = useState("Inicio");

  const opciones = [
    { nombre: "Inicio", icono: "🏠" },
    { nombre: "Productos", icono: "💐" },
    { nombre: "Categorías", icono: "🏷️" },
    { nombre: "Fotografías", icono: "🖼️" },
    { nombre: "Configuración", icono: "⚙️" },
  ];

  return (
    <main className="flex min-h-screen bg-[#fffaf9] text-[#513b40]">

      <aside className="w-64 bg-white p-6 shadow-md">
        <h1 className="mb-10 text-xl font-bold text-pink-800">
          🌷 Florería Ángela
        </h1>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Administración
        </p>

        <nav className="space-y-2">
          {opciones.map((opcion) => (
            <button
              key={opcion.nombre}
              onClick={() => setSeccion(opcion.nombre)}
              className={`w-full rounded-xl px-4 py-3 text-left font-medium transition ${
                seccion === opcion.nombre
                  ? "bg-pink-100 text-pink-800"
                  : "text-gray-600 hover:bg-pink-50"
              }`}
            >
              <span className="mr-3">{opcion.icono}</span>
              {opcion.nombre}
            </button>
          ))}
        </nav>

        <div className="mt-12 border-t pt-5">
          <a
            href="/"
            className="font-medium text-gray-500 hover:text-pink-700"
          >
            ← Volver a la tienda
          </a>
        </div>
      </aside>

      <section className="flex-1 p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">
              {seccion}
            </h2>
            <p className="mt-1 text-gray-500">
              Panel de administración de Florería Ángela
            </p>
          </div>

          <span className="rounded-full bg-pink-100 px-4 py-2 text-sm font-medium text-pink-800">
            Administrador
          </span>
        </header>

        {seccion === "Inicio" && (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-gray-500">Productos registrados</p>
              <p className="mt-3 text-4xl font-bold text-pink-700">5</p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-gray-500">Categorías</p>
              <p className="mt-3 text-4xl font-bold text-pink-700">2</p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-gray-500">Estado de la tienda</p>
              <p className="mt-3 text-xl font-bold text-green-600">
                Activa
              </p>
            </div>
          </div>
        )}

        {seccion !== "Inicio" && (
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h3 className="text-xl font-semibold">
              Administración de {seccion.toLowerCase()}
            </h3>
            <p className="mt-3 text-gray-500">
              Aquí construiremos las herramientas de esta sección.
            </p>
          </div>
        )}
      </section>

    </main>
  );
}
