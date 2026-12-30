
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCarrito } from "../context/CarritoProvider";


const categorias = [
  {
    nombre: "Ocasiones",
    opciones: ["Cumpleaños", "Aniversarios", "Funerarios", "Amor"],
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

type IconName =
  | "menu"
  | "close"
  | "home"
  | "flower"
  | "heart"
  | "message"
  | "chevron"
  | "shopping"
  | "sparkles";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      );
    case "home":
      return (
        <svg {...common}>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v11h14V9M9 20v-7h6v7" />
        </svg>
      );
    case "flower":
      return (
        <svg {...common}>
          <path d="M12 12c-3-2-3-6 0-8 3 2 3 6 0 8Z" />
          <path d="M12 12c2-3 6-3 8 0-2 3-6 3-8 0Z" />
          <path d="M12 12c3 2 3 6 0 8-3-2-3-6 0-8Z" />
          <path d="M12 12c-2 3-6 3-8 0 2-3 6-3 8 0Z" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 8.8 2.3Z" />
        </svg>
      );
    case "message":
      return (
        <svg {...common}>
          <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 9 9 0 0 1-4-.9L3 21l1.8-5.1a8.2 8.2 0 1 1 16.2-4.4Z" />
          <path d="M8 12h8M8 9h5" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case "shopping":
      return (
        <svg {...common}>
          <path d="M2.5 3h2l2.4 12.2a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 1.9-1.5L22 8H6" />
          <path d="M8 11h12M9 14h10" />
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="19" cy="20" r="1.5" />
        </svg>
      );
case "sparkles":
      return (
        <svg {...common}>
          <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
          <path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" />
        </svg>
      );
  }
}

