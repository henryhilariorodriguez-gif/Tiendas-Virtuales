import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#F8FAF7] text-[#344638]">
      <header className="border-b border-[#E3EAE1] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-serif text-2xl font-bold text-[#405C46]">
            Tiendas Virtuales
          </Link>

          <Link
            href="/login"
            className="rounded-full bg-[#405C46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#314936]"
          >
            Acceso administrativo
          </Link>
        </div>
      </header>

      <section className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[4px] text-[#8A9C83]">
            Una plataforma para tu negocio
          </p>

          <h1 className="font-serif text-4xl leading-tight text-[#405C46] md:text-6xl">
            Tu negocio merece su propio espacio digital.
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-[#718073]">
            Crea y administra tu tienda virtual con su propia identidad,
            catálogo de productos y espacio de atención para tus clientes.
          </p>

          <div className="mt-10">
            <Link
              href="/login"
              className="inline-block rounded-full bg-[#405C46] px-9 py-4 font-semibold text-white shadow-md transition hover:bg-[#314936]"
            >
              Acceso para administradores
            </Link>
          </div>

          <p className="mt-12 text-sm text-[#8A9C83]">
            Cada negocio tiene su propia tienda, identidad y administración independiente.
          </p>
        </div>
      </section>

      <footer className="border-t border-[#E3EAE1] bg-white px-6 py-8 text-center text-sm text-[#718073]">
        © 2026 Tiendas Virtuales. Todos los derechos reservados.
      </footer>
    </main>
  );
}
