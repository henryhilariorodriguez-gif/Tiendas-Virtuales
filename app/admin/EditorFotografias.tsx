
"use client";

import { useEffect, useState } from "react";
import Cropper from "react-easy-crop";

type AreaRecorte = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ImagenPreparada = {
  original: File;
  editada: File;
};

type EditorFotografiasProps = {
  onImagesReady: (imagenes: ImagenPreparada[]) => void;
};

function cargarImagen(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const imagen = new Image();

    imagen.onload = () => resolve(imagen);
    imagen.onerror = () =>
      reject(new Error("No se pudo cargar la fotografía."));

    imagen.src = url;
  });
}

function gradosARadianes(grados: number) {
  return (grados * Math.PI) / 180;
}

async function crearImagenRecortada(
  url: string,
  area: AreaRecorte,
  rotacion: number,
  nombreOriginal: string
): Promise<File> {
  const imagen = await cargarImagen(url);
  const radianes = gradosARadianes(rotacion);

  const anchoRotado =
    Math.abs(Math.cos(radianes) * imagen.naturalWidth) +
    Math.abs(Math.sin(radianes) * imagen.naturalHeight);

  const altoRotado =
    Math.abs(Math.sin(radianes) * imagen.naturalWidth) +
    Math.abs(Math.cos(radianes) * imagen.naturalHeight);

  const lienzoRotado = document.createElement("canvas");
  const contextoRotado = lienzoRotado.getContext("2d");

  if (!contextoRotado) {
    throw new Error("No se pudo preparar el editor de fotografías.");
  }

  lienzoRotado.width = Math.round(anchoRotado);
  lienzoRotado.height = Math.round(altoRotado);

  contextoRotado.translate(anchoRotado / 2, altoRotado / 2);
  contextoRotado.rotate(radianes);

  contextoRotado.drawImage(
    imagen,
    -imagen.naturalWidth / 2,
    -imagen.naturalHeight / 2
  );

  const lienzoFinal = document.createElement("canvas");
  const contextoFinal = lienzoFinal.getContext("2d");

  if (!contextoFinal) {
    throw new Error("No se pudo generar la fotografía editada.");
  }

  lienzoFinal.width = Math.round(area.width);
  lienzoFinal.height = Math.round(area.height);

  contextoFinal.drawImage(
    lienzoRotado,
    Math.round(area.x),
    Math.round(area.y),
    Math.round(area.width),
    Math.round(area.height),
    0,
    0,
    lienzoFinal.width,
    lienzoFinal.height
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    lienzoFinal.toBlob(
      (resultado) => {
        if (resultado) {
          resolve(resultado);
        } else {
          reject(new Error("No se pudo generar el archivo editado."));
        }
      },
      "image/jpeg",
      0.92
    );
  });

  const nombreSinExtension = nombreOriginal.replace(/\.[^.]+$/, "");

  return new File(
    [blob],
    `${nombreSinExtension}-editada.jpg`,
    {
      type: "image/jpeg",
      lastModified: Date.now(),
    }
  );
}

