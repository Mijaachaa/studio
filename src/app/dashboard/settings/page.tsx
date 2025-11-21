'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, SunMoon, User, Lock, FileText, Palette, Shield } from 'lucide-react';
import Link from 'next/link';
import { useDarkMode } from '@/hooks/use-dark-mode';
import { getAuth } from 'firebase/auth';

export default function SettingsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { darkMode, toggleDarkMode } = useDarkMode();

  if (isUserLoading || !user) {
    // Skeleton loader for a better UX
    return (
      <div className="space-y-8">
        <div className="h-8 w-1/3 rounded-lg bg-gray-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-4">
            <div className="h-64 rounded-xl bg-gray-200 animate-pulse" />
          </div>
          <div className="md:col-span-2 space-y-6">
            <div className="h-32 rounded-xl bg-gray-200 animate-pulse" />
            <div className="h-32 rounded-xl bg-gray-200 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-primary">Configuración</h1>
        <p className="text-muted-foreground mt-1">Gestiona tu perfil y ajustes de la aplicación.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* --- Columna Izquierda: Perfil de Usuario --- */}
        <div className="lg:col-span-1 space-y-8">
          <Card className="overflow-hidden shadow-lg">
            <div className="relative h-24 bg-gradient-to-r from-mint to-celadon">
               <Image
                src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop"
                alt="Tech background"
                layout="fill"
                objectFit="cover"
                data-ai-hint="technology workspace"
              />
              <div className="absolute inset-0 bg-black/30" />
            </div>
            <CardContent className="relative text-center -mt-12 pt-4">
              <Avatar className="mx-auto h-24 w-24 border-4 border-background">
                <AvatarImage src={user.photoURL ?? undefined} />
                <AvatarFallback>{user.displayName?.charAt(0).toUpperCase() || <User />}</AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-bold mt-4 text-primary">{user.displayName}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              
              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <Button variant="outline" className="flex-1">
                  <User className="mr-2 h-4 w-4" /> Editar Perfil
                </Button>
                <Button variant="outline" className="flex-1">
                  <Lock className="mr-2 h-4 w-4" /> Cambiar Contraseña
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* --- Columna Derecha: Ajustes --- */}
        <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center gap-4">
                    <Palette className="w-8 h-8 text-accent" />
                    <div>
                        <CardTitle>Apariencia</CardTitle>
                        <CardDescription>Personaliza cómo se ve la aplicación.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                    <p className="font-medium text-primary">Modo Oscuro</p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center justify-center gap-2"
                        onClick={toggleDarkMode}
                        >
                        <SunMoon className="h-4 w-4" />
                        {darkMode ? 'Modo Claro' : 'Modo Oscuro'}
                    </Button>
                </CardContent>
            </Card>

             <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center gap-4">
                    <Shield className="w-8 h-8 text-accent" />
                    <div>
                        <CardTitle>Legal y Privacidad</CardTitle>
                        <CardDescription>Información sobre el uso de la aplicación.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                     <p className="text-sm text-muted-foreground">
                        Al usar MN Optimization aceptas nuestros{' '}
                        <Link href="/terms" className="font-semibold text-accent hover:underline">Términos de Servicio</Link> y{' '}
                        <Link href="/privacy" className="font-semibold text-accent hover:underline">Política de Privacidad</Link>.
                    </p>
                </CardContent>
            </Card>

             <Card className="border-destructive shadow-sm">
                <CardHeader className="flex flex-row items-center gap-4">
                    <LogOut className="w-8 h-8 text-destructive" />
                    <div>
                        <CardTitle className="text-destructive">Cerrar Sesión</CardTitle>
                        <CardDescription>Finaliza tu sesión actual en este dispositivo.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                     <Button
                        variant="destructive"
                        className="w-full"
                        onClick={async () => {
                            await getAuth().signOut();
                            router.push('/');
                        }}
                        >
                        <LogOut className="mr-2 h-4 w-4" />
                        Cerrar Sesión
                    </Button>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
