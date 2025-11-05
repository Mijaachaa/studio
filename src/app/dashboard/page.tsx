'use client';

import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Send, MenuSquare, FileText, Settings, LogOut, User as UserIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAuth } from 'firebase/auth';
import { useMemo } from 'react';

export default function DashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const menusQuery = useMemoFirebase(() => {
        if (!user) return null;
        // Se eliminó orderBy para evitar la necesidad de un índice compuesto por ahora.
        return query(
            collection(firestore, 'menus'),
            where('userId', '==', user.uid)
        );
    }, [firestore, user]);

    const { data: menus, isLoading: isLoadingMenus } = useCollection(menusQuery);

    const sortedMenus = useMemo(() => {
        if (!menus) return [];
        // Ordenamos los menús en el cliente
        return [...menus].sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateB - dateA;
        });
    }, [menus]);
    
    const handleLogout = () => {
        getAuth().signOut();
    };


    return (
        <div className="min-h-screen bg-gray-50/50">
            <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r bg-white sm:flex">
                <div className="flex flex-col items-center gap-4 px-4 py-6">
                    <Avatar className="h-20 w-20">
                        <AvatarImage src={user?.photoURL ?? undefined} />
                        <AvatarFallback>
                            {user?.displayName?.charAt(0).toUpperCase() || <UserIcon/>}
                        </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                        <p className="text-lg font-semibold">{user?.displayName}</p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                    </div>
                </div>
                <nav className="flex-1 space-y-2 px-4">
                    <Button variant="ghost" className="w-full justify-start gap-2">
                        <MenuSquare className="h-5 w-5" /> Mis menús
                    </Button>
                    <Button variant="ghost" className="w-full justify-start gap-2">
                        <Send className="h-5 w-5" /> Sugerencias
                    </Button>
                </nav>
                 <div className="mt-auto p-4 space-y-2">
                    <Button variant="ghost" className="w-full justify-start gap-2">
                        <Settings className="h-5 w-5" /> Configuración
                    </Button>
                    <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleLogout}>
                        <LogOut className="h-5 w-5" /> Cerrar sesión
                    </Button>
                </div>
            </aside>
            <main className="sm:pl-60">
                <div className="p-6">
                    <header className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-800">Bienvenido, {user?.displayName || 'Usuario'}!</h1>
                        <p className="text-gray-600">Aquí tienes un resumen de tu actividad reciente.</p>
                    </header>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                         <Card className="col-span-1">
                            <CardHeader>
                                <CardTitle>Crear Nuevo Menú</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center justify-center text-center p-6">
                                <p className="mb-4 text-gray-600">Comienza a planificar un nuevo menú para el día.</p>
                                <Button size="lg" className="w-full">
                                    <PlusCircle className="mr-2 h-5 w-5" /> Crear menú del día
                                </Button>
                            </CardContent>
                        </Card>
                        <Card className="md:col-span-2 lg:col-span-2">
                            <CardHeader>
                                <CardTitle>Mis Menús Recientes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {isLoadingMenus && <p>Cargando menús...</p>}
                                {!isLoadingMenus && (!sortedMenus || sortedMenus.length === 0) && (
                                    <div className="text-center text-gray-500 py-8">
                                        <FileText className="mx-auto h-12 w-12 text-gray-400" />
                                        <p className="mt-4">Aún no has creado ningún menú.</p>
                                        <p className="text-sm">¡Crea tu primer menú para empezar!</p>
                                    </div>
                                )}
                                <div className="space-y-4">
                                    {sortedMenus?.slice(0, 3).map((menu) => (
                                        <div key={menu.id} className="flex items-center justify-between rounded-lg border p-4 bg-gray-50">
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
