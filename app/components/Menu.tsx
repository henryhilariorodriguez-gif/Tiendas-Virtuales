
import Link from "next/link";

export default function Menu() {
  return (
    <header className="bg-white shadow-md">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">

        <Link
          href="/"
          className="text-2xl font-bold text-pink-800"
        >
          🌷 Florería Ángela
        </Link>

        <div className="flex flex-wrap items-center gap-6 text-gray-700 font-medium">
          <Link href="/" className="hover:text-pink-600">
            Inicio
          </Link>

          <Link href="/catalogo" className="hover:text-pink-600">
            Catálogo
          </Link>

          <Link href="/#nosotros" className="hover:text-pink-600">
            Nosotros
          </Link>

          <Link href="/#contacto" className="hover:text-pink-600">
            Contacto
          </Link>
        </div>

      </nav>
    </header>
  );
}