export default function EditorFotografias({
  onImagesReady,
}: EditorFotografiasProps) {
  const [archivos, setArchivos] = useState<File[]>([]);
  const [imagenesPreparadas, setImagenesPreparadas] = useState<
    ImagenPreparada[]
  >([]);

  const [indiceActual, setIndiceActual] = useState(0);
  const [urlImagen, setUrlImagen] = useState("");

  const [recorte, setRecorte] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotacion, setRotacion] = useState(0);
  const [aspecto, setAspecto] = useState(1);
  const [areaRecorte, setAreaRecorte] = useState<AreaRecorte | null>(
    null
  );

  const [procesando, setProcesando] = useState(false);
  const [errorLocal, setErrorLocal] = useState("");

  const archivoActual = archivos[indiceActual];

  // Crear y liberar la URL temporal de la fotografía seleccionada
  useEffect(() => {
    if (!archivoActual) {
      setUrlImagen("");
      return;
    }

    const urlTemporal = URL.createObjectURL(archivoActual);
    setUrlImagen(urlTemporal);

    return () => {
      URL.revokeObjectURL(urlTemporal);
    };
  }, [archivoActual]);

  // Reiniciar los controles al cambiar de fotografía
  useEffect(() => {
    setRecorte({ x: 0, y: 0 });
    setZoom(1);
    setRotacion(0);
    setAspecto(1);
    setAreaRecorte(null);
  }, [indiceActual]);

  function agregarArchivos(lista: FileList | null) {
    if (!lista) return;

    setErrorLocal("");

    const permitidos = ["image/jpeg", "image/png", "image/webp"];
    const seleccionados = Array.from(lista);
    const validos: File[] = [];

    for (const archivo of seleccionados) {
      if (!permitidos.includes(archivo.type)) {
        setErrorLocal(
          "Algunos archivos no se agregaron. Utiliza JPG, PNG o WEBP."
        );
        continue;
      }

      if (archivo.size > 20 * 1024 * 1024) {
        setErrorLocal(
          "Algunas fotografías superan los 20 MB y no se agregaron."
        );
        continue;
      }

      validos.push(archivo);
    }

    if (validos.length === 0) return;

    setIndiceActual(archivos.length);
    setArchivos((actuales) => [...actuales, ...validos]);
  }

  async function prepararFotografia() {
    if (!archivoActual || !urlImagen || !areaRecorte) {
      setErrorLocal("Espera a que la fotografía esté lista para editar.");
      return;
    }

    setProcesando(true);
    setErrorLocal("");

    try {
      const archivoEditado = await crearImagenRecortada(
        urlImagen,
        areaRecorte,
        rotacion,
        archivoActual.name
      );

      setImagenesPreparadas((actuales) => [
        ...actuales,
        {
          original: archivoActual,
          editada: archivoEditado,
        },
      ]);

      if (indiceActual < archivos.length - 1) {
        setIndiceActual((actual) => actual + 1);
      }
    } catch (error) {
      setErrorLocal(
        error instanceof Error
          ? error.message
          : "No se pudo preparar la fotografía."
      );
    } finally {
      setProcesando(false);
    }
  }

  function entregarFotografias() {
    onImagesReady(imagenesPreparadas);
  }

  function limpiarSeleccion() {
    setArchivos([]);
    setImagenesPreparadas([]);
    setIndiceActual(0);
    setErrorLocal("");
  }

  const todasPreparadas =
    archivos.length > 0 &&
    imagenesPreparadas.length === archivos.length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-pink-100 bg-pink-50/40 p-5">
        <h3 className="text-lg font-semibold text-pink-900">
          Seleccionar fotografías
        </h3>

        <p className="mt-2 text-sm text-gray-600">
          Puedes elegir varias fotografías desde tu computadora,
          galería o cámara del celular.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-4 py-4 font-medium text-pink-800 transition hover:bg-pink-50">
            <span>🖼️</span>
            Elegir desde galería o PC
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={archivos.length > 0}
              onChange={(e) => {
                agregarArchivos(e.target.files);
                e.currentTarget.value = "";
              }}
              className="hidden"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-4 py-4 font-medium text-pink-800 transition hover:bg-pink-50">
            <span>📷</span>
            Tomar fotografía
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              disabled={archivos.length > 0}
              onChange={(e) => {
                agregarArchivos(e.target.files);
                e.currentTarget.value = "";
              }}
              className="hidden"
            />
          </label>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Formatos JPG, PNG y WEBP. Máximo 20 MB por fotografía.
        </p>
      </div>

      {errorLocal && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {errorLocal}
        </div>
      )}

      {archivos.length > 0 && (
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">
                Preparar fotografías
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {imagenesPreparadas.length} de {archivos.length} fotografías
                preparadas.
              </p>
            </div>

            <button
              type="button"
              onClick={limpiarSeleccion}
              disabled={procesando}
              className="rounded-lg border px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Limpiar selección
            </button>
          </div>

          {!todasPreparadas && archivoActual && (
            <>
              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="min-w-0 truncate text-sm font-medium text-gray-700">
                  {archivoActual.name}
                </p>

                <span className="shrink-0 text-sm text-pink-700">
                  Foto {indiceActual + 1} de {archivos.length}
                </span>
              </div>

              <div className="relative mt-4 h-[320px] overflow-hidden rounded-xl bg-gray-900 sm:h-[420px]">
                {urlImagen && (
                  <Cropper
                    image={urlImagen}
                    crop={recorte}
                    zoom={zoom}
                    rotation={rotacion}
                    aspect={aspecto}
                    onCropChange={setRecorte}
                    onZoomChange={setZoom}
                    onRotationChange={setRotacion}
                    onCropComplete={(_, area) =>
                      setAreaRecorte(area)
                    }
                  />
                )}
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Zoom
                  </label>

                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.1}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-pink-700"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Proporción de recorte
                  </label>

                  <select
                    value={aspecto}
                    onChange={(e) => setAspecto(Number(e.target.value))}
                    className="w-full rounded-xl border bg-white p-3"
                  >
                    <option value={1}>Cuadrada (1:1)</option>
                    <option value={0.8}>Vertical (4:5)</option>
                    <option value={1.25}>Horizontal (5:4)</option>
                    <option value={1.7777778}>Panorámica (16:9)</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setRotacion((actual) => (actual - 90 + 360) % 360)
                  }
                  className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-gray-50"
                >
                  ↶ Girar izquierda
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setRotacion((actual) => (actual + 90) % 360)
                  }
                  className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-gray-50"
                >
                  ↷ Girar derecha
                </button>

                <button
                  type="button"
                  onClick={prepararFotografia}
                  disabled={procesando || !areaRecorte}
                  className="rounded-xl bg-pink-700 px-5 py-3 font-semibold text-white hover:bg-pink-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {procesando
                    ? "Preparando..."
                    : "✓ Preparar esta fotografía"}
                </button>
              </div>
            </>
          )}

          {todasPreparadas && (
            <div className="mt-6 rounded-xl bg-green-50 p-5">
              <h4 className="font-semibold text-green-800">
                ¡Todas las fotografías están preparadas!
              </h4>

              <p className="mt-2 text-sm text-green-700">
                Los originales siguen intactos. Puedes entregar las
                versiones editadas para continuar con el almacenamiento.
              </p>

              <button
                type="button"
                onClick={entregarFotografias}
                className="mt-4 rounded-xl bg-pink-700 px-5 py-3 font-semibold text-white hover:bg-pink-800"
              >
                Usar fotografías preparadas
              </button>
            </div>
          )}

          {imagenesPreparadas.length > 0 && (
            <div className="mt-6">
              <h4 className="mb-3 font-semibold">
                Fotografías ya preparadas
              </h4>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {imagenesPreparadas.map((imagen, indice) => (
                  <div
                    key={`${imagen.original.name}-${indice}`}
                    className="rounded-xl border p-2"
                  >
                    <p className="truncate text-xs text-gray-500">
                      {imagen.original.name}
                    </p>

                    <p className="mt-1 text-xs font-medium text-green-700">
                      Preparada
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {(imagen.editada.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