export default function Menu() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [catalogoAbierto, setCatalogoAbierto] = useState(false);
  const { cantidadTotal, nombreTienda, slug, whatsapp } = useCarrito();
  const rutaTienda = slug ? `/${slug}` : "";
  const nombreVisible = nombreTienda || "Florería Ángela";
  const whatsappVisible = whatsapp.replace(/\D/g, "");

  const cerrarMenu = () => {
    setMenuAbierto(false);
    setCatalogoAbierto(false);
  };

  useEffect(() => {
    if (!menuAbierto) return;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const manejarEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrarMenu();
    };

    window.addEventListener("keydown", manejarEscape);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener("keydown", manejarEscape);
    };
  }, [menuAbierto]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#E9E1D8] bg-[#F9F5EF]/95 shadow-sm backdrop-blur-lg">
        <nav className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3.5 md:px-8">

          {/* BOTÓN HAMBURGUESA */}
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#405C46] transition hover:bg-[#EDE8DF] active:scale-95"
          >
            <Icon name="menu" size={25} />
          </button>

          {/* IDENTIDAD */}
          <Link
            href={rutaTienda || "/"}
            className="group flex min-w-0 items-center gap-2.5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0E3E2] text-[#A66B79]">
              <Icon name="flower" size={24} />
            </span>

            <span className="min-w-0">
              <span className="block truncate font-serif text-xl font-semibold tracking-wide text-[#405C46] sm:text-2xl">
                {nombreVisible}
              </span>
              <span className="hidden text-[10px] tracking-[0.22em] text-[#A66B79] sm:block">
                DETALLES QUE FLORECEN
              </span>
            </span>
          </Link>

          <div className="flex-1" />

          <Link
            href={`${rutaTienda}/carrito`}
            aria-label={`Mi carrito: ${cantidadTotal} productos`}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#405C46] transition hover:bg-[#EDE8DF]"
          >
            <Icon name="shopping" size={23} />
            {cantidadTotal > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#A66B79] px-1 text-[10px] font-bold text-white">
                {cantidadTotal > 99 ? "99+" : cantidadTotal}
              </span>
            )}
          </Link>

          {whatsappVisible && (
          <a
            href={`https://wa.me/${whatsappVisible}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-2 rounded-full bg-[#405C46] px-3.5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#314936] sm:px-5"
          >
            <Icon name="message" size={17} />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
          )}
        </nav>
      </header>

      {/* FONDO DEL MENÚ */}
      <div
        className={`fixed inset-0 z-[100] transition-all duration-300 ${
          menuAbierto
            ? "visible bg-[#263329]/40"
            : "invisible bg-transparent"
        }`}
        aria-hidden={!menuAbierto}
      >
        <button
          type="button"
          tabIndex={menuAbierto ? 0 : -1}
          aria-label="Cerrar menú"
          onClick={cerrarMenu}
          className="absolute inset-0 h-full w-full cursor-default"
        />

        {/* PANEL LATERAL */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={`Navegación de ${nombreVisible}`}
          className={`absolute left-0 top-0 flex h-full w-[min(78vw,310px)] flex-col overflow-y-auto rounded-r-[26px] border-r border-white/60 bg-[#FFFCF7] shadow-2xl transition-transform duration-300 ease-out ${
            menuAbierto ? "translate-x-0" : "-translate-x-full"
          }`}
        >

          {/* CABECERA */}
          <div className="relative overflow-hidden bg-[#F1E8E1] px-6 pb-7 pt-8">
            <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[#DFC9C8]/40" />
            <div className="absolute -bottom-12 right-20 h-28 w-28 rounded-full bg-white/50" />

            <div className="relative flex items-start justify-between">
              <div>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-[#A66B79] shadow-sm">
                  <Icon name="flower" size={29} />
                </div>

                <h2 className="font-serif text-2xl font-semibold text-[#405C46]">
                  {nombreVisible}
                </h2>

                <p className="mt-1 text-xs tracking-widest text-[#927A75]">
                  DETALLES QUE FLORECEN
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarMenu}
                aria-label="Cerrar menú"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#405C46] transition hover:bg-white"
              >
                <Icon name="close" size={21} />
              </button>
            </div>
          </div>

          {/* NAVEGACIÓN */}
          <div className="flex-1 px-5 py-7">
            <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.2em] text-[#A88F86]">
              DESCUBRE NUESTRA TIENDA
            </p>

            <div className="space-y-2">

              <Link
                href={rutaTienda || "/"}
                onClick={cerrarMenu}
                className="flex items-center gap-4 rounded-2xl px-3 py-3.5 text-[#405C46] transition hover:bg-[#F3EEE7]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAEFE7] text-[#58745A]">
                  <Icon name="home" />
                </span>
                <span className="font-medium">Inicio</span>
              </Link>

              {/* CATÁLOGO */}
              <div>
                <button
                  type="button"
                  onClick={() => setCatalogoAbierto(!catalogoAbierto)}
                  aria-expanded={catalogoAbierto}
                  className="flex w-full items-center justify-between rounded-2xl px-3 py-3.5 text-[#405C46] transition hover:bg-[#F3EEE7]"
                >
                  <span className="flex items-center gap-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2E7E8] text-[#A66B79]">
                      <Icon name="shopping" />
                    </span>
                    <span className="font-medium">Catálogo</span>
                  </span>

                  <span
                    className={`text-[#A66B79] transition-transform duration-300 ${
                      catalogoAbierto ? "rotate-180" : ""
                    }`}
                  >
                    <Icon name="chevron" size={19} />
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ${
                    catalogoAbierto
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-8 mt-2 space-y-4 border-l border-[#DDC9C5] py-2 pl-5">
                      {categorias.map((categoria) => (
                        <div key={categoria.nombre}>
                          <h3 className="mb-2 font-serif font-semibold text-[#405C46]">
                            {categoria.nombre}
                          </h3>

                          <div className="flex flex-col gap-1">
                            {categoria.opciones.map((opcion) => (
                              <Link
                                key={opcion}
                                href={`${rutaTienda}/catalogo?categoria=${encodeURIComponent(opcion)}`}
                                onClick={cerrarMenu}
                                className="rounded-lg py-2 text-sm text-[#796B6D] transition hover:text-[#A66B79]"
                              >
                                {opcion}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}

                      <Link
                        href={`${rutaTienda}/catalogo`}
                        onClick={cerrarMenu}
                        className="inline-flex items-center gap-2 rounded-full bg-[#405C46] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#314936]"
                      >
                        <Icon name="sparkles" size={15} />
                        Ver todo el catálogo
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href={`${rutaTienda}/#nosotros`}
                onClick={cerrarMenu}
                className="flex items-center gap-4 rounded-2xl px-3 py-3.5 text-[#405C46] transition hover:bg-[#F3EEE7]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2E7E8] text-[#A66B79]">
                  <Icon name="heart" />
                </span>
                <span className="font-medium">Nosotros</span>
              </Link>

              <Link
                href={`${rutaTienda}/#contacto`}
                onClick={cerrarMenu}
                className="flex items-center gap-4 rounded-2xl px-3 py-3.5 text-[#405C46] transition hover:bg-[#F3EEE7]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAEFE7] text-[#58745A]">
                  <Icon name="message" />
                </span>
                <span className="font-medium">Contacto</span>
              </Link>
            </div>
          </div>

          {/* PIE DEL MENÚ */}
          <div className="px-5 pb-6">
            <div className="rounded-2xl bg-[#405C46] p-4 text-white shadow-md">
              <p className="font-serif text-lg">¿Te ayudamos?</p>
              <p className="mt-1 text-xs text-white/75">
                Estamos para ayudarte a elegir el detalle perfecto.
              </p>

              {whatsappVisible && (
              <a
                href={`https://wa.me/${whatsappVisible}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={cerrarMenu}
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#405C46] transition hover:bg-[#F1E8E1]"
              >
                <Icon name="message" size={18} />
                Escríbenos por WhatsApp
              </a>
              )}
            </div>

            <p className="mt-4 text-center text-[10px] tracking-widest text-[#AA9690]">
              HECHO CON CARIÑO 🌷
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
