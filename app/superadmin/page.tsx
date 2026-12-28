export const instant = false;

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import BotonCerrarSesion from "@/app/components/BotonCerrarSesion";
import { cambiarEstadoTienda, crearTienda, recuperarAdministradorTienda } from "./actions";

type Props = {
  searchParams: Promise<{ resultado?: string }>;
};

export default async function SuperAdminPage({ searchParams }: Props) {
    await connection();
const supabase = await createClient();

  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("perfiles")
    .select("rol, activo")
    .eq("id", user.id)
    .maybeSingle();

   if (perfilError || !perfil || !perfil.activo) {
    redirect("/login");
  }

  if (perfil.rol === "administrador_tienda") {
    redirect("/admin");
  }

  if (perfil.rol === "empleado") {
  redirect("/empleado");
  }

  if (perfil.rol !== "propietario_plataforma") {
    redirect("/login");
  }

  const { data: tiendas, error: tiendasError } = await supabase
  .from("tiendas")
  .select(`
    id,
    nombre,
    slug,
    estado,
    activo,
    created_at,
    perfiles!perfiles_tienda_id_fkey (
      nombre_completo,
      rol,
      activo
    )
  `)
  .order("created_at", { ascending: false });

  const params = await searchParams;
  const resultado = params.resultado;

  const mensajes: Record<string, string> = {
    activada: "La tienda fue activada correctamente.",
    suspendida: "La tienda fue suspendida correctamente.",
    error: "No se pudo actualizar la tienda. Verifica los permisos y vuelve a intentarlo.",
    sin_permiso: "Tu usuario no tiene autorización para realizar esta operación.",
    datos_invalidos: "Los datos enviados no son válidos.",
    tienda_creada: "La tienda fue creada y se envió la invitación al administrador.",
    registro_datos_invalidos: "Revisa los datos del negocio y del administrador.",
    registro_duplicado: "Ya existe una tienda con ese slug o código de tienda.",
    registro_correo_existente: "Ese correo ya tiene una cuenta en Supabase. No se creó la tienda.",
    registro_invitacion_error: "No se pudo enviar la invitación. No se conservó la tienda incompleta.",
    registro_perfil_error: "No se pudo crear el perfil. Se intentó revertir la cuenta y la tienda.",
    registro_error: "No se pudo crear la tienda. Verifica los datos e inténtalo nuevamente.",
    recuperacion_datos_invalidos: "Revisa el nombre del administrador y el correo electrónico.",
    recuperacion_tienda_error: "No se pudo localizar la tienda existente.",
    recuperacion_tienda_no_pendiente: "La recuperación solo está permitida para tiendas pendientes.",
    recuperacion_consulta_error: "No se pudo comprobar la cuenta o el perfil. No se realizaron cambios.",
    recuperacion_ya_asignado: "Esta tienda ya tiene un administrador asignado.",
    recuperacion_busqueda_error: "No se pudo consultar las cuentas de Supabase. No se envió ninguna invitación.",
    recuperacion_invitacion_error: "No se pudo enviar la invitación. La tienda se conservó.",
    recuperacion_cuenta_vinculada: "El correo ya tiene un perfil asociado a otra cuenta o tienda. No se modificó.",
    recuperacion_perfil_error: "La cuenta de acceso se conservó, pero no se pudo crear su perfil. Puedes volver a intentar la recuperación.",
    administrador_recuperado: "El administrador fue asociado correctamente a la tienda existente.",
  };

  const lista = tiendas ?? [];
  const pendientes = lista.filter((t) => t.estado === "pendiente").length;
  const activas = lista.filter((t) => t.estado === "activa").length;
  const suspendidas = lista.filter((t) => t.estado === "suspendida").length;

  return (
    <main className="min-h-screen bg-[#F9F5EF] p-5 text-gray-800 md:p-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#405C46]">
              Administración global
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#405C46]">
              Panel del propietario
            </h1>
            <p className="mt-2 text-gray-600">
              Control y autorización de las tiendas de la plataforma.
            </p>
          </div>
          <BotonCerrarSesion />
        </header>

        {resultado && mensajes[resultado] && (
          <div
            className={`mb-6 rounded-xl p-4 text-sm ${
              resultado === "activada" || resultado === "suspendida" || resultado === "administrador_recuperado"
                ? "bg-green-50 text-green-800"
                : "bg-red-50 text-red-800"
            }`}
          >
            {mensajes[resultado]}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total de tiendas</p>
            <p className="mt-2 text-3xl font-bold">{lista.length}</p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Pendientes</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{pendientes}</p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Activas</p>
            <p className="mt-2 text-3xl font-bold text-green-600">{activas}</p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Suspendidas</p>
            <p className="mt-2 text-3xl font-bold text-red-600">{suspendidas}</p>
          </div>
        </section>

        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#405C46]">
            ＋ Crear nueva tienda
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Registra un negocio y crea el acceso de su administrador.
            La tienda quedará pendiente de aprobación.
          </p>

          <form action={crearTienda} className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="nombre" className="mb-1 block text-sm font-medium">
                Nombre del negocio
              </label>
              <input
                id="nombre"
                name="nombre"
                required
                maxLength={100}
                placeholder="Ej. Florería Ángela"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800"
              />
            </div>

            <div>
              <label htmlFor="slug" className="mb-1 block text-sm font-medium">
                Dirección web (slug)
              </label>
              <input
                id="slug"
                name="slug"
                required
                maxLength={100}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                placeholder="floreria-angela"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800"
              />
              <p className="mt-1 text-xs text-gray-500">
                Minúsculas, números y guiones. Sin espacios ni tildes.
              </p>
            </div>

            <div>
              <label htmlFor="codigoTienda" className="mb-1 block text-sm font-medium">
                Código de tienda
              </label>
              <input
                id="codigoTienda"
                name="codigoTienda"
                required
                minLength={2}
                maxLength={3}
                pattern="[A-Za-z]{2,3}"
                placeholder="FA"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 uppercase"
              />
              <p className="mt-1 text-xs text-gray-500">
                Dos o tres letras. Ejemplo: FA.
              </p>
            </div>

            <div>
              <label htmlFor="nombreAdministrador" className="mb-1 block text-sm font-medium">
                Nombre completo del administrador
              </label>
              <input
                id="nombreAdministrador"
                name="nombreAdministrador"
                required
                maxLength={120}
                placeholder="Nombre del responsable"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="email" className="mb-1 block text-sm font-medium">
                Correo electrónico del administrador
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                maxLength={254}
                placeholder="administrador@negocio.com"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800"
              />
              <p className="mt-1 text-xs text-gray-500">
                Supabase enviará una invitación para configurar el acceso.
              </p>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-[#405C46] px-6 py-3 font-semibold text-white hover:bg-[#304936]"
              >
                Crear tienda y enviar invitación
              </button>
            </div>
          </form>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-[#405C46]">
            Tiendas registradas
          </h2>

          {tiendasError ? (
            <p className="rounded-xl bg-red-50 p-4 text-red-700">
              No se pudieron consultar las tiendas. Revisa los permisos de Supabase.
            </p>
          ) : lista.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              Todavía no hay tiendas registradas.
            </p>
          ) : (
            <div className="space-y-4">
              {lista.map((tienda) => {
                const perfiles = tienda.perfiles ?? [];

                const administrador = perfiles.find(
                (perfil) => perfil.rol === "administrador_tienda"
                );

                const empleados = perfiles.filter(
                (perfil) => perfil.rol === "empleado"
                );

               return (
                <article
                  key={tienda.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-5 md:flex-row md:items-center"
                >
                  <div>
  <h3 className="text-lg font-semibold">
    {tienda.nombre}
  </h3>

  <p className="mt-2 text-sm text-gray-600">
    Administrador: {administrador?.nombre_completo || "Sin administrador asignado"}
  </p>

  <p className="mt-1 text-sm text-gray-600">
    Cuenta del administrador: {
      administrador
        ? administrador.activo ? "Activa" : "Inactiva"
        : "No asignada"
    }
  </p>

  <p className="mt-1 text-sm text-gray-600">
    Empleados: {empleados.length}
  </p>

  <p className="mt-1 text-sm text-gray-500">
    Dirección web: /{tienda.slug}
  </p>

  <p className="mt-1 text-xs text-gray-400">
    Registrada: {tienda.created_at.slice(0, 10).split("-").reverse().join("/")}
  </p>

  <span
    className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
      tienda.estado === "activa"
        ? "bg-green-100 text-green-800"
        : tienda.estado === "suspendida"
          ? "bg-red-100 text-red-800"
          : "bg-amber-100 text-amber-800"
    }`}
  >
    {tienda.estado}
  </span>
</div>

                  <div className="space-y-3">
                    {!administrador && tienda.estado === "pendiente" && (
                      <form
                        action={recuperarAdministradorTienda}
                        className="max-w-md space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
                      >
                        <input
                          type="hidden"
                          name="tiendaId"
                          value={tienda.id}
                        />

                        <p className="text-sm font-semibold text-amber-900">
                          Recuperar administrador
                        </p>

                        <input
                          name="nombreAdministrador"
                          required
                          minLength={2}
                          maxLength={120}
                          placeholder="Nombre completo del administrador"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800"
                        />

                        <input
                          name="email"
                          type="email"
                          required
                          maxLength={254}
                          placeholder="Mismo correo de la invitación anterior"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800"
                        />

                        <button
                          type="submit"
                          className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
                        >
                          Recuperar acceso del administrador
                        </button>
                      </form>
                    )}

                    {tienda.estado === "pendiente" && (
                      <form action={cambiarEstadoTienda}>
                        <input type="hidden" name="tiendaId" value={tienda.id} />
                        <input type="hidden" name="estado" value="activa" />
                        <button
                          type="submit"
                          className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
                        >
                          Aprobar y activar
                        </button>
                      </form>
                    )}

                    {tienda.estado === "activa" && (
                      <form action={cambiarEstadoTienda}>
                        <input type="hidden" name="tiendaId" value={tienda.id} />
                        <input type="hidden" name="estado" value="suspendida" />
                        <button
                          type="submit"
                          className="rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                        >
                          Suspender tienda
                        </button>
                      </form>
                    )}

                    {tienda.estado === "suspendida" && (
                      <form action={cambiarEstadoTienda}>
                        <input type="hidden" name="tiendaId" value={tienda.id} />
                        <input type="hidden" name="estado" value="activa" />
                        <button
                          type="submit"
                          className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
                        >
                          Reactivar tienda
                        </button>
                      </form>
                    )}
                  </div>
                </article>
                  );
                })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}





