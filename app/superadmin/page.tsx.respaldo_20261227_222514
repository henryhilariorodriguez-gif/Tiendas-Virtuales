export const instant = false;

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BotonCerrarSesion from "@/app/components/BotonCerrarSesion";
import { cambiarEstadoTienda } from "./actions";

type Props = {
  searchParams: Promise<{ resultado?: string }>;
};

export default async function SuperAdminPage({ searchParams }: Props) {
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
              resultado === "activada" || resultado === "suspendida"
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
    Registrada: {new Date(tienda.created_at).toLocaleDateString("es-PE")}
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

                  <div>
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
