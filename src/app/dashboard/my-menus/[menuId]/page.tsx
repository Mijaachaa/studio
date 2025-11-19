
'use client';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Users, ClipboardList, ChefHat, Loader2, AlertCircle } from 'lucide-react';
import type { Timestamp } from 'firebase/firestore';
import { useEffect, useState } from 'react';

// Type for the saved menu document
type MenuGuardado = {
    id: string;
    titulo_menu: string;
    fecha_creacion: Timestamp;
    grupo_edad_id: string;
    porciones: number;
    nom_menu_id: string;
    ingredientes_calculados: { nombre: string; cantidad: number; unidad: string }[];
};

// Types for the related documents we'll fetch
type MenuDia = { nom_men: string, men_com: string, men_beb?: string, men_col?: string };
type GrupoEdad = { rango: string, grado: string };
type MenuComida = { nom_com: string, desc: string[] };
type MenuColacion = { nom_col: string, desc: string[] };
type MenuBebida = { nom_beb: string, desc: string[] };

export default function MenuDetailPage() {
    const router = useRouter();
    const params = useParams();
    const firestore = useFirestore();
    const { user } = useUser();
    const menuId = params.menuId as string;

    // State for all the data we'll show
    const [fullMenuDetails, setFullMenuDetails] = useState<any>(null);
    const [loadingDetails, setLoadingDetails] = useState(true);
    const [detailError, setDetailError] = useState<Error | null>(null);

    // 1. Fetch the saved menu
    const menuDocRef = useMemoFirebase(() => {
        if (!firestore || !user || !menuId) return null;
        return doc(firestore, 'usuarios', user.uid, 'menus_guardados', menuId);
    }, [firestore, user, menuId]);

    const { data: menuGuardado, isLoading: isLoadingMenu, error: menuError } = useDoc<MenuGuardado>(menuDocRef);

    useEffect(() => {
        const fetchDetails = async () => {
            if (!menuGuardado || !firestore) return;

            try {
                setLoadingDetails(true);
                
                // Helper to fetch a single document
                const getDocData = async (collection: string, id: string | undefined | null) => {
                    if (!id) return null;
                    const docRef = doc(firestore, collection, id);
                    const docSnap = await (await import('firebase/firestore')).getDoc(docRef);
                    return docSnap.exists() ? docSnap.data() : null;
                };

                // 2. Fetch all related documents in parallel
                const [
                    menuDiaData,
                    grupoEdadData,
                ] = await Promise.all([
                    getDocData('menus_dia', menuGuardado.nom_menu_id) as Promise<MenuDia | null>,
                    getDocData('gruposEdad', menuGuardado.grupo_edad_id) as Promise<GrupoEdad | null>,
                ]);

                if (!menuDiaData) {
                    throw new Error("No se pudo encontrar el menú del día base.");
                }

                const [
                    comidaData,
                    bebidaData,
                    colacionData,
                ] = await Promise.all([
                     getDocData('menus_comida', menuDiaData.men_com) as Promise<MenuComida | null>,
                     getDocData('menus_bebida', menuDiaData.men_beb) as Promise<MenuBebida | null>,
                     getDocData('menus_colacion', menuDiaData.men_col) as Promise<MenuColacion | null>,
                ]);

                // 3. Combine all data into a single object for rendering
                const preparationSteps = [
                    ...(comidaData?.desc || []),
                    ...(colacionData?.desc || []),
                    ...(bebidaData?.desc || [])
                ].join('\n\n');

                const selectedFoods = [
                    comidaData?.nom_com,
                    colacionData?.nom_col,
                    bebidaData?.nom_beb,
                ].filter(Boolean);

                setFullMenuDetails({
                    ...menuGuardado,
                    grupoEdad: grupoEdadData,
                    menuDia: menuDiaData,
                    preparacion: preparationSteps,
                    alimentos: selectedFoods,
                });
                
            } catch (err: any) {
                setDetailError(err);
            } finally {
                setLoadingDetails(false);
            }
        };

        fetchDetails();
    }, [menuGuardado, firestore]);

    const isLoading = isLoadingMenu || loadingDetails;
    const error = menuError || detailError;
    const menu = fullMenuDetails;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="ml-4 text-primary">Cargando detalles del menú...</p>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-center text-destructive p-4">
                <AlertCircle className="w-12 h-12 mb-4" />
                <h2 className="text-2xl font-bold">Error al cargar el menú</h2>
                <p className="mt-2 text-sm">{error.message}</p>
                <Button onClick={() => router.push('/dashboard/my-menus')} variant="outline" className="mt-6">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Volver a Mis Menús
                </Button>
            </div>
        );
    }

    if (!menu) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-center p-4">
                <h2 className="text-2xl font-bold text-primary">Menú no encontrado</h2>
                 <Button onClick={() => router.push('/dashboard/my-menus')} variant="outline" className="mt-6">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Volver a Mis Menús
                </Button>
            </div>
        );
    }
    
    const creationDate = menu.fecha_creacion?.toDate ? menu.fecha_creacion.toDate().toLocaleDateString() : 'N/A';

    return (
        <div className="p-4 sm:p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8">
                     <Button onClick={() => router.push('/dashboard/my-menus')} variant="outline" className="mb-4 bg-white/80">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Volver a Mis Menús
                    </Button>
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">{menu.titulo_menu}</h1>
                    <p className="text-muted-foreground mt-1">Creado el: {creationDate}</p>
                </header>

                <div className="space-y-6">
                    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary">Datos Generales</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                             <div className="p-4 rounded-lg bg-gray-50">
                                <Users className="w-8 h-8 mx-auto text-viridian mb-2" />
                                <p className="text-sm text-muted-foreground">Personas</p>
                                <p className="text-lg font-bold text-primary">{menu.porciones}</p>
                            </div>
                            <div className="p-4 rounded-lg bg-gray-50 col-span-2">
                                <p className="text-sm text-muted-foreground">Grupo de Edad</p>
                                <p className="text-lg font-bold text-primary">{menu.grupoEdad?.grado} ({menu.grupoEdad?.rango})</p>
                            </div>
                        </CardContent>
                    </Card>

                    {menu.alimentos && menu.alimentos.length > 0 && (
                        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                             <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-primary">Alimentos Seleccionados</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="list-disc list-inside text-muted-foreground">
                                    {menu.alimentos.map((food: string, index: number) => (
                                        <li key={index}>{food}</li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}

                    {menu.ingredientes_calculados && menu.ingredientes_calculados.length > 0 && (
                        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                             <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-primary">
                                    <ClipboardList /> Lista de Ingredientes
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Ingrediente</TableHead>
                                            <TableHead className="text-right">Cantidad</TableHead>
                                            <TableHead>Unidad</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {menu.ingredientes_calculados.map((ing: any, index: number) => (
                                            <TableRow key={index}>
                                                <TableCell>{ing.nombre}</TableCell>
                                                <TableCell className="text-right">{ing.cantidad}</TableCell>
                                                <TableCell>{ing.unidad}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}
                    
                     {menu.preparacion && (
                        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                             <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-primary">
                                    <ChefHat /> Preparación
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground whitespace-pre-line">{menu.preparacion}</p>
                            </CardContent>
                        </Card>
                     )}
                </div>
            </div>
        </div>
    );
}

    