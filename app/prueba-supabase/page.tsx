
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function PruebaSupabase() {
  const [estado, setEstado] = useState("Comprobando conexión...");

  useEffect(() => {
    async function comprobarConexion() {
      const { error } = await supabase
        .from("prueba_conexion")
        .select("*")
        .limit(1);

      if (error) {
        setEstado("Conectado, pero falta crear la tabla de prueba: " + error.message);
      } else {
        setEstado("¡Conexión con Supabase exitosa!");
      }
    }

    comprobarConexion();
  }, []);

  return (
    <main className="min-h-screen p-10">
      <h1 className="text-2xl font-bold">Prueba de Supabase</h1>
      <p className="mt-4">{estado}</p>
    </main>
  );
}
