
"use client";

import { useState } from "react";
import Link from "next/link";

const WHATSAPP = "51997013430";

const categorias = [
  {
    nombre: "Ocasiones",
    opciones: [
      "Cumpleaños",
      "Aniversarios",
      "Funerarios",
      "Amor",
    ],
  },
  {
    nombre: "Bodas",
    opciones: [
      "Paquetes de novias",
      "Decoración de iglesias",
      "Decoración de locales de recepción",
    ],
  },
];

export default function Menu() {
  const [catalogoAbierto, setCatalogoAbierto] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e9e1d8] bg-[#F9F5EF]/95 shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8">

        {/* IDENTIDAD */}
        <Link
          href="/"
          onClick={() => setCatalogoAbierto(false)}
          className="flex items-center gap-3"
        >
          <span className="text-3xl">🌷</span>
          <span className="font-serif text-2xl font-semibold tracking-wide text-[#405C46]">
            Florería Ángela
          </span>
        </Link>

        {/* NAVEGACIÓN */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-[#55464A]">

          <Link
            href="/"
            onClick={() => setCatalogoAbierto(false)}
            className="transition-colors hover:text-[#8A9C83]"
          >
            Inicio
          </Link>

          {/* CATÁLOGO DESPLEGABLE */}
          <div
            className="relative"
            onMouseEnter={() => setCatalogoAbierto(true)}
            onMouseLeave={() => setCatalogoAbierto(false)}
          >

            <button
              type="button"
              onClick={() => setCatalogoAbierto(!catalogoAbierto)}
              aria-expanded={catalogoAbierto}
              className="transition-colors hover:text-[#8A9C83]"
            >
              Catálogo
            </button>

            {catalogoAbierto && (
              <div className="absolute left-0 top-full z-50 w-72 rounded-2xl border border-[#E9E1D8] bg-white p-4 shadow-xl">

                {categorias.map((categoria) => (
                  <div key={categoria.nombre} className="mb-4 last:mb-0">

                    <h3 className="mb-2 border-b border-[#E9E1D8] pb-2 font-serif text-lg font-semibold text-[#405C46]">
                      {categoria.nombre}
                    </h3>

                    <div className="flex flex-col gap-1">
                      {categoria.opciones.map((opcion) => (
                        <Link
                          key={opcion}
                          href={`/catalogo?categoria=${encodeURIComponent(opcion)}`}
                          onClick={() => setCatalogoAbierto(false)}
                          className="rounded-lg px-3 py-2 text-sm text-[#55464A] transition-colors hover:bg-[#F9F5EF] hover:text-[#405C46]"
                        >
                          {opcion}
                        </Link>
                      ))}
                    </div>

                  </div>
                ))}

                <div className="mt-4 border-t border-[#E9E1D8] pt-3">
                  <Link
                    href="/catalogo"
                    onClick={() => setCatalogoAbierto(false)}
                    className="block rounded-full bg-[#405C46] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#314936]"
                  >
                    Ver todo el catálogo
                  </Link>
                </div>

              </div>
            )}

          </div>

          <Link
            href="/#nosotros"
            onClick={() => setCatalogoAbierto(false)}
            className="transition-colors hover:text-[#8A9C83]"
          >
            Nosotros
          </Link>

          <Link
            href="/#contacto"
            onClick={() => setCatalogoAbierto(false)}
            className="transition-colors hover:text-[#8A9C83]"
          >
            Contacto
          </Link>

          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#405C46] px-5 py-2.5 text-white transition-colors hover:bg-[#314936]"
          >
            WhatsApp
          </a>

        </div>
      </nav>
    </header>
  );
}
