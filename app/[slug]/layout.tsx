import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { CarritoProvider } from "@/app/context/CarritoProvider";
import { obtenerTiendaPublicaPorSlug } from "@/lib/tienda-publica";

export const instant = false;

export default async function TiendaLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const tienda = await obtenerTiendaPublicaPorSlug(slug);

  if (!tienda) {
    notFound();
  }

  return (
    <CarritoProvider
      tiendaId={tienda.id}
      nombreTienda={tienda.nombre}
      slug={tienda.slug}
      whatsapp={tienda.whatsapp}
    >
      {children}
    </CarritoProvider>
  );
}