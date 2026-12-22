type OpcionesWebP = {
  calidad?: number;
  anchoMaximo?: number;
};

/**
 * Convierte un lienzo Canvas a un archivo WebP.
 */
export async function convertirCanvasAWebP(
  lienzo: HTMLCanvasElement,
  nombreArchivo: string,
  opciones: OpcionesWebP = {},
): Promise<File> {
  const calidad = opciones.calidad ?? 0.84;
  const anchoMaximo = opciones.anchoMaximo ?? 1600;

  if (!lienzo.width || !lienzo.height) {
    throw new Error("La fotografía no tiene dimensiones válidas.");
  }

  const escala = Math.min(1, anchoMaximo / lienzo.width);
  const ancho = Math.round(lienzo.width * escala);
  const alto = Math.round(lienzo.height * escala);

  const lienzoFinal = document.createElement("canvas");
  lienzoFinal.width = ancho;
  lienzoFinal.height = alto;

  const contexto = lienzoFinal.getContext("2d");

  if (!contexto) {
    throw new Error("No se pudo preparar la conversión a WebP.");
  }

  contexto.drawImage(lienzo, 0, 0, ancho, alto);

  const blob = await new Promise<Blob>((resolve, reject) => {
    lienzoFinal.toBlob(
      (resultado) => {
        if (!resultado) {
          reject(new Error("No se pudo convertir la fotografía a WebP."));
          return;
        }

        if (resultado.type !== "image/webp") {
          reject(
            new Error(
              "Este navegador no pudo generar WebP. Prueba con una versión actualizada.",
            ),
          );
          return;
        }

        resolve(resultado);
      },
      "image/webp",
      calidad,
    );
  });

  const nombreBase = nombreArchivo.replace(/\.[^.]+$/, "");

  return new File([blob], `${nombreBase}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });
}

/**
 * Convierte una fotografía seleccionada a WebP.
 * Mantiene la proporción y evita ampliar imágenes pequeñas.
 */
export async function convertirAWebP(
  archivo: File,
  opciones: OpcionesWebP = {},
): Promise<File> {
  if (!archivo.type.startsWith("image/")) {
    throw new Error("El archivo seleccionado no es una imagen válida.");
  }

  const urlTemporal = URL.createObjectURL(archivo);

  try {
    const imagen = await new Promise<HTMLImageElement>(
      (resolve, reject) => {
        const elemento = new Image();

        elemento.onload = () => resolve(elemento);
        elemento.onerror = () =>
          reject(new Error("No se pudo cargar la fotografía."));

        elemento.src = urlTemporal;
      },
    );

    const lienzo = document.createElement("canvas");
    lienzo.width = imagen.naturalWidth;
    lienzo.height = imagen.naturalHeight;

    const contexto = lienzo.getContext("2d");

    if (!contexto) {
      throw new Error("No se pudo preparar la fotografía.");
    }

    contexto.drawImage(imagen, 0, 0);

    return await convertirCanvasAWebP(
      lienzo,
      archivo.name,
      opciones,
    );
  } finally {
    URL.revokeObjectURL(urlTemporal);
  }
}