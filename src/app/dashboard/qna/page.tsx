'use client';

import { useUser } from '@/firebase';
import { cn } from '@/lib/utils';

export default function QnAPage() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="h-16 w-16 rounded-xl bg-gray-200 animate-pulse" />
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-primary">Q&A - Sugerencias</h1>
        <p className="text-muted-foreground mt-2">
          Aquí puedes leer información sobre MN Optimization y enviar tus sugerencias al equipo.
        </p>
      </header>

      {/* Información del proyecto */}
      <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
        <h2 className="text-xl font-semibold">Sobre el proyecto</h2>
        <p className="text-sm text-muted-foreground">
          MN Optimization es una aplicación diseñada para ayudar a cafeterías y usuarios a gestionar menús, controlar porciones y optimizar la alimentación diaria.  
          Nuestra misión es reducir el desperdicio de alimentos y mejorar la nutrición de los estudiantes.
        </p>
        <p className="text-sm text-muted-foreground">
          Si tienes dudas, comentarios o sugerencias, puedes enviarlas al equipo usando el formulario al final de esta página.
        </p>
      </section>

      {/* Formulario Google Forms */}
      <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 mt-6">
        <h2 className="text-xl font-semibold mb-4">Enviar Sugerencia</h2>
        <iframe
          src="https://docs.google.com/forms/d/e/1FAIpQLSeySe0qKvdGT6T5xx5JlxWjJaTUYTnI0jX8zfCXSbY_HmXF0g/viewform?usp=sharing&ouid=100714295591394003458"
          width="100%"
          height="600"
          frameBorder="0"
          className="rounded-xl"
        >
          Cargando…
        </iframe>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Gracias por ayudarnos a mejorar MN Optimization.
        </p>
      </section>
    </>
  );
}
