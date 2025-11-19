'use client';
import { useState } from 'react';
import { useFirestore } from '@/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ingredientesData } from '@/lib/seed-data/ingredientes';
import { menusComidaData } from '@/lib/seed-data/menus_comida';
import { menusColacionData } from '@/lib/seed-data/menus_colacion';
import { menusBebidaData } from '@/lib/seed-data/menus_bebida';
import { menusDiaData } from '@/lib/seed-data/menus_dia';
import { gruposEdadData } from '@/lib/seed-data/grupos_edad';
import { Loader2, CheckCircle } from 'lucide-react';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

export default function SettingsPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isLoadingIngredients, setIsLoadingIngredients] = useState(false);
    const [isCompletedIngredients, setIsCompletedIngredients] = useState(false);
    const [isLoadingMenus, setIsLoadingMenus] = useState(false);
    const [isCompletedMenus, setIsCompletedMenus] = useState(false);
    const [isLoadingColaciones, setIsLoadingColaciones] = useState(false);
    const [isCompletedColaciones, setIsCompletedColaciones] = useState(false);
    const [isLoadingBebidas, setIsLoadingBebidas] = useState(false);
    const [isCompletedBebidas, setIsCompletedBebidas] = useState(false);
    const [isLoadingMenusDia, setIsLoadingMenusDia] = useState(false);
    const [isCompletedMenusDia, setIsCompletedMenusDia] = useState(false);
    const [isLoadingGruposEdad, setIsLoadingGruposEdad] = useState(false);
    const [isCompletedGruposEdad, setIsCompletedGruposEdad] = useState(false);

    const handleSeedData = async (
        setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
        setIsCompleted: React.Dispatch<React.SetStateAction<boolean>>,
        collectionName: string,
        data: any[],
        dataLabel: string,
    ) => {
        setIsLoading(true);
        if (!firestore) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Firestore no está disponible.',
            });
            setIsLoading(false);
            return;
        }

        try {
            const batch = writeBatch(firestore);
            const dataCollection = collection(firestore, collectionName);

            data.forEach((item) => {
                const docRef = doc(dataCollection, item.id);
                batch.set(docRef, item);
            });

            await batch.commit();

            toast({
                title: '¡Éxito!',
                description: `Se han cargado ${data.length} ${dataLabel} a Firestore.`,
            });
            setIsCompleted(true);
        } catch (error) {
             const permissionError = new FirestorePermissionError({
                path: collectionName,
                operation: 'write',
                requestResourceData: { info: `Batch write of ${data.length} ${dataLabel}` }
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({
                variant: 'destructive',
                title: 'Error de permisos',
                description: 'No tienes permiso para cargar los datos. Revisa las reglas de seguridad de Firestore.',
            });
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="p-4 sm:p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">Configuración</h1>
                    <p className="text-muted-foreground mt-1">
                        Gestiona los datos y configuraciones de la aplicación.
                    </p>
                </header>

                <main className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Gestión de Datos Maestros</CardTitle>
                            <CardDescription>
                                Carga los datos iniciales necesarios para el funcionamiento de la aplicación en Firestore.
                                Cada acción solo debe realizarse una vez.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-4 p-4 border rounded-lg">
                                <div>
                                    <h3 className="font-semibold text-primary">Ingredientes</h3>
                                    <p className="text-sm text-muted-foreground">Carga la lista de todos los ingredientes base.</p>
                                </div>
                                <div className="ml-auto flex-shrink-0">
                                     <Button
                                        onClick={() => handleSeedData(setIsLoadingIngredients, setIsCompletedIngredients, 'ingredientes', ingredientesData, 'ingredientes')}
                                        disabled={isLoadingIngredients || isCompletedIngredients}
                                    >
                                        {isLoadingIngredients ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : isCompletedIngredients ? (
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                        ) : null}
                                        {isCompletedIngredients ? 'Ingredientes Cargados' : 'Cargar Ingredientes'}
                                    </Button>
                                </div>
                            </div>
                             <div className="flex items-center gap-4 p-4 border rounded-lg">
                                <div>
                                    <h3 className="font-semibold text-primary">Menús de Comida</h3>
                                    <p className="text-sm text-muted-foreground">Carga la lista de recetas de comida principal.</p>
                                </div>
                                <div className="ml-auto flex-shrink-0">
                                     <Button
                                        onClick={() => handleSeedData(setIsLoadingMenus, setIsCompletedMenus, 'menus_comida', menusComidaData, 'menús de comida')}
                                        disabled={isLoadingMenus || isCompletedMenus}
                                    >
                                        {isLoadingMenus ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : isCompletedMenus ? (
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                        ) : null}
                                        {isCompletedMenus ? 'Menús Cargados' : 'Cargar Menús de Comida'}
                                    </Button>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 border rounded-lg">
                                <div>
                                    <h3 className="font-semibold text-primary">Menús de Colación</h3>
                                    <p className="text-sm text-muted-foreground">Carga la lista de recetas de colaciones o snacks.</p>
                                </div>
                                <div className="ml-auto flex-shrink-0">
                                     <Button
                                        onClick={() => handleSeedData(setIsLoadingColaciones, setIsCompletedColaciones, 'menus_colacion', menusColacionData, 'menús de colación')}
                                        disabled={isLoadingColaciones || isCompletedColaciones}
                                    >
                                        {isLoadingColaciones ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : isCompletedColaciones ? (
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                        ) : null}
                                        {isCompletedColaciones ? 'Menús Cargados' : 'Cargar Menús de Colación'}
                                    </Button>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 border rounded-lg">
                                <div>
                                    <h3 className="font-semibold text-primary">Menús de Bebida</h3>
                                    <p className="text-sm text-muted-foreground">Carga la lista de recetas de bebidas.</p>
                                </div>
                                <div className="ml-auto flex-shrink-0">
                                     <Button
                                        onClick={() => handleSeedData(setIsLoadingBebidas, setIsCompletedBebidas, 'menus_bebida', menusBebidaData, 'menús de bebida')}
                                        disabled={isLoadingBebidas || isCompletedBebidas}
                                    >
                                        {isLoadingBebidas ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : isCompletedBebidas ? (
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                        ) : null}
                                        {isCompletedBebidas ? 'Bebidas Cargadas' : 'Cargar Menús de Bebida'}
                                    </Button>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 border rounded-lg">
                                <div>
                                    <h3 className="font-semibold text-primary">Menús del Día</h3>
                                    <p className="text-sm text-muted-foreground">Carga los menús del día predefinidos.</p>
                                </div>
                                <div className="ml-auto flex-shrink-0">
                                     <Button
                                        onClick={() => handleSeedData(setIsLoadingMenusDia, setIsCompletedMenusDia, 'menus_dia', menusDiaData, 'menús del día')}
                                        disabled={isLoadingMenusDia || isCompletedMenusDia}
                                    >
                                        {isLoadingMenusDia ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : isCompletedMenusDia ? (
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                        ) : null}
                                        {isCompletedMenusDia ? 'Menús Cargados' : 'Cargar Menús del Día'}
                                    </Button>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 border rounded-lg">
                                <div>
                                    <h3 className="font-semibold text-primary">Grupos de Edad</h3>
                                    <p className="text-sm text-muted-foreground">Carga los grupos de edad y sus requerimientos.</p>
                                </div>
                                <div className="ml-auto flex-shrink-0">
                                     <Button
                                        onClick={() => handleSeedData(setIsLoadingGruposEdad, setIsCompletedGruposEdad, 'gruposEdad', gruposEdadData, 'grupos de edad')}
                                        disabled={isLoadingGruposEdad || isCompletedGruposEdad}
                                    >
                                        {isLoadingGruposEdad ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : isCompletedGruposEdad ? (
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                        ) : null}
                                        {isCompletedGruposEdad ? 'Grupos Cargados' : 'Cargar Grupos de Edad'}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </main>
            </div>
        </div>
    );
}
