
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type DatosArreglo = {
  destinatario: string;
  telefonoDestinatario: string;
  dedicatoria: string;
  remitente: string;
  remitenteSecreto: boolean;
};

export type ProductoCarrito = {
  clave: string;
  productoId: string
  codigo_producto: string;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
  datosArreglo: DatosArreglo[];
};

type ProductoNuevo = {
  productoId: string | number;
  codigo_producto: string;
  nombre: string;
  precio: number;
  imagen: string;
};

type CarritoContextType = {
  tiendaId: string;
  nombreTienda: string;
  slug: string;
  whatsapp: string;
  articulos: ProductoCarrito[];
  cantidadTotal: number;
  subtotal: number;
  agregarProducto: (producto: ProductoNuevo) => void;
  quitarProducto: (clave: string) => void;
  cambiarCantidad: (clave: string, cantidad: number) => void;
  actualizarDatosArreglo: (
    clave: string,
    indice: number,
    datos: Partial<DatosArreglo>
  ) => void;
  vaciarCarrito: () => void;
};

const CarritoContext = createContext<CarritoContextType | undefined>(
  undefined
);

const datosInicialesArreglo: DatosArreglo = {
  destinatario: "",
  telefonoDestinatario: "",
  dedicatoria: "",
  remitente: "",
  remitenteSecreto: false,
};

export function CarritoProvider({ children, tiendaId = "", nombreTienda = "", slug = "", whatsapp = "" }: { children: ReactNode; tiendaId?: string; nombreTienda?: string; slug?: string; whatsapp?: string }) {
  const [articulos, setArticulos] = useState<ProductoCarrito[]>([]);
  const [cargado, setCargado] = useState(false);

  const claveAlmacenamiento = `carrito-${tiendaId}`;

  useEffect(() => {
    if (!tiendaId) return;

    try {
      const guardado = localStorage.getItem(claveAlmacenamiento);

      if (guardado) {
        const datos: unknown = JSON.parse(guardado);

        if (Array.isArray(datos)) {
          setArticulos(
            datos.map((articulo: ProductoCarrito) => ({
              ...articulo,
              codigo_producto: articulo.codigo_producto ?? "Código anterior",
              datosArreglo: Array.isArray(articulo.datosArreglo)
                ? articulo.datosArreglo
                : [],
            }))
          );
        }
      }
    } catch (error) {
      console.error("No se pudo recuperar el carrito:", error);
    } finally {
      setCargado(true);
    }
  }, [claveAlmacenamiento, tiendaId]);

  useEffect(() => {
    if (!cargado || !tiendaId) return;

    try {
      localStorage.setItem(
        claveAlmacenamiento,
        JSON.stringify(articulos)
      );
    } catch (error) {
      console.error("No se pudo guardar el carrito:", error);
    }
  }, [articulos, cargado, claveAlmacenamiento, tiendaId]);

  const agregarProducto = useCallback((producto: ProductoNuevo) => {
    const productoId = String(producto.productoId);

    const nuevoArticulo: ProductoCarrito = {
      clave: crypto.randomUUID(),
      productoId,
      codigo_producto: producto.codigo_producto,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      cantidad: 1,
      datosArreglo: [{ ...datosInicialesArreglo }],
    };

    setArticulos((actuales) => [...actuales, nuevoArticulo]);
  }, []);

  const quitarProducto = useCallback((clave: string) => {
    setArticulos((actuales) =>
      actuales.filter((articulo) => articulo.clave !== clave)
    );
  }, []);

  const cambiarCantidad = useCallback(
    (clave: string, cantidad: number) => {
      if (!Number.isInteger(cantidad) || cantidad < 1) return;

      setArticulos((actuales) =>
        actuales.map((articulo) =>
          articulo.clave === clave
            ? {
                ...articulo,
                cantidad,
                datosArreglo: Array.from(
                  { length: cantidad },
                  (_, indice) =>
                    articulo.datosArreglo[indice] ??
                    { ...datosInicialesArreglo }
                ),
              }
            : articulo
        )
      );
    },
    []
  );

  const actualizarDatosArreglo = useCallback(
    (
      clave: string,
      indice: number,
      datos: Partial<DatosArreglo>
    ) => {
      setArticulos((actuales) =>
        actuales.map((articulo) => {
          if (
            articulo.clave !== clave ||
            indice < 0 ||
            indice >= articulo.cantidad
          ) {
            return articulo;
          }

          const datosArreglo = [...articulo.datosArreglo];

          datosArreglo[indice] = {
            ...datosArreglo[indice],
            ...datos,
          };

          return { ...articulo, datosArreglo };
        })
      );
    },
    []
  );

  const vaciarCarrito = useCallback(() => {
    setArticulos([]);
  }, []);

  const cantidadTotal = useMemo(
    () =>
      articulos.reduce(
        (total, articulo) => total + articulo.cantidad,
        0
      ),
    [articulos]
  );

  const subtotal = useMemo(
    () =>
      articulos.reduce(
        (total, articulo) =>
          total + articulo.precio * articulo.cantidad,
        0
      ),
    [articulos]
  );

  const valor = useMemo(
    () => ({
      tiendaId,
      nombreTienda,
      slug,
      whatsapp,
      articulos,
      cantidadTotal,
      subtotal,
      agregarProducto,
      quitarProducto,
      cambiarCantidad,
      actualizarDatosArreglo,
      vaciarCarrito,
    }),
    [
      tiendaId,
      nombreTienda,
      slug,
      whatsapp,
      articulos,
      cantidadTotal,
      subtotal,
      agregarProducto,
      quitarProducto,
      cambiarCantidad,
      actualizarDatosArreglo,
      vaciarCarrito,
    ]
  );

  return (
    <CarritoContext.Provider value={valor}>
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const contexto = useContext(CarritoContext);

  if (!contexto) {
    throw new Error(
      "useCarrito debe utilizarse dentro de CarritoProvider"
    );
  }

  return contexto;
}
