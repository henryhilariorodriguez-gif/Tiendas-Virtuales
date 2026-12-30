"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import BotonCerrarSesion from "@/app/components/BotonCerrarSesion";
import { createClient } from "@/lib/supabase/client";
import EditorFotografias, { type ImagenPreparada } from "./EditorFotografias";
import { convertirAWebP } from "@/lib/imagenes/convertirAWebP";

type AdminPanelProps = {
  tiendaId: string;
};

type Producto = {
  id: string;
  codigo_producto: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  activo: boolean;
  categoria_id: string;
  orden: number;
};

type Categoria = {
  id: string;
  nombre: string;
  descripcion: string | null;
  slug: string;
  activo: boolean;
  orden: number;
};

type ImagenProducto = {
  id: string;
  producto_id: string;
  imagen_url: string;
  imagen_original_url: string | null;
  es_principal: boolean;
  orden: number;
};
type EstadoPedido =
  | "pendiente"
  | "confirmado"
  | "preparando"
  | "listo"
  | "enviado"
  | "entregado"
  | "cancelado";

type ArregloPedido = {
  id: string;
  pedido_id: string;
  pedido_detalle_id: string;
  tienda_id: string;
  numero_unidad: number;
  destinatario: string | null;
  telefono_destinatario: string | null;
  dedicatoria: string | null;
  remitente: string | null;
  remitente_secreto: boolean;
};

type DetallePedido = {
  id: string;
  pedido_id: string;
  tienda_id: string;
  producto_id: string;
  nombre_producto: string;
  codigo_producto: string;
  precio_unitario: number;
  cantidad: number;
  subtotal: number;
  arreglos: ArregloPedido[];
};

type Pedido = {
  id: string;
  numero_pedido: number;
  tienda_id: string;
  cliente_nombre: string;
  cliente_telefono: string;
  departamento: string;
  provincia: string;
  distrito: string;
  direccion: string;
  referencia: string | null;
  fecha_entrega: string | null;
  horario_entrega: string | null;
  unidades: number;
  subtotal: number;
  costo_delivery: number | null;
  total: number;
  estado: EstadoPedido;
  moneda: string;
  created_at: string;
  updated_at: string;
  detalles: DetallePedido[];
};

