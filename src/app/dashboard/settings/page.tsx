'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, SunMoon, User, Lock } from 'lucide-react';
import Link from 'next/link';
import { useDarkMode } from '@/hooks/use-dark-mode';

export default function SettingsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { darkMode, toggleDarkMode } = useDarkMode();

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
        <h1 className="text-3xl md:text-4xl font-bold text-primary">Configuración</h1>
        <p className="text-muted-foreground mt-1">Gestiona tu perfil y ajustes de la aplicación.</p>
      </header>

      {/* Perfil */}
      <section className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden p-6 md:p-12">
        <div className="flex flex-col items-center gap-4">
          <Avatar className="h-24 w-24">
            <AvatarImage src={user.photoURL ?? undefined} />
            <AvatarFallback>{user.displayName?.charAt(0).toUpperCase() || <User />}</AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-semibold text-center">{user.displayName}</h2>
          <p className="text-sm text-muted-foreground text-center">{user.email}</p>

          <div className="flex flex-col sm:flex-row gap-3 mt-4 w-full max-w-md">
            <Button className="flex-1 py-2 text-sm bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg flex items-center justify-center gap-2">
              <User className="h-4 w-4" /> Editar Perfil
            </Button>
            <Button className="flex-1 py-2 text-sm bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg flex items-center justify-center gap-2">
              <Lock className="h-4 w-4" /> Cambiar Contraseña
            </Button>
          </div>
        </div>
      </section>

      {/* Modo oscuro + Legal */}
      <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
        <Button
          variant="outline"
          size="sm"
          className="flex items-center justify-center gap-2"
          onClick={toggleDarkMode}
        >
          <SunMoon className="h-4 w-4" />
          {darkMode ? 'Modo Claro' : 'Modo Oscuro'}
        </Button>

        <p className="text-xs text-muted-foreground text-center sm:text-right">
          Al usar MN Optimization aceptas nuestros{' '}
          <Link href="/terms" className="underline hover:text-accent">Términos</Link> y{' '}
          <Link href="/privacy" className="underline hover:text-accent">Política de Privacidad</Link>.
        </p>
      </section>

      {/* Cerrar sesión */}
      <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 flex justify-center w-full max-w-md mx-auto hover:scale-105 transition-transform mt-6">
        <Button
          className="w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm bg-accent hover:bg-accent/90 text-accent-foreground"
          onClick={async () => {
            (await import('firebase/auth')).getAuth().signOut();
            router.push('/');
          }}
        >
          <LogOut className="h-5 w-5" />
          Cerrar Sesión
        </Button>
      </section>
    </>
  );
}
