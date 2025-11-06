'use client';

import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Send, MenuSquare, Settings, LogOut, User as UserIcon, FileText, CheckCircle, Utensils, Save, Home, PanelLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAuth } from 'firebase/auth';
import { useMemo, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import Link from 'next/link';

export default function DashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

    const menusQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
            collection(firestore, 'menus'),
            where('userId', '==', user.uid)
        );
    }, [firestore, user]);

    const { data: menus, isLoading: isLoadingMenus } = useCollection(menusQuery);
    
    const recentMenus = useMemo(() => {
        if (!menus) return [];
        // Sort by date here, newest first
        const sortedMenus = [...menus].sort((a, b) => {
            const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
            const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
            return dateB - dateA;
        });
        return sortedMenus.slice(0, 3);
    }, [menus]);

    const handleLogout = () => {
        getAuth().signOut();
    };

    return (
        <div className="min-h-screen bg-gray-50/50 flex">
            <TooltipProvider>
                <aside 
                    className={cn(
                        "fixed inset-y-0 left-0 z-10 flex flex-col border-r bg-white transition-all duration-300 ease-in-out",
                        isSidebarCollapsed ? 'w-20' : 'w-64'
                    )}
                >
                    <div className="flex items-center justify-between p-4 border-b">
                         {!isSidebarCollapsed && (
                            <h1 className="text-lg font-bold text-primary">MN Opt</h1>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
                            <PanelLeft className="h-5 w-5" />
                        </Button>
                    </div>

                    <div className="flex flex-col items-center gap-4 px-4 py-6">
                        <Avatar className={cn("transition-all", isSidebarCollapsed ? "h-12 w-12" : "h-20 w-20")}>
                            <AvatarImage src={user?.photoURL ?? undefined} />
                            <AvatarFallback>
                                {user?.displayName?.charAt(0).toUpperCase() || <UserIcon/>}
                            </AvatarFallback>
                        </Avatar>
                        {!isSidebarCollapsed && (
                            <div className="text-center">
                                <p className="text-lg font-semibold">{user?.displayName}</p>
                            </div>
                        )}
                    </div>
                    <nav className="flex-1 space-y-2 px-4">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button asChild variant="ghost" className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                    <Link href="/dashboard">
                                        <Home className="h-5 w-5" />
                                        {!isSidebarCollapsed && 'Inicio'}
                                    </Link>
                                </Button>
                            </TooltipTrigger>
                             {isSidebarCollapsed && <TooltipContent side="right">Inicio</TooltipContent>}
                        </Tooltip>
                         <Tooltip>
                            <TooltipTrigger asChild>
                                <Button asChild variant="ghost" className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                    <Link href="/my-menus">
                                        <MenuSquare className="h-5 w-5" />
                                        {!isSidebarCollapsed && 'Mis menús'}
                                    </Link>
                                </Button>
                             </TooltipTrigger>
                             {isSidebarCollapsed && <TooltipContent side="right">Mis menús</TooltipContent>}
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                    <Send className="h-5 w-5" />
                                    {!isSidebarCollapsed && 'Sugerencias'}
                                </Button>
                            </TooltipTrigger>
                             {isSidebarCollapsed && <TooltipContent side="right">Sugerencias</TooltipContent>}
                        </Tooltip>
                    </nav>
                     <div className="mt-auto p-4 space-y-2">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                 <Button variant="ghost" className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                    <Settings className="h-5 w-5" />
                                    {!isSidebarCollapsed && 'Configuración'}
                                </Button>
                            </TooltipTrigger>
                             {isSidebarCollapsed && <TooltipContent side="right">Configuración</TooltipContent>}
                        </Tooltip>
                       <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")} onClick={handleLogout}>
                                    <LogOut className="h-5 w-5" />
                                    {!isSidebarCollapsed && 'Cerrar sesión'}
                                </Button>
                            </TooltipTrigger>
                             {isSidebarCollapsed && <TooltipContent side="right">Cerrar sesión</TooltipContent>}
                        </Tooltip>
                    </div>
                </aside>
            </TooltipProvider>

            <main className={cn("flex-1 transition-all duration-300 ease-in-out", isSidebarCollapsed ? 'sm:pl-20' : 'sm:pl-64')}>
                <div className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <div className="flex flex-col md:flex-row items-center gap-8">
                            <div className='flex-1 space-y-4'>
                                <h1 className="text-3xl md:text-4xl font-bold text-primary leading-tight">
                                    Transforma la alimentación. Un menú a la vez.
                                </h1>
                                <p className="text-muted-foreground">
                                    Sigue los pasos para obtener nuevos menús alimenticios adaptados a tus requerimientos.
                                </p>
                                <Button asChild size="lg" className="w-full md:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
                                  <Link href="/create-menu">
                                    <PlusCircle className="mr-2 h-5 w-5" /> Crear menú del día
                                  </Link>
                                </Button>
                            </div>
                            <div className="flex-shrink-0">
                                <Image
                                    src="https://images.unsplash.com/photo-1543353071-10c8BA85a904?q=80&w=1200&h=1200&auto=format&fit=crop"
                                    alt="Persona sirviendo comida saludable"
                                    width={300}
                                    height={300}
                                    className="rounded-full object-cover aspect-square shadow-lg"
                                    data-ai-hint="serving healthy food"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
                            <Card className="bg-background/50">
                                <CardContent className="p-6">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 text-accent mb-4">
                                        <CheckCircle className="h-6 w-6" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-primary">Paso 1</h3>
                                    <p className="text-sm text-muted-foreground">Selecciona grupo de edad / nivel educativo</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-background/50">
                                <CardContent className="p-6">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 text-accent mb-4">
                                        <Utensils className="h-6 w-6" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-primary">Paso 2</h3>
                                    <p className="text-sm text-muted-foreground">Agrega alimentos y define porciones</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-background/50">
                                <CardContent className="p-6">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 text-accent mb-4">
                                        <Save className="h-6" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-primary">Paso 3</h3>
                                    <p className="text-sm text-muted-foreground">Guarda o exporta el menú</p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                    
                    <div className="lg:col-span-1">
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle>Mis Menús Recientes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {isLoadingMenus && <p>Cargando menús...</p>}
                                {!isLoadingMenus && (!recentMenus || recentMenus.length === 0) && (
                                    <div className="text-center text-gray-500 py-8">
                                        <FileText className="mx-auto h-12 w-12 text-gray-400" />
                                        <p className="mt-4 font-semibold">Aún no has creado ningún menú.</p>
                                        <p className="text-sm">¡Crea tu primer menú para empezar!</p>
                                    </div>
                                )}
                                <div className="space-y-4">
                                    {recentMenus?.map((menu) => (
                                        <div key={menu.id} className="flex items-center justify-between rounded-lg border p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
                                            <div>
                                                <p className="font-semibold">{menu.title}</p>
                                                <p className="text-sm text-gray-500">{menu.ageGroup} - {menu.energyRequirement} kcal</p>
                                            </div>
                                            <Button variant="outline" size="sm">Ver</Button>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}

    