export default function AdminPanel({ tiendaId }: AdminPanelProps) {
  const [seccion, setSeccion] = useState("Inicio");
  const [menuAbierto, setMenuAbierto] = useState(false);
  useEffect(() => {
    function cerrarConEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuAbierto(false);
      }
    }

    window.addEventListener("keydown", cerrarConEscape);

    return () => {
      window.removeEventListener("keydown", cerrarConEscape);
    };
  }, []);

  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [imagenes, setImagenes] = useState<ImagenProducto[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [actualizandoPedidoId, setActualizandoPedidoId] = useState<string | null>(null);
  const [pedidoExpandidoId, setPedidoExpandidoId] = useState<string | null>(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const registroProductoEnCurso = useRef(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [guardandoCategoria, setGuardandoCategoria] = useState(false);
  const [productoProcesandoId, setProductoProcesandoId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Formulario de productos
  const [nombreNuevo, setNombreNuevo] = useState("");
  const [descripcionNueva, setDescripcionNueva] = useState("");
  const [precioNuevo, setPrecioNuevo] = useState("");
  const [categoriaNueva, setCategoriaNueva] = useState("");

  // Fotografías seleccionadas para el producto
  const [fotografiasProducto, setFotografiasProducto] = useState<File[]>([]);

  const inputFotografiasRef = useRef<HTMLInputElement>(null);
 const [fotografiaPrincipalIndex, setFotografiaPrincipalIndex] = useState(0);
 const [actualizandoPrincipalId, setActualizandoPrincipalId] = useState<string | null>(null);
  const vistasPreviasProducto = useMemo(
    () => fotografiasProducto.map((archivo) => URL.createObjectURL(archivo)),
    [fotografiasProducto],
  );

  // Generar y liberar las vistas previas de las fotografías
  useEffect(() => {
    return () => {
      vistasPreviasProducto.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [vistasPreviasProducto]);

  // Formulario de categorías
  const [nombreCategoriaNueva, setNombreCategoriaNueva] = useState("");
  const [descripcionCategoriaNueva, setDescripcionCategoriaNueva] =
    useState("");
  const [categoriaEditando, setCategoriaEditando] = useState<string | null>(
    null,
  );

  // Formulario de fotografías
  const [productoImagenId, setProductoImagenId] = useState("");
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [claveInputArchivo, setClaveInputArchivo] = useState(0);

  const [supabase] = useState(() => createClient());

  // Configuración de la tienda
  const [configuracionCargada, setConfiguracionCargada] = useState(false);
  const [guardandoConfiguracion, setGuardandoConfiguracion] = useState(false);

  const [nombreNegocio, setNombreNegocio] = useState("");
  const [descripcionNegocio, setDescripcionNegocio] = useState("");
  const [esloganNegocio, setEsloganNegocio] = useState("");
  const [whatsappNegocio, setWhatsappNegocio] = useState("");

  const [tituloPortada, setTituloPortada] = useState("");
  const [descripcionPortada, setDescripcionPortada] = useState("");


  const [modoFotografias, setModoFotografias] = useState<"directa" | "editor">(
    "directa",
  );


  // Guardar configuración de la tienda
  async function guardarConfiguracion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (guardandoConfiguracion) return;

    setGuardandoConfiguracion(true);
    setError("");
    setMensaje("");

    try {
      // Leer la configuración actual para conservar otros apartados
      const { data: existente, error: errorLectura } = await supabase
        .from("configuracion_tienda")
        .select("configuracion")
        .eq("tienda_id", tiendaId)
        .maybeSingle();

      if (errorLectura) throw errorLectura;

      const configuracionActual = existente?.configuracion ?? {};

      const nuevaConfiguracion = {
        ...configuracionActual,
        identidad: {
          ...(configuracionActual.identidad ?? {}),
          nombre: nombreNegocio.trim(),
          descripcion: descripcionNegocio.trim(),
          eslogan: esloganNegocio.trim(),
          whatsapp: whatsappNegocio.trim(),
        },
        portada: {
          ...(configuracionActual.portada ?? {}),
          titulo: tituloPortada.trim(),
          descripcion: descripcionPortada.trim(),
        },
      };

      const { error: errorGuardado } = await supabase
        .from("configuracion_tienda")
        .upsert(
          {
            tienda_id: tiendaId,
            configuracion: nuevaConfiguracion,
          },
          { onConflict: "tienda_id" },
        );

      if (errorGuardado) throw errorGuardado;

      setMensaje("La configuración se guardó correctamente.");
    } catch (error) {
      console.error("Error al guardar configuración:", error);
      setError("No se pudo guardar la configuración. Inténtalo nuevamente.");
    } finally {
      setGuardandoConfiguracion(false);
    }
  }


  const opciones = [
    { nombre: "Inicio", icono: "🏠" },
    { nombre: "Productos", icono: "💐" },
    { nombre: "Categorías", icono: "🏷️" },
    { nombre: "Fotografías", icono: "🖼️" },
    { nombre: "Configuración", icono: "⚙️" },
    { nombre: "Pedidos", icono: "📦" },
  ];

  // Cargar configuración de la tienda
  useEffect(() => {
    let cancelado = false;

    async function cargarConfiguracion() {
      setConfiguracionCargada(false);

      const { data, error } = await supabase
        .from("configuracion_tienda")
        .select("configuracion")
        .eq("tienda_id", tiendaId)
        .maybeSingle();

      if (cancelado) return;

      if (error) {
        setError("No se pudo cargar la configuración de la tienda.");
        return;
      }

      const config = data?.configuracion ?? {};
      const identidad = config.identidad ?? {};
      const portada = config.portada ?? {};

      setNombreNegocio(identidad.nombre ?? "");
      setDescripcionNegocio(identidad.descripcion ?? "");
      setEsloganNegocio(identidad.eslogan ?? "");
      setWhatsappNegocio(identidad.whatsapp ?? "");

      setTituloPortada(portada.titulo ?? "");
      setDescripcionPortada(portada.descripcion ?? "");

      setConfiguracionCargada(true);
    }

    cargarConfiguracion();

    return () => {
      cancelado = true;
    };
  }, [supabase, tiendaId]);


  // Cargar productos, categorías y fotografías
  useEffect(() => {
    let cancelado = false;

    async function cargarDatos() {
      setCargando(true);
      setError("");

      const [respuestaProductos, respuestaCategorias, respuestaImagenes] =
        await Promise.all([
          supabase
            .from("productos")
            .select(
              "id, codigo_producto, nombre, descripcion, precio, activo, categoria_id, orden",
            )
            .eq("tienda_id", tiendaId)
            .order("orden", { ascending: true }),

          supabase
            .from("categorias")
            .select("id, nombre, descripcion, slug, activo, orden")
            .eq("tienda_id", tiendaId)
            .order("orden", { ascending: true }),

          supabase
            .from("producto_imagenes")
            .select(
              "id, producto_id, imagen_url, imagen_original_url, es_principal, orden",
            )
            .eq("tienda_id", tiendaId)
            .order("orden", { ascending: true }),
        ]);

      if (cancelado) return;

      if (
        respuestaProductos.error ||
        respuestaCategorias.error ||
        respuestaImagenes.error
      ) {
        setError(
          "No se pudieron cargar todos los datos de la tienda. " +
            (respuestaProductos.error?.message ??
              respuestaCategorias.error?.message ??
              respuestaImagenes.error?.message ??
              ""),
        );
      } else {
        const productosCargados = (respuestaProductos.data ?? []) as Producto[];

        const categoriasCargadas = (respuestaCategorias.data ??
          []) as Categoria[];

        setProductos(productosCargados);
        setCategorias(categoriasCargadas);
        setImagenes((respuestaImagenes.data ?? []) as ImagenProducto[]);

        const primeraCategoriaActiva = categoriasCargadas.find(
          (categoria) => categoria.activo,
        );

        if (primeraCategoriaActiva) {
          setCategoriaNueva(primeraCategoriaActiva.id);
        }

        if (productosCargados.length > 0) {
          setProductoImagenId(productosCargados[0].id);
        }
      }

      setCargando(false);
    }

    cargarDatos();

    return () => {
      cancelado = true;
    };
  }, [supabase, tiendaId]);


  // Cargar pedidos de la tienda desde la API administrativa
  async function cargarPedidosAdministrativos() {
    setCargandoPedidos(true);

    try {
      const respuesta = await fetch("/api/admin/pedidos", {
        method: "GET",
        cache: "no-store",
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.error || "No se pudieron cargar los pedidos.");
      }

      setPedidos((resultado.pedidos ?? []) as Pedido[]);
    } catch (error) {
      console.error("Error al cargar pedidos:", error);
      setError("No se pudieron cargar los pedidos. Inténtalo nuevamente.");
    } finally {
      setCargandoPedidos(false);
    }
  }

  // Consultar pedidos al abrir el panel y cuando cambia la tienda
  useEffect(() => {
    cargarPedidosAdministrativos();
  }, [tiendaId]);

  // Actualizar el estado de un pedido
  async function actualizarEstadoPedido(
    pedidoId: string,
    nuevoEstado: EstadoPedido,
  ) {
    if (actualizandoPedidoId) return;

    setActualizandoPedidoId(pedidoId);
    setError("");
    setMensaje("");

    try {
      const respuesta = await fetch("/api/admin/pedidos", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pedidoId,
          estado: nuevoEstado,
        }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.error || "No se pudo actualizar el pedido.");
      }

      setPedidos((anteriores) =>
        anteriores.map((pedido) =>
          pedido.id === pedidoId
            ? { ...pedido, estado: nuevoEstado }
            : pedido,
        ),
      );

      setMensaje("El estado del pedido se actualizó correctamente.");
    } catch (error) {
      console.error("Error al actualizar pedido:", error);
      setError("No se pudo actualizar el estado del pedido.");
    } finally {
      setActualizandoPedidoId(null);
    }
  }

  // Seleccionar fotografías para un producto
  function seleccionarFotografiasProducto(archivos: FileList | null) {
  if (!archivos || archivos.length === 0) return;

  setError("");
  const seleccion = Array.from(archivos);
  const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

  const archivoInvalido = seleccion.find(
    (archivo) => !tiposPermitidos.includes(archivo.type),
  );

  if (archivoInvalido) {
    setError("Solo se permiten fotografías JPG, PNG o WEBP.");
    return;
  }

  const archivoGrande = seleccion.find(
    (archivo) => archivo.size > 5 * 1024 * 1024,
  );

  if (archivoGrande) {
    setError("Cada fotografía debe pesar como máximo 5 MB.");
    return;
  }

  setFotografiasProducto((actuales) => {
    if (actuales.length === 0) {
      setFotografiaPrincipalIndex(0);
    }

    return [...actuales, ...seleccion];
  });
}

  // Registrar un producto y subir automáticamente sus fotografías
  async function registrarProducto(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (registroProductoEnCurso.current) return;

    setError("");
    setMensaje("");

    const nombre = nombreNuevo.trim();
    const precio = Number(precioNuevo);

    if (!nombre || !categoriaNueva || !precioNuevo.trim()) {
      setError("Completa el nombre, el precio y la categoría.");
      return;
    }

    if (!Number.isFinite(precio) || precio <= 0) {
      setError("Ingresa un precio válido mayor que cero.");
      return;
    }

    const categoriaValida = categorias.some(
      (categoria) => categoria.id === categoriaNueva && categoria.activo,
    );

    if (!categoriaValida) {
      setError("Selecciona una categoría activa.");
      return;
    }

    registroProductoEnCurso.current = true;
    setGuardando(true);

    const slugBase = nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    try {
      // 1. Registrar primero el producto
      const { data, error: errorRegistro } = await supabase
        .from("productos")
        .insert({
          tienda_id: tiendaId,
          categoria_id: categoriaNueva,
          nombre,
          slug: `${slugBase}-${Date.now()}`,
          descripcion: descripcionNueva.trim() || null,
          precio,
          activo: true,
          orden: productos.length + 1,
        })
        .select("id, codigo_producto, nombre, descripcion, precio, activo, categoria_id, orden")
        .single();

      if (errorRegistro) {
        setError(`No se pudo registrar el producto: ${errorRegistro.message}`);
        return;
      }

      if (!data) {
        setError("Supabase no devolvió los datos del producto registrado.");
        return;
      }

      const productoCreado = data as Producto;

      setProductos((actuales) => [...actuales, productoCreado]);

      // El producto recién creado queda seleccionado
      setProductoImagenId(productoCreado.id);

      // 2. Subir las fotografías seleccionadas
      let fotografiasSubidas = 0;
      const erroresFotografias: string[] = [];

      const indicesOrdenados = fotografiasProducto
        .map((_, indice) => indice)
        .sort((a, b) => {
          if (a === fotografiaPrincipalIndex) return -1;
          if (b === fotografiaPrincipalIndex) return 1;
          return a - b;
        });

      for (let i = 0; i < indicesOrdenados.length; i++) {
        const indiceOriginal = indicesOrdenados[i];
        const archivo = fotografiasProducto[indiceOriginal];

        try {
          const extension = archivo.name.split(".").pop()?.toLowerCase();

          if (
            !extension ||
            !["jpg", "jpeg", "png", "webp"].includes(extension)
          ) {
            erroresFotografias.push(`${archivo.name}: formato no permitido.`);
            continue;
          }

          if (archivo.size > 5 * 1024 * 1024) {
            erroresFotografias.push(
              `${archivo.name}: supera el límite de 5 MB.`,
            );
            continue;
          }

          // Convertir fotografía a WebP antes de subirla
          const archivoWebP = await convertirAWebP(archivo);

          // Ruta: tienda / producto / fotografía WebP
          const identificador =
            typeof crypto.randomUUID === "function"
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

          const nombreArchivo = `${identificador}.webp`;

          const rutaArchivo = `${tiendaId}/${productoCreado.id}/${nombreArchivo}`;

          // Subir únicamente la versión WebP
          const { error: errorSubida } = await supabase.storage
            .from("productos")
            .upload(rutaArchivo, archivoWebP, {
              contentType: "image/webp",
              upsert: false,
            });

          if (errorSubida) {
            erroresFotografias.push(`${archivo.name}: ${errorSubida.message}`);
            continue;
          }

          const { data: urlPublica } = supabase.storage
            .from("productos")
            .getPublicUrl(rutaArchivo);

          const imagenUrl = urlPublica.publicUrl;

          // Registrar relación entre fotografía y producto
          const { data: imagenGuardada, error: errorImagen } = await supabase
            .from("producto_imagenes")
            .insert({
              tienda_id: tiendaId,
              producto_id: productoCreado.id,
              imagen_url: imagenUrl,
              imagen_original_url: null,
              es_principal: fotografiasSubidas === 0,
              orden: i + 1,
            })
            .select(
              "id, producto_id, imagen_url, imagen_original_url, es_principal, orden",
            )
            .single();

          if (errorImagen || !imagenGuardada) {
            await supabase.storage.from("productos").remove([rutaArchivo]);

            erroresFotografias.push(
              `${archivo.name}: ${
                errorImagen?.message ??
                "No se recibieron los datos de la fotografía."
              }`,
            );

            continue;
          }

          setImagenes((actuales) => [
            ...actuales,
            imagenGuardada as ImagenProducto,
          ]);

          fotografiasSubidas++;
        } catch (errorDesconocido) {
          const detalle =
            errorDesconocido instanceof Error
              ? errorDesconocido.message
              : String(errorDesconocido);

          erroresFotografias.push(
            `${archivo.name}: ${detalle}`,
          );
        }
      }

     // 3. Limpiar formulario
      setNombreNuevo("");
      setDescripcionNueva("");
      setPrecioNuevo("");
      setFotografiasProducto([]);
      setFotografiaPrincipalIndex(0);

      // 4. Informar el resultado
      if (erroresFotografias.length > 0) {
        setMensaje(
          `Producto registrado correctamente. Se subieron ${fotografiasSubidas} de ${fotografiasProducto.length} fotografías.`,
        );

        setError(
          `Algunas fotografías no pudieron guardarse:\n${erroresFotografias.join("\n")}`,
        );
      } else if (fotografiasSubidas > 0) {
        setMensaje(
          `¡Producto y ${fotografiasSubidas} fotografía(s) registrada(s) correctamente!`,
        );
      } else {
        setMensaje("¡Producto registrado correctamente!");
      }
    } catch {
      setError("Ocurrió un error inesperado al registrar el producto.");
    } finally {
      registroProductoEnCurso.current = false;
      setGuardando(false);
    }
  }

  // Crear una categoría
  async function registrarCategoria(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMensaje("");

    const nombre = nombreCategoriaNueva.trim();

    if (!nombre) {
      setError("Escribe el nombre de la categoría.");
      return;
    }

    setGuardandoCategoria(true);

    const slugBase = nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    try {
      const { data, error: errorRegistro } = await supabase
        .from("categorias")
        .insert({
          tienda_id: tiendaId,
          nombre,
          descripcion: descripcionCategoriaNueva.trim() || null,
          slug: `${slugBase}-${Date.now()}`,
          activo: true,
          orden: categorias.length + 1,
        })
        .select("id, nombre, descripcion, slug, activo, orden")
        .single();

      if (errorRegistro || !data) {
        setError(
          `No se pudo registrar la categoría: ${
            errorRegistro?.message ?? "No se recibieron datos."
          }`,
        );
        return;
      }

      const nuevaCategoria = data as Categoria;

      setCategorias((actuales) => [...actuales, nuevaCategoria]);
      setCategoriaNueva(nuevaCategoria.id);
      setNombreCategoriaNueva("");
      setDescripcionCategoriaNueva("");

      setMensaje("¡Categoría registrada correctamente!");
    } catch {
      setError("Ocurrió un error inesperado al registrar la categoría.");
    } finally {
      setGuardandoCategoria(false);
    }
  }

  // Preparar una categoría para editar
  function prepararEdicionCategoria(categoria: Categoria) {
    setCategoriaEditando(categoria.id);
    setNombreCategoriaNueva(categoria.nombre);
    setDescripcionCategoriaNueva(categoria.descripcion ?? "");
    setError("");
    setMensaje("");
  }

  // Cancelar edición
  function cancelarEdicionCategoria() {
    setCategoriaEditando(null);
    setNombreCategoriaNueva("");
    setDescripcionCategoriaNueva("");
  }

  // Actualizar una categoría
  async function actualizarCategoria(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!categoriaEditando) return;

    setError("");
    setMensaje("");

    const nombre = nombreCategoriaNueva.trim();

    if (!nombre) {
      setError("El nombre de la categoría es obligatorio.");
      return;
    }

    setGuardandoCategoria(true);

    try {
      const { data, error: errorActualizacion } = await supabase
        .from("categorias")
        .update({
          nombre,
          descripcion: descripcionCategoriaNueva.trim() || null,
        })
        .eq("id", categoriaEditando)
        .eq("tienda_id", tiendaId)
        .select("id, nombre, descripcion, slug, activo, orden")
        .single();

      if (errorActualizacion || !data) {
        setError(
          `No se pudo actualizar la categoría: ${
            errorActualizacion?.message ?? "No se recibieron datos."
          }`,
        );
        return;
      }

      setCategorias((actuales) =>
        actuales.map((categoria) =>
          categoria.id === categoriaEditando ? (data as Categoria) : categoria,
        ),
      );

      cancelarEdicionCategoria();
      setMensaje("¡Categoría actualizada correctamente!");
    } catch {
      setError("Ocurrió un error inesperado al actualizar la categoría.");
    } finally {
      setGuardandoCategoria(false);
    }
  }
    // Activar o desactivar un producto
  async function cambiarEstadoProducto(producto: Producto) {
    if (productoProcesandoId) return;

    setError("");
    setMensaje("");
    setProductoProcesandoId(producto.id);

    try {
      const nuevoEstado = !producto.activo;

      const { error: errorEstado } = await supabase
        .from("productos")
        .update({ activo: nuevoEstado })
        .eq("id", producto.id)
        .eq("tienda_id", tiendaId);

      if (errorEstado) throw errorEstado;

      setProductos((actuales) =>
        actuales.map((item) =>
          item.id === producto.id
            ? { ...item, activo: nuevoEstado }
            : item,
        ),
      );

      setMensaje(
        nuevoEstado
          ? "Producto activado correctamente."
          : "Producto desactivado. Ya no aparecerá en la tienda.",
      );
    } catch (error) {
      console.error("Error al cambiar estado del producto:", error);
      setError("No se pudo cambiar el estado del producto.");
    } finally {
      setProductoProcesandoId(null);
    }
  }

  // Eliminar un producto únicamente si no tiene pedidos asociados
  async function eliminarProducto(producto: Producto) {
    if (productoProcesandoId) return;

    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`,
    );

    if (!confirmar) return;

    setError("");
    setMensaje("");
    setProductoProcesandoId(producto.id);

    try {
      // Comprobar si el producto aparece en pedidos
      const { count, error: errorPedidos } = await supabase
        .from("pedido_detalles")
        .select("producto_id", { count: "exact", head: true })
        .eq("tienda_id", tiendaId)
        .eq("producto_id", producto.id);

      if (errorPedidos) {
        throw new Error(
          "No se pudo comprobar si el producto tiene pedidos. No se eliminó.",
        );
      }

      if ((count ?? 0) > 0) {
        setError(
          `No se puede eliminar "${producto.nombre}" porque aparece en pedidos. Puedes desactivarlo para ocultarlo de la tienda.`,
        );
        return;
      }

      // Obtener las rutas de las fotografías guardadas en nuestro bucket
      const fotografiasProducto = imagenes.filter(
        (imagen) => imagen.producto_id === producto.id,
      );

      const marcador = "/storage/v1/object/public/productos/";
      const prefijoEsperado = `${tiendaId}/${producto.id}/`;

      const rutasArchivos = fotografiasProducto
        .map((imagen) => {
          try {
            const url = new URL(imagen.imagen_url);
            const posicion = url.pathname.indexOf(marcador);

            if (posicion === -1) return null;

            const ruta = decodeURIComponent(
              url.pathname.slice(posicion + marcador.length),
            );

            return ruta.startsWith(prefijoEsperado) ? ruta : null;
          } catch {
            return null;
          }
        })
        .filter((ruta): ruta is string => ruta !== null);

      // Eliminar el producto. Supabase eliminará sus registros de imágenes
      // relacionados mediante la relación CASCADE existente.
      const { data: productoEliminado, error: errorEliminacion } =
        await supabase
          .from("productos")
          .delete()
          .eq("id", producto.id)
          .eq("tienda_id", tiendaId)
          .select("id")
          .maybeSingle();

      if (errorEliminacion) throw errorEliminacion;

      if (!productoEliminado) {
        throw new Error(
          "No se eliminó el producto. Verifica tus permisos y vuelve a intentarlo.",
        );
      }

      // Retirar los archivos físicos del bucket
      let avisoFotografias = "";

      if (rutasArchivos.length > 0) {
        const { error: errorStorage } = await supabase.storage
          .from("productos")
          .remove(rutasArchivos);

        if (errorStorage) {
          console.error("No se pudieron retirar algunas fotografías:", errorStorage);
          avisoFotografias =
            " El producto fue eliminado, pero algunas fotografías no pudieron retirarse del almacenamiento.";
        }
      }

      setProductos((actuales) =>
        actuales.filter((item) => item.id !== producto.id),
      );

      setImagenes((actuales) =>
        actuales.filter((imagen) => imagen.producto_id !== producto.id),
      );

      setMensaje(`Producto eliminado correctamente.${avisoFotografias}`);
    } catch (error) {
      console.error("Error al eliminar producto:", error);
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el producto.",
      );
    } finally {
      setProductoProcesandoId(null);
    }
  }

  // Activar o desactivar una categoría
  async function cambiarEstadoCategoria(categoria: Categoria) {
    setError("");
    setMensaje("");

    const nuevoEstado = !categoria.activo;

    if (!nuevoEstado) {
      const { count, error: errorProductos } = await supabase
        .from("productos")
        .select("id", { count: "exact", head: true })
        .eq("tienda_id", tiendaId)
        .eq("categoria_id", categoria.id)
        .eq("activo", true);

      if (errorProductos) {
        setError(
          `No se pudo verificar sus productos: ${errorProductos.message}`,
        );
        return;
      }

      if ((count ?? 0) > 0) {
        setError(
          "No puedes desactivar esta categoría porque tiene productos activos. Primero desactiva o cambia de categoría esos productos.",
        );
        return;
      }
    }

    const { error: errorEstado } = await supabase
      .from("categorias")
      .update({ activo: nuevoEstado })
      .eq("id", categoria.id)
      .eq("tienda_id", tiendaId);

    if (errorEstado) {
      setError(`No se pudo cambiar el estado: ${errorEstado.message}`);
      return;
    }

    setCategorias((actuales) =>
      actuales.map((item) =>
        item.id === categoria.id ? { ...item, activo: nuevoEstado } : item,
      ),
    );

    if (!nuevoEstado && categoriaNueva === categoria.id) {
      setCategoriaNueva("");
    }

    setMensaje(
      nuevoEstado
        ? "Categoría activada correctamente."
        : "Categoría desactivada correctamente.",
    );
  }

  // Eliminar categoría solo si no tiene productos asociados
  async function eliminarCategoria(categoria: Categoria) {
    setError("");
    setMensaje("");

    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar la categoría "${categoria.nombre}"? Esta acción no se puede deshacer.`,
    );

    if (!confirmar) return;

    const { count, error: errorProductos } = await supabase
      .from("productos")
      .select("id", { count: "exact", head: true })
      .eq("tienda_id", tiendaId)
      .eq("categoria_id", categoria.id);

    if (errorProductos) {
      setError(`No se pudo verificar sus productos: ${errorProductos.message}`);
      return;
    }

    if ((count ?? 0) > 0) {
      setError(
        "No se puede eliminar esta categoría porque tiene productos asociados. Puedes desactivarla si ya no deseas utilizarla.",
      );
      return;
    }

    const { error: errorEliminacion } = await supabase
      .from("categorias")
      .delete()
      .eq("id", categoria.id)
      .eq("tienda_id", tiendaId);

    if (errorEliminacion) {
      setError(`No se pudo eliminar la categoría: ${errorEliminacion.message}`);
      return;
    }

    setCategorias((actuales) =>
      actuales.filter((item) => item.id !== categoria.id),
    );

    setMensaje("Categoría eliminada correctamente.");
  }

  // Subir fotografía y vincularla con un producto
  async function subirFotografia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMensaje("");

    if (!productoImagenId) {
      setError("Selecciona un producto.");
      return;
    }

    if (!archivoImagen) {
      setError("Selecciona una fotografía.");
      return;
    }

    const productoExiste = productos.some(
      (producto) => producto.id === productoImagenId,
    );

    if (!productoExiste) {
      setError("El producto seleccionado no pertenece a esta tienda.");
      return;
    }

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

    if (!tiposPermitidos.includes(archivoImagen.type)) {
      setError("Solo se permiten fotografías JPG, PNG o WEBP.");
      return;
    }

    if (archivoImagen.size > 5 * 1024 * 1024) {
      setError("La fotografía no puede superar los 5 MB.");
      return;
    }

    setSubiendoImagen(true);

    let rutaArchivo = "";

    try {
      // Convertir fotografía a WebP antes de subirla
      const archivoWebP = await convertirAWebP(archivoImagen);

      const identificador =
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

      const nombreArchivo = `${identificador}.webp`;

      rutaArchivo = `${tiendaId}/${productoImagenId}/${nombreArchivo}`;

      const { error: errorSubida } = await supabase.storage
        .from("productos")
        .upload(rutaArchivo, archivoWebP, {
          cacheControl: "3600",
          contentType: "image/webp",
          upsert: false,
        });

      if (errorSubida) {
        setError(`No se pudo subir la fotografía: ${errorSubida.message}`);
        return;
      }

      const { data: urlPublica } = supabase.storage
        .from("productos")
        .getPublicUrl(rutaArchivo);

      const imagenUrl = urlPublica.publicUrl;

      const imagenesDelProducto = imagenes.filter(
        (imagen) => imagen.producto_id === productoImagenId,
      );

      const { data, error: errorRegistro } = await supabase
        .from("producto_imagenes")
        .insert({
          tienda_id: tiendaId,
          producto_id: productoImagenId,
          imagen_url: imagenUrl,
          es_principal: imagenesDelProducto.length === 0,
          orden: imagenesDelProducto.length + 1,
        })
        .select(
          "id, producto_id, imagen_url, imagen_original_url, es_principal, orden",
        )
        .single();

      if (errorRegistro || !data) {
        await supabase.storage.from("productos").remove([rutaArchivo]);

        setError(
          `La fotografía se subió, pero no se pudo registrar: ${
            errorRegistro?.message ?? "Supabase no devolvió los datos."
          }`,
        );
        return;
      }

      setImagenes((actuales) => [...actuales, data as ImagenProducto]);

      setArchivoImagen(null);
      setClaveInputArchivo((actual) => actual + 1);

      setMensaje("¡Fotografía subida y vinculada correctamente!");
    } catch (errorDesconocido) {
      if (rutaArchivo) {
        try {
          await supabase.storage.from("productos").remove([rutaArchivo]);
        } catch (errorLimpieza) {
          console.error("Error al limpiar Storage:", errorLimpieza);
        }
      }

      const detalle =
        errorDesconocido instanceof Error
          ? errorDesconocido.message
          : String(errorDesconocido);

      console.error("Error al subir fotografía:", errorDesconocido);
      setError(`No se pudo subir la fotografía: ${detalle}`);
    } finally {
      setSubiendoImagen(false);
    }
  }

  // Cambiar la fotografía principal de un producto
  async function marcarFotografiaPrincipal(imagen: ImagenProducto) {
    setError("");
    setMensaje("");

    const principalAnterior = imagenes.find(
      (actual) =>
        actual.producto_id === imagen.producto_id && actual.es_principal,
    );

    if (principalAnterior?.id === imagen.id) return;

    setActualizandoPrincipalId(imagen.id);

    try {
      const { error: errorDesmarcar } = await supabase
        .from("producto_imagenes")
        .update({ es_principal: false })
        .eq("tienda_id", tiendaId)
        .eq("producto_id", imagen.producto_id);

      if (errorDesmarcar) {
        setError(`No se pudo cambiar la fotografía principal: ${errorDesmarcar.message}`);
        return;
      }

      const { error: errorMarcar } = await supabase
        .from("producto_imagenes")
        .update({ es_principal: true })
        .eq("id", imagen.id)
        .eq("tienda_id", tiendaId)
        .eq("producto_id", imagen.producto_id);

      if (errorMarcar) {
        if (principalAnterior) {
          await supabase
            .from("producto_imagenes")
            .update({ es_principal: true })
            .eq("id", principalAnterior.id)
            .eq("tienda_id", tiendaId)
            .eq("producto_id", imagen.producto_id);
        }

        setError(`No se pudo establecer la nueva fotografía principal: ${errorMarcar.message}`);
        return;
      }

      setImagenes((actuales) =>
        actuales.map((actual) => {
          if (actual.producto_id !== imagen.producto_id) return actual;

          return {
            ...actual,
            es_principal: actual.id === imagen.id,
          };
        }),
      );

      setMensaje("Fotografía principal actualizada correctamente.");
    } catch {
      setError("Ocurrió un error inesperado al cambiar la fotografía principal.");
    } finally {
      setActualizandoPrincipalId(null);
    }
  }

  // Guardar fotografías originales y editadas desde nuestro editor
  async function guardarFotografiasPreparadas(fotografias: ImagenPreparada[]) {
    setError("");
    setMensaje("");

    if (!productoImagenId) {
      setError("Primero selecciona un producto.");
      return;
    }

    if (fotografias.length === 0) {
      setError("No hay fotografías preparadas para guardar.");
      return;
    }

    const productoExiste = productos.some(
      (producto) => producto.id === productoImagenId,
    );

    if (!productoExiste) {
      setError("El producto seleccionado no pertenece a esta tienda.");
      return;
    }

    setSubiendoImagen(true);

    let cantidadGuardada = imagenes.filter(
      (imagen) => imagen.producto_id === productoImagenId,
    ).length;

    try {
      for (const fotografia of fotografias) {
  // El editor ya entrega la fotografía convertida a WebP.
  const archivoEditado = fotografia.editada;

  if (archivoEditado.type !== "image/webp") {
    throw new Error(
      "Una fotografía no está en formato WebP. No se pudo guardar.",
    );
  }

  const identificador =
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const rutaEditada = `${tiendaId}/${productoImagenId}/${identificador}-editada.webp`;

  // Subir únicamente la fotografía WebP.
  const { error: errorEditada } = await supabase.storage
    .from("productos")
    .upload(rutaEditada, archivoEditado, {
      cacheControl: "3600",
      contentType: "image/webp",
      upsert: false,
    });

  if (errorEditada) {
    throw new Error(
      `No se pudo guardar la fotografía: ${errorEditada.message}`,
    );
  }

  const { data: urlEditada } = supabase.storage
    .from("productos")
    .getPublicUrl(rutaEditada);

  // Registrar únicamente la URL WebP.
  const { data, error: errorRegistro } = await supabase
    .from("producto_imagenes")
    .insert({
      tienda_id: tiendaId,
      producto_id: productoImagenId,
      imagen_url: urlEditada.publicUrl,
      imagen_original_url: null,
      es_principal: cantidadGuardada === 0,
      orden: cantidadGuardada + 1,
    })
    .select(
      "id, producto_id, imagen_url, imagen_original_url, es_principal, orden",
    )
    .single();

  if (errorRegistro || !data) {
    await supabase.storage
      .from("productos")
      .remove([rutaEditada]);

    throw new Error(
      `No se pudo registrar la fotografía: ${
        errorRegistro?.message ?? "No se recibieron datos."
      }`,
    );
  }

    setImagenes((actuales) => [...actuales, data as ImagenProducto]);

  cantidadGuardada++;
}

setMensaje(
  `¡Se guardaron correctamente ${fotografias.length} fotografía(s) en formato WebP!`,
);
    } catch (errorDesconocido) {
      setError(
        errorDesconocido instanceof Error
          ? errorDesconocido.message
          : "Ocurrió un error inesperado al guardar las fotografías.",
      );
    } finally {
      setSubiendoImagen(false);
    }
  }

  // Obtener el nombre de una categoría
  function nombreCategoria(categoriaId: string) {
    return (
      categorias.find((categoria) => categoria.id === categoriaId)?.nombre ??
      "Sin categoría"
    );
  }

  // Obtener el nombre de un producto
  function nombreProducto(productoId: string) {
    return (
      productos.find((producto) => producto.id === productoId)?.nombre ??
      "Producto no encontrado"
    );
  }

  return (
    <main className="flex min-h-screen bg-[#fffaf9] text-[#513b40]">
      {menuAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMenuAbierto(false)}
          className="fixed inset-0 z-40 bg-black/40"
        />
      )}
      {/* MENÚ LATERAL */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[min(78vw,310px)] bg-white p-6 shadow-2xl transition-transform duration-300 ${
          menuAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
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
              onClick={() => {
                setSeccion(opcion.nombre);
                setError("");
                setMensaje("");
                setMenuAbierto(false);
              }}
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
          <Link
            href="/"
            className="font-medium text-gray-500 hover:text-pink-700"
          >
            ← Volver a la tienda
          </Link>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <section className="min-h-screen w-full flex-1 p-4 sm:p-6 lg:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-pink-200 bg-white text-pink-800 shadow-sm transition hover:bg-pink-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <div>
            <h2 className="text-3xl font-bold">{seccion}</h2>
            <p className="mt-1 text-gray-500">
              Panel de administración de Florería Ángela
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="rounded-full bg-pink-100 px-4 py-2 text-sm font-medium text-pink-800">
              Administrador
            </span>

            <BotonCerrarSesion />
          </div>
        </header>

        {/* MENSAJES DE ERROR */}
        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {cargando ? (
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            Cargando información de la tienda...
          </div>
        ) : (
          <>
            {/* PEDIDOS */}
            {seccion === "Pedidos" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">
                      Gestión de pedidos
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Consulta las compras y actualiza su estado.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={cargarPedidosAdministrativos}
                    disabled={cargandoPedidos}
                    className="rounded-xl border border-pink-200 bg-white px-4 py-2 font-medium text-pink-700 transition hover:bg-pink-50 disabled:opacity-50"
                  >
                    {cargandoPedidos ? "Actualizando..." : "↻ Actualizar pedidos"}
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Pedidos recibidos</p>
                    <p className="mt-2 text-3xl font-bold text-pink-700">
                      {pedidos.length}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Pendientes</p>
                    <p className="mt-2 text-3xl font-bold text-amber-600">
                      {pedidos.filter((pedido) => pedido.estado === "pendiente").length}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Entregados</p>
                    <p className="mt-2 text-3xl font-bold text-green-600">
                      {pedidos.filter((pedido) => pedido.estado === "entregado").length}
                    </p>
                  </div>
                </div>

                {cargandoPedidos && pedidos.length === 0 ? (
                  <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
                    Cargando pedidos...
                  </div>
                ) : pedidos.length === 0 ? (
                  <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
                    <p className="text-4xl">📦</p>
                    <h4 className="mt-3 font-semibold text-gray-800">
                      Todavía no hay pedidos
                    </h4>
                    <p className="mt-1 text-sm text-gray-500">
                      Cuando tus clientes realicen compras, aparecerán aquí.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pedidos.map((pedido) => (
                      <article
                        key={pedido.id}
                        className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm"
                      >
                        <div className="flex flex-col gap-4 p-4 sm:p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                Pedido
                              </p>
                              <h4 className="text-xl font-bold text-pink-800">
                                #{pedido.numero_pedido}
                              </h4>
                              <p className="mt-1 text-xs text-gray-500">
                                {new Date(pedido.created_at).toLocaleString("es-PE")}
                              </p>
                            </div>

                            <div className="text-left sm:text-right">
                              <p className="text-xs text-gray-500">Total</p>
                              <p className="text-xl font-bold text-gray-800">
                                {new Intl.NumberFormat("es-PE", {
                                  style: "currency",
                                  currency: pedido.moneda || "PEN",
                                }).format(pedido.total)}
                              </p>
                              <p className="text-xs text-gray-500">
                                {pedido.unidades} unidad(es)
                              </p>
                            </div>
                          </div>

                          <div className="grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
                            <div>
                              <p className="text-xs text-gray-400">Cliente</p>
                              <p className="font-semibold text-gray-800">
                                {pedido.cliente_nombre}
                              </p>
                              <p className="text-sm text-gray-600">
                                {pedido.cliente_telefono}
                              </p>
                            </div>

                            <div>
                              <label className="mb-1 block text-xs text-gray-400">
                                Estado del pedido
                              </label>
                              <select
                                value={pedido.estado}
                                disabled={actualizandoPedidoId !== null}
                                onChange={(e) =>
                                  actualizarEstadoPedido(
                                    pedido.id,
                                    e.target.value as EstadoPedido,
                                  )
                                }
                                className="w-full rounded-xl border border-pink-200 bg-white p-2.5 text-sm font-semibold text-gray-800 disabled:opacity-50"
                              >
                                <option value="pendiente">Pendiente</option>
                                <option value="confirmado">Confirmado</option>
                                <option value="preparando">En preparación</option>
                                <option value="listo">Listo</option>
                                <option value="enviado">Enviado</option>
                                <option value="entregado">Entregado</option>
                                <option value="cancelado">Cancelado</option>
                              </select>
                              {actualizandoPedidoId === pedido.id && (
                                <p className="mt-1 text-xs text-pink-600">
                                  Actualizando estado...
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setPedidoExpandidoId(
                                pedidoExpandidoId === pedido.id ? null : pedido.id,
                              )
                            }
                            className="flex w-full items-center justify-between rounded-xl bg-pink-50 px-4 py-3 text-sm font-semibold text-pink-800 transition hover:bg-pink-100"
                          >
                            <span>
                              {pedidoExpandidoId === pedido.id
                                ? "Ocultar detalles"
                                : "Ver detalles del pedido"}
                            </span>
                            <span>
                              {pedidoExpandidoId === pedido.id ? "▲" : "▼"}
                            </span>
                          </button>
                        </div>

                        {pedidoExpandidoId === pedido.id && (
                          <div className="space-y-5 border-t border-pink-100 bg-[#fffdfc] p-4 sm:p-5">
                            <div>
                              <h5 className="font-bold text-gray-800">
                                Datos de entrega
                              </h5>
                              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                                <p>
                                  <span className="text-gray-500">Dirección:</span>
                                  <br />
                                  <span className="font-medium text-gray-800">
                                    {pedido.direccion}
                                  </span>
                                </p>
                                <p>
                                  <span className="text-gray-500">Ubicación:</span>
                                  <br />
                                  <span className="font-medium text-gray-800">
                                    {[pedido.distrito, pedido.provincia, pedido.departamento]
                                      .filter(Boolean)
                                      .join(", ")}
                                  </span>
                                </p>
                                <p>
                                  <span className="text-gray-500">Referencia:</span>
                                  <br />
                                  <span className="text-gray-800">
                                    {pedido.referencia || "Sin referencia"}
                                  </span>
                                </p>
                                <p>
                                  <span className="text-gray-500">Fecha de entrega:</span>
                                  <br />
                                  <span className="font-medium text-gray-800">
                                    {pedido.fecha_entrega || "No especificada"}
                                  </span>
                                </p>
                                <p>
                                  <span className="text-gray-500">Horario:</span>
                                  <br />
                                  <span className="font-medium text-gray-800">
                                    {pedido.horario_entrega || "No especificado"}
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="border-t border-gray-100 pt-4">
                              <h5 className="font-bold text-gray-800">
                                Productos del pedido
                              </h5>

                              <div className="mt-3 space-y-3">
                                {pedido.detalles.map((detalle) => (
                                  <div
                                    key={detalle.id}
                                    className="rounded-xl border border-gray-100 bg-white p-4"
                                  >
                                    <div className="flex flex-wrap justify-between gap-2">
                                      <div>
                                        <p className="font-semibold text-gray-800">
                                          {detalle.nombre_producto}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          Código: {detalle.codigo_producto}
                                        </p>
                                        <p className="mt-1 text-sm text-gray-600">
                                          Cantidad: {detalle.cantidad}
                                        </p>
                                      </div>
                                      <p className="font-bold text-pink-700">
                                        {new Intl.NumberFormat("es-PE", {
                                          style: "currency",
                                          currency: pedido.moneda || "PEN",
                                        }).format(detalle.subtotal)}
                                      </p>
                                    </div>

                                    {detalle.arreglos.length > 0 && (
                                      <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                                        <p className="text-sm font-semibold text-gray-700">
                                          Personalización de arreglos
                                        </p>

                                        {detalle.arreglos.map((arreglo) => (
                                          <div
                                            key={arreglo.id}
                                            className="rounded-lg bg-pink-50 p-3 text-sm"
                                          >
                                            <p className="font-semibold text-pink-900">
                                              Unidad {arreglo.numero_unidad}
                                            </p>
                                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                              <p>
                                                <span className="text-gray-500">Destinatario:</span>{" "}
                                                {arreglo.destinatario || "No indicado"}
                                              </p>
                                              <p>
                                                <span className="text-gray-500">Teléfono:</span>{" "}
                                                {arreglo.telefono_destinatario || "No indicado"}
                                              </p>
                                              <p>
                                                <span className="text-gray-500">Remitente:</span>{" "}
                                                {arreglo.remitente_secreto
                                                  ? "Secreto"
                                                  : arreglo.remitente || "No indicado"}
                                              </p>
                                            </div>
                                            {arreglo.dedicatoria && (
                                              <p className="mt-2 whitespace-pre-wrap">
                                                <span className="font-medium">Dedicatoria:</span>{" "}
                                                {arreglo.dedicatoria}
                                              </p>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap justify-between gap-2 border-t border-gray-100 pt-4 text-sm">
                              <span className="text-gray-500">Subtotal</span>
                              <span className="font-semibold text-gray-800">
                                {new Intl.NumberFormat("es-PE", {
                                  style: "currency",
                                  currency: pedido.moneda || "PEN",
                                }).format(pedido.subtotal)}
                              </span>

                              <span className="text-gray-500">Delivery</span>
                              <span className="font-semibold text-gray-800">
                                {pedido.costo_delivery === null
                                  ? "Por coordinar"
                                  : new Intl.NumberFormat("es-PE", {
                                      style: "currency",
                                      currency: pedido.moneda || "PEN",
                                    }).format(pedido.costo_delivery)}
                              </span>

                              <span className="font-bold text-gray-800">Total</span>
                              <span className="font-bold text-pink-700">
                                {new Intl.NumberFormat("es-PE", {
                                  style: "currency",
                                  currency: pedido.moneda || "PEN",
                                }).format(pedido.total)}
                              </span>
                            </div>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
            {/* INICIO */}
            {seccion === "Inicio" && (
              <div className="grid gap-6 md:grid-cols-3">
                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-gray-500">Productos registrados</p>
                  <p className="mt-3 text-4xl font-bold text-pink-700">
                    {productos.length}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-gray-500">Categorías</p>
                  <p className="mt-3 text-4xl font-bold text-pink-700">
                    {categorias.length}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-gray-500">Estado de la tienda</p>
                  <p className="mt-3 text-xl font-bold text-green-600">
                    Activa
                  </p>
                </div>
              </div>
            )}

            {/* PRODUCTOS */}
            {seccion === "Productos" && (
              <div className="rounded-2xl bg-white p-8 shadow-sm">
                <form
                  onSubmit={registrarProducto}
                  className="mb-8 rounded-2xl border border-pink-100 bg-pink-50/40 p-6"
                >
                  <h3 className="mb-5 text-xl font-semibold">
                    Registrar nuevo producto
                  </h3>

                  {/* SELECCIÓN DE FOTOGRAFÍAS */}
                  <div className="mb-5 rounded-xl border border-dashed border-pink-300 bg-white p-5">
                    <label
                      htmlFor="fotografias-producto"
                      className="mb-2 block font-semibold"
                    >
                      Fotografías del producto
                    </label>

                    <p className="mb-3 text-sm text-gray-500">
                      Selecciona una o varias fotografías desde tu computadora o
                      celular. Formatos JPG, PNG o WEBP; máximo 5 MB cada una.
                    </p>

                    <input
                      id="fotografias-producto"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) =>
                        seleccionarFotografiasProducto(e.target.files)
                      }
                      className="block w-full text-sm"
                    />

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {vistasPreviasProducto.map((url, indice) => (
                        <div
                          key={`${url}-${indice}`}
                          className="overflow-hidden rounded-xl border bg-gray-50"
                        >
                          <img
                            src={url}
                            alt={`Vista previa ${indice + 1}`}
                            className="h-32 w-full object-cover"
                          />

                          <p className="truncate px-2 py-1 text-xs text-gray-600">
                            {fotografiasProducto[indice]?.name}
                          </p>

                          {fotografiaPrincipalIndex === indice ? (
                            <p className="px-2 py-2 text-center text-xs font-bold text-pink-700">
                              ★ Fotografía principal
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setFotografiaPrincipalIndex(indice)}
                              className="w-full px-2 py-2 text-xs font-medium text-pink-700 hover:bg-pink-50"
                            >
                              Elegir como principal
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              const nuevasFotografias = fotografiasProducto.filter(
                                (_, i) => i !== indice,
                              );

                              setFotografiasProducto(nuevasFotografias);

                              setFotografiaPrincipalIndex((actual) => {
                                if (actual === indice) return Math.max(0, indice - 1);
                                if (actual > indice) return actual - 1;
                                return actual;
                              });
                            }}
                            className="w-full border-t px-2 py-2 text-xs text-red-600 hover:bg-red-50"
                          >
                            Quitar fotografía
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => inputFotografiasRef.current?.click()}
                        className="flex min-h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-pink-300 bg-pink-50 p-4 text-pink-700 hover:bg-pink-100"
                      >
                        <span className="text-4xl">＋</span>
                        <span className="mt-2 text-sm font-semibold">
                          Agregar fotos
                        </span>
                      </button>
                    </div>

                    <input
                      ref={inputFotografiasRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) => {
                        seleccionarFotografiasProducto(e.target.files);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />  
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Nombre del producto"
                        value={nombreNuevo}
                        onChange={(e) => setNombreNuevo(e.target.value)}
                        required
                        className="w-full rounded-xl border bg-white p-3 outline-none focus:border-pink-400"
                      />

                      <p className="text-xs leading-relaxed text-gray-500">
                        Escribe un nombre claro que identifique el producto.
                        Incluye características importantes como tipo, flor,
                        material, presentación o modelo. Este nombre ayudará
                        a los clientes a encontrarlo mediante el buscador.
                      </p>
                    </div>

                    <input
                      type="number"
                      placeholder="Precio en soles"
                      min="0.01"
                      step="0.01"
                      value={precioNuevo}
                      onChange={(e) => setPrecioNuevo(e.target.value)}
                      required
                      className="rounded-xl border bg-white p-3 outline-none focus:border-pink-400"
                    />

                    <select
                      value={categoriaNueva}
                      onChange={(e) => setCategoriaNueva(e.target.value)}
                      required
                      className="rounded-xl border bg-white p-3 outline-none focus:border-pink-400"
                    >
                      <option value="">Seleccionar categoría</option>

                      {categorias
                        .filter((categoria) => categoria.activo)
                        .map((categoria) => (
                          <option key={categoria.id} value={categoria.id}>
                            {categoria.nombre}
                          </option>
                        ))}
                    </select>

                   <div className="space-y-2">
                      <textarea
                        placeholder="Descripción del producto"
                        value={descripcionNueva}
                        onChange={(e) => setDescripcionNueva(e.target.value)}
                        rows={3}
                        className="w-full rounded-xl border bg-white p-3 outline-none focus:border-pink-400"
                      />

                      <p className="text-xs leading-relaxed text-gray-500">
                        Aquí puedes explicar los detalles, cantidades,
                        materiales, beneficios y opciones de personalización.
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      guardando ||
                      !categorias.some((categoria) => categoria.activo)
                    }
                    className="mt-5 rounded-xl bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {guardando ? "Guardando..." : "＋ Registrar producto"}
                  </button>

                  {!categorias.some((categoria) => categoria.activo) && (
                    <p className="mt-3 text-sm text-amber-700">
                      Primero debes registrar o activar una categoría.
                    </p>
                  )}
                </form>

                {mensaje && (
                  <p className="mb-5 rounded-xl bg-green-50 p-4 text-green-700">
                    {mensaje}
                  </p>
                )}

                <div className="mb-6">
                  <h3 className="text-xl font-semibold">
                    Productos de mi tienda
                  </h3>

                  <p className="mt-2 text-gray-500">
                    Aquí se muestran los productos registrados en Supabase.
                  </p>
                </div>

                {productos.length === 0 ? (
                  <p className="rounded-xl bg-gray-50 p-5 text-gray-500">
                    Todavía no hay productos registrados en esta tienda.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {productos.map((producto) => (
                      <div
                        key={producto.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 p-5"
                      >
                        <div>
                          <h4 className="font-semibold text-gray-800">
                            {producto.nombre}
                          </h4>

                          <p className="mt-1 text-xs font-semibold tracking-wide text-pink-700">
                            Código: {producto.codigo_producto}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            {nombreCategoria(producto.categoria_id)}
                          </p>

                          {producto.descripcion && (
                            <p className="mt-1 text-sm text-gray-500">
                              {producto.descripcion}
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <p className="font-bold text-pink-700">
                            {Number(producto.precio).toLocaleString("es-PE", {
                              style: "currency",
                              currency: "PEN",
                            })}
                          </p>

                          <span
                            className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                              producto.activo
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {producto.activo ? "Activo" : "Inactivo"}
                          </span>
                          <div className="mt-3 flex flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => cambiarEstadoProducto(producto)}
                              disabled={productoProcesandoId !== null}
                              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                              {productoProcesandoId === producto.id
                                ? "Procesando..."
                                : producto.activo
                                  ? "Desactivar"
                                  : "Activar"}
                            </button>

                            <button
                              type="button"
                              onClick={() => eliminarProducto(producto)}
                              disabled={productoProcesandoId !== null}
                              className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CATEGORÍAS */}
            {seccion === "Categorías" && (
              <div className="space-y-8">
                <div className="rounded-2xl bg-white p-8 shadow-sm">
                  <h3 className="text-xl font-semibold">
                    {categoriaEditando
                      ? "Editar categoría"
                      : "Registrar nueva categoría"}
                  </h3>

                  <form
                    onSubmit={
                      categoriaEditando
                        ? actualizarCategoria
                        : registrarCategoria
                    }
                    className="mt-6 space-y-4"
                  >
                    <div>
                      <label className="mb-2 block font-medium">
                        Nombre de la categoría
                      </label>

                      <input
                        type="text"
                        value={nombreCategoriaNueva}
                        onChange={(e) =>
                          setNombreCategoriaNueva(e.target.value)
                        }
                        placeholder="Ejemplo: Rosas, Cumpleaños, Bodas..."
                        required
                        className="w-full rounded-xl border bg-white p-3 outline-none focus:border-pink-400"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block font-medium">
                        Descripción (opcional)
                      </label>

                      <textarea
                        value={descripcionCategoriaNueva}
                        onChange={(e) =>
                          setDescripcionCategoriaNueva(e.target.value)
                        }
                        placeholder="Describe brevemente esta categoría"
                        rows={3}
                        className="w-full rounded-xl border bg-white p-3 outline-none focus:border-pink-400"
                      />
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={guardandoCategoria}
                        className="rounded-xl bg-pink-700 px-6 py-3 font-semibold text-white hover:bg-pink-800 disabled:opacity-50"
                      >
                        {guardandoCategoria
                          ? "Guardando..."
                          : categoriaEditando
                            ? "Guardar cambios"
                            : "＋ Crear categoría"}
                      </button>

                      {categoriaEditando && (
                        <button
                          type="button"
                          onClick={cancelarEdicionCategoria}
                          className="rounded-xl border px-6 py-3 font-medium text-gray-600 hover:bg-gray-50"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {mensaje && (
                  <p className="rounded-xl bg-green-50 p-4 text-green-700">
                    {mensaje}
                  </p>
                )}

                <div className="rounded-2xl bg-white p-8 shadow-sm">
                  <h3 className="text-xl font-semibold">
                    Categorías de mi tienda
                  </h3>

                  <p className="mt-2 text-gray-500">
                    Administra las categorías de tu catálogo.
                  </p>

                  {categorias.length === 0 ? (
                    <p className="mt-5 rounded-xl bg-gray-50 p-5 text-gray-500">
                      Todavía no hay categorías registradas.
                    </p>
                  ) : (
                    <div className="mt-6 space-y-4">
                      {categorias.map((categoria) => (
                        <div
                          key={categoria.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 p-5"
                        >
                          <div>
                            <h4 className="font-semibold text-gray-800">
                              {categoria.nombre}
                            </h4>

                            {categoria.descripcion && (
                              <p className="mt-1 text-sm text-gray-500">
                                {categoria.descripcion}
                              </p>
                            )}

                            <span
                              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                                categoria.activo
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {categoria.activo ? "Activa" : "Inactiva"}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                prepararEdicionCategoria(categoria)
                              }
                              className="rounded-lg border border-pink-200 px-4 py-2 text-sm font-medium text-pink-700 hover:bg-pink-50"
                            >
                              Editar
                            </button>

                            <button
                              type="button"
                              onClick={() => cambiarEstadoCategoria(categoria)}
                              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              {categoria.activo ? "Desactivar" : "Activar"}
                            </button>

                            <button
                              type="button"
                              onClick={() => eliminarCategoria(categoria)}
                              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* FOTOGRAFÍAS */}
            {seccion === "Fotografías" && (
              <div className="space-y-8">
                <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                  <h3 className="text-xl font-semibold">
                    Fotografías de productos
                  </h3>

                  <p className="mt-2 text-gray-500">
                    Elige cómo deseas preparar las fotografías de tus productos.
                  </p>

                  <div className="mt-6">
                    <label className="mb-2 block font-medium">
                      Seleccionar producto
                    </label>

                    <select
                      value={productoImagenId}
                      onChange={(e) => {
                        setProductoImagenId(e.target.value);
                        setArchivoImagen(null);
                        setMensaje("");
                        setModoFotografias("directa");
                      }}
                      disabled={productos.length === 0 || subiendoImagen}
                      className="w-full rounded-xl border bg-white p-3 outline-none focus:border-pink-400"
                    >
                      <option value="">Seleccionar producto</option>

                      {productos.map((producto) => (
                        <option key={producto.id} value={producto.id}>
                          {producto.codigo_producto} — {producto.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {productos.length === 0 ? (
                    <p className="mt-5 rounded-xl bg-amber-50 p-4 text-amber-800">
                      Primero debes registrar un producto.
                    </p>
                  ) : productoImagenId ? (
                    <>
                      <div className="mt-8 grid gap-4 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => {
                            setModoFotografias("directa");
                            setMensaje("");
                          }}
                          disabled={subiendoImagen}
                          className={`rounded-2xl border-2 p-5 text-left transition ${
                            modoFotografias === "directa"
                              ? "border-pink-600 bg-pink-50"
                              : "border-gray-200 hover:border-pink-300"
                          }`}
                        >
                          <span className="text-3xl">📤</span>
                          <span className="mt-3 block font-semibold">
                            Subir directamente
                          </span>
                          <span className="mt-1 block text-sm text-gray-500">
                            Utiliza una fotografía que ya tienes preparada.
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setModoFotografias("editor");
                            setArchivoImagen(null);
                            setMensaje("");
                          }}
                          disabled={subiendoImagen}
                          className={`rounded-2xl border-2 p-5 text-left transition ${
                            modoFotografias === "editor"
                              ? "border-pink-600 bg-pink-50"
                              : "border-gray-200 hover:border-pink-300"
                          }`}
                        >
                          <span className="text-3xl">🎨</span>
                          <span className="mt-3 block font-semibold">
                            Editar y subir
                          </span>
                          <span className="mt-1 block text-sm text-gray-500">
                            Mejora, recorta y ajusta tus fotografías antes de
                            guardarlas.
                          </span>
                        </button>
                      </div>

                      {modoFotografias === "directa" && (
                        <div className="mt-6 rounded-2xl border border-gray-200 p-5">
                          <h4 className="font-semibold">
                            Subir fotografía directamente
                          </h4>

                          <p className="mt-2 text-sm text-gray-500">
                            Selecciona una fotografía desde tu computadora o
                            celular. No necesitas utilizar el editor.
                          </p>
                          {mensaje && (
                            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
                              <p className="font-semibold">✓ ¡Configuración actualizada!</p>
                              <p className="mt-1 text-sm">{mensaje}</p>
                            </div>
                          )}

                          <form
                            onSubmit={subirFotografia}
                            className="mt-5 space-y-5"
                          >
                            <div>
                              <label className="mb-2 block font-medium">
                                Seleccionar fotografía
                              </label>

                              <input
                                key={claveInputArchivo}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) =>
                                  setArchivoImagen(e.target.files?.[0] ?? null)
                                }
                                disabled={subiendoImagen}
                                required
                                className="block w-full rounded-xl border bg-white p-3"
                              />

                              <p className="mt-2 text-xs text-gray-500">
                                Formatos JPG, PNG y WEBP. Máximo actual: 5 MB.
                              </p>

                              {archivoImagen && (
                                <p className="mt-2 text-sm text-pink-700">
                                  Archivo seleccionado: {archivoImagen.name}
                                </p>
                              )}
                            </div>

                            <button
                              type="submit"
                              disabled={subiendoImagen || !archivoImagen}
                              className="rounded-xl bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {subiendoImagen
                                ? "Subiendo fotografía..."
                                : "＋ Subir fotografía"}
                            </button>
                          </form>
                        </div>
                      )}

                      {modoFotografias === "editor" && (
                        <div className="mt-6 border-t pt-6">
                          <EditorFotografias
                            onImagesReady={guardarFotografiasPreparadas}
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mt-5 rounded-xl bg-gray-50 p-4 text-gray-600">
                      Selecciona un producto para continuar.
                    </p>
                  )}

                  {mensaje && (
                    <p className="mt-5 rounded-xl bg-green-50 p-4 text-green-700">
                      {mensaje}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                  <h3 className="text-xl font-semibold">
                    Fotografías de mis productos
                  </h3>

                  <p className="mt-2 text-gray-500">
                    Aquí encontrarás las fotografías originales y editadas
                    vinculadas a los productos de tu tienda.
                  </p>

                  {imagenes.length === 0 ? (
                    <p className="mt-5 rounded-xl bg-gray-50 p-5 text-gray-500">
                      Todavía no hay fotografías registradas.
                    </p>
                  ) : (
                    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {imagenes.map((imagen) => (
                        <div
                          key={imagen.id}
                          className="overflow-hidden rounded-xl border border-gray-100"
                        >
                          <img
                            src={imagen.imagen_url}
                            alt={nombreProducto(imagen.producto_id)}
                            className="h-52 w-full bg-gray-50 object-cover"
                          />

                          <div className="p-4">
                            <p className="font-semibold text-gray-800">
                              {nombreProducto(imagen.producto_id)}
                            </p>

                            {imagen.es_principal ? (
                              <span className="mt-2 inline-block rounded-full bg-pink-100 px-3 py-1 text-xs font-medium text-pink-800">
                                ★ Fotografía principal
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => marcarFotografiaPrincipal(imagen)}
                                disabled={actualizandoPrincipalId !== null}
                                className="mt-2 block rounded-lg bg-pink-50 px-3 py-2 text-xs font-semibold text-pink-700 hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {actualizandoPrincipalId === imagen.id
                                  ? "Actualizando..."
                                  : "Elegir como principal"}
                              </button>
                            )}

                            {imagen.imagen_original_url && (
                              <a
                                href={imagen.imagen_original_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 block text-sm font-medium text-pink-700 hover:underline"
                              >
                                Ver fotografía original
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            
            {/* CONFIGURACIÓN */}
            {seccion === "Configuración" && (
              <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-8">
                <h3 className="text-xl font-semibold text-gray-800">
                  Configuración de tu negocio
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Personaliza la identidad y los textos principales de tu tienda.
                </p>
                {mensaje && (
                  <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
                    <p className="font-semibold">✓ ¡Configuración actualizada!</p>
                    <p className="mt-1 text-sm">{mensaje}</p>
                  </div>
                )}

                {!configuracionCargada ? (
                  <p className="mt-6 text-sm text-gray-500">
                    Cargando configuración...
                  </p>
                ) : (
                  <form
                    onSubmit={guardarConfiguracion}
                    className="mt-6 space-y-6"
                  >
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-800">
                        Identidad del negocio
                      </h4>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Nombre del negocio
                        </label>
                        <input
                          value={nombreNegocio}
                          onChange={(e) => setNombreNegocio(e.target.value)}
                          required
                          className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-800"
                          placeholder="Ej. Florería Ángela"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Descripción del negocio
                        </label>
                        <textarea
                          value={descripcionNegocio}
                          onChange={(e) => setDescripcionNegocio(e.target.value)}
                          rows={3}
                          className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-800"
                          placeholder="Cuéntales a tus clientes sobre tu negocio..."
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Eslogan
                        </label>
                        <input
                          value={esloganNegocio}
                          onChange={(e) => setEsloganNegocio(e.target.value)}
                          className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-800"
                          placeholder="Ej. Detalles que florecen"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          WhatsApp (con código de país)
                        </label>
                        <input
                          value={whatsappNegocio}
                          onChange={(e) => setWhatsappNegocio(e.target.value)}
                          type="tel"
                          className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-800"
                          placeholder="51997013430"
                        />
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-5">
                      <h4 className="font-semibold text-gray-800">
                        Portada de tu tienda
                      </h4>

                      <div className="mt-4 space-y-4">
                        <div>
                          <label className="mb-1 block text-sm font-medium text-gray-700">
                            Título principal
                          </label>
                          <input
                            value={tituloPortada}
                            onChange={(e) => setTituloPortada(e.target.value)}
                            className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-800"
                            placeholder="Ej. Flores que expresan sentimientos"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-sm font-medium text-gray-700">
                            Descripción de portada
                          </label>
                          <textarea
                            value={descripcionPortada}
                            onChange={(e) => setDescripcionPortada(e.target.value)}
                            rows={3}
                            className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-800"
                            placeholder="Texto que aparecerá en la portada..."
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={guardandoConfiguracion}
                      className="rounded-xl bg-pink-600 px-6 py-3 font-semibold text-white transition hover:bg-pink-700 disabled:opacity-50"
                    >
                      {guardandoConfiguracion
                        ? "Guardando..."
                        : "Guardar configuración"}
                    </button>
                  </form>
                )}
              </div>
            )}

          </>
        )}
      </section>
    </main>
  );
}



