'use client';

import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, CheckCircle, Utensils, Save, FileText } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function DashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const menusQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
            collection(firestore, 'usuarios', user.uid, 'menus_guardados'),
            orderBy('fecha_creacion', 'desc'),
            limit(3)
        );
    }, [firestore, user]);

    const { data: recentMenus, isLoading: isLoadingMenus } = useCollection(menusQuery);

    return (
        <div className="p-6 md:p-10">
            {/* Contenedor principal de pasos y menús recientes */}
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Pasos + Imagen */}
                <div className="flex-1 space-y-8">
                    <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="flex-1 space-y-4">
                            <h1 className="text-3xl md:text-4xl font-bold text-primary leading-tight">
                                Transforma la alimentación. Un menú a la vez.
                            </h1>
                            <p className="text-muted-foreground">
                                Sigue los pasos para obtener nuevos menús alimenticios adaptados a tus requerimientos.
                            </p>
                            <Button asChild size="lg" className="w-full md:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
                                <Link href="/dashboard/create-menu">
                                    <PlusCircle className="mr-2 h-5 w-5" /> Crear menú del día
                                </Link>
                            </Button>
                        </div>
                        <div className="flex-shrink-0">
                            <Image
                                src="/images/comida2.jpeg"
                                alt="Comida2"
                                width={300}
                                height={300}
                                priority
                                className="rounded-full object-cover aspect-square shadow-lg"
                            /> 
                        </div>
                    </div>

                    {/* Pasos */}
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
                                <p className="text-sm text-muted-foreground">Elige el menú que deseas preparar</p>
                            </CardContent>
                        </Card>
                        <Card className="bg-background/50">
                            <CardContent className="p-6">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 text-accent mb-4">
                                    <Save className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-semibold text-primary">Paso 3</h3>
                                <p className="text-sm text-muted-foreground">Guarda o exporta el menú</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Menús recientes */}
                    <div className="mt-8">
                        <Card>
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
                                        <Link key={menu.id} href={`/dashboard/my-menus/${menu.id}`} className="block">
                                            <div className="flex items-center justify-between rounded-lg border p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
                                                <div>
                                                    <p className="font-semibold">{menu.titulo_menu}</p>
                                                    <p className="text-sm text-gray-500">{menu.porciones} porciones</p>
                                                </div>
                                                <Button variant="outline" size="sm">Ver</Button>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
