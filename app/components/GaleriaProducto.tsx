
"use client";

import { useState } from "react";
import Image from "next/image";

type Props = {
  imagenes: string[];
  nombre: string;
};

export default function GaleriaProducto({ imagenes, nombre }: Props) {
  const [imagenActiva, setImagenActiva] = useState(0);
  const [ampliada, setAmpliada] = useState(false);
  const [inicioDeslizamiento, setInicioDeslizamiento] = useState<number | null>(null);

  if (imagenes.length === 0) return null;

  const cambiarImagen = (direccion: number) => {
    setImagenActiva((actual) =>
      (actual + direccion + imagenes.length) % imagenes.length
    );
  };

  const iniciarDeslizamiento = (e: React.TouchEvent<HTMLDivElement>) => {
    setInicioDeslizamiento(e.touches[0].clientX);
  };

  const finalizarDeslizamiento = (e: React.TouchEvent<HTMLDivElement>) => {
    if (inicioDeslizamiento === null) return;

    const diferencia = e.changedTouches[0].clientX - inicioDeslizamiento;

    if (Math.abs(diferencia) > 50) {
      cambiarImagen(diferencia > 0 ? -1 : 1);
    }

    setInicioDeslizamiento(null);
  };

  return (
    <>
      <div className="w-full">
        <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-xl bg-white">
          <Image
            src={imagenes[imagenActiva]}
            alt={`${nombre} - fotografía ${imagenActiva + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="cursor-zoom-in object-contain"
            onClick={() => setAmpliada(true)}
          />

          {imagenes.length > 1 && (
            <>
              <button
                onClick={() => cambiarImagen(-1)}
                className="absolute left-2 rounded-full bg-white/90 px-3 py-2 shadow"
                aria-label="Fotografía anterior"
              >
                ❮
              </button>

              <button
                onClick={() => cambiarImagen(1)}
                className="absolute right-2 rounded-full bg-white/90 px-3 py-2 shadow"
                aria-label="Fotografía siguiente"
              >
                ❯
              </button>
            </>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-3">
          {imagenes.map((imagen, indice) => (
            <button
              key={imagen}
              onClick={() => setImagenActiva(indice)}
              className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 ${
                imagenActiva === indice
                  ? "border-pink-600"
                  : "border-gray-200"
              }`}
            >
              <Image
                src={imagen}
                alt={`${nombre} miniatura ${indice + 1}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {ampliada && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
          onClick={() => setAmpliada(false)}
          onTouchStart={iniciarDeslizamiento}
          onTouchEnd={finalizarDeslizamiento}
        >
          <button
            onClick={() => setAmpliada(false)}
            className="absolute right-5 top-5 z-20 text-4xl text-white"
            aria-label="Cerrar fotografía"
          >
            ×
          </button>

          <div className="relative h-[80vh] w-full max-w-5xl">
            <Image
              src={imagenes[imagenActiva]}
              alt={`${nombre} - fotografía ${imagenActiva + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {imagenes.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  cambiarImagen(-1);
                }}
                className="absolute left-3 md:left-8 z-20 rounded-full bg-white/20 px-4 py-3 text-2xl text-white hover:bg-white/40"
                aria-label="Fotografía anterior"
              >
                ❮
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  cambiarImagen(1);
                }}
                className="absolute right-3 md:right-8 z-20 rounded-full bg-white/20 px-4 py-3 text-2xl text-white hover:bg-white/40"
                aria-label="Fotografía siguiente"
              >
                ❯
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
