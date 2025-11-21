'use client';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Users, ClipboardList, ChefHat, Loader2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getDoc as getDocFirestore } from 'firebase/firestore';


// Type for the saved menu document
type MenuGuardado = {
    id: string;
    titulo_menu: string;
    fecha_creacion: any;
    grupo_edad_id: string;
    porciones: number;
    nom_menu_id: string;
    ingredientes_calculados: { nombre: string; cantidad: number; unidad: string }[];
};

export default function MenuDetailPage() {
    const router = useRouter();
    const params = useParams();
    const firestore = useFirestore();
    const { user } = useUser();
    const menuId = params.menuId as string;

    // Datos del menú
    const [fullMenuDetails, setFullMenuDetails] = useState<any>(null);
    const [loadingDetails, setLoadingDetails] = useState(true);
    const [detailError, setDetailError] = useState<Error | null>(null);

    // 1. Referencia del documento
    const menuDocRef = useMemoFirebase(() => {
        if (!firestore || !user || !menuId) return null;
        return doc(firestore, 'usuarios', user.uid, 'menus_guardados', menuId);
    }, [firestore, user, menuId]);

    const { data: menuGuardado, isLoading: isLoadingMenu, error: menuError } = useDoc<MenuGuardado>(menuDocRef);

    // 2. Fetch de detalles
    useEffect(() => {
        const fetchDetails = async () => {
            if (!menuGuardado || !firestore) return;
            try {
                setLoadingDetails(true);

                const getDocData = async (collectionName: string, id?: string | null) => {
                    if (!id) return null;
                    const docRef = doc(firestore, collectionName, id);
                    const docSnap = await getDocFirestore(docRef);
                    return docSnap.exists() ? docSnap.data() : null;
                };

                const menuDiaData = await getDocData('menus_dia', menuGuardado.nom_menu_id);
                const grupoEdadData = await getDocData('gruposEdad', menuGuardado.grupo_edad_id);

                if (!menuDiaData) throw new Error("No se pudo encontrar el menú del día base.");

                const comidaData = await getDocData('menus_comida', menuDiaData.men_com);
                const bebidaData = await getDocData('menus_bebida', menuDiaData.men_beb);
                const colacionData = await getDocData('menus_colacion', menuDiaData.men_col);

                const preparationSteps = [
                    ...(comidaData?.desc || []),
                    ...(colacionData?.desc || []),
                    ...(bebidaData?.desc || [])
                ].join('\n\n');

                const selectedFoods = [
                    comidaData?.nom_com,
                    (colacionData as any)?.nom_colacion,
                    (bebidaData as any)?.nom_bebida,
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

    // --- Render ---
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
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full">
                        <div className="p-4 rounded-lg bg-gray-50 w-full flex flex-col items-center sm:items-start">
                            <Users className="w-8 h-8 mb-2 text-viridian" />
                            <p className="text-sm text-muted-foreground">Personas</p>
                            <p className="text-lg font-bold text-primary">{menu.porciones}</p>
                        </div>
                        <div className="p-4 rounded-lg bg-gray-50 w-full flex flex-col items-center sm:items-start sm:col-span-1 md:col-span-2">
                            <p className="text-sm text-muted-foreground">Grupo de Edad</p>
                            <p className="text-lg font-bold text-primary">{menu.grupoEdad?.grado} ({menu.grupoEdad?.rango})</p>
                        </div>
                    </CardContent>
                </Card>

                {menu.alimentos?.length > 0 && (
                    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary">Alimentos Seleccionados</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="list-disc list-inside text-muted-foreground">
                                {menu.alimentos.map((food: string, idx: number) => <li key={idx}>{food}</li>)}
                            </ul>
                        </CardContent>
                    </Card>
                )}

                {menu.ingredientes_calculados?.length > 0 && (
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
                                    {menu.ingredientes_calculados.map((ing: any, idx: number) => (
                                        <TableRow key={idx}>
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
    );
}
