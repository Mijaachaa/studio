
'use client';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Users, Flame, Utensils, ClipboardList, ChefHat, Loader2, AlertCircle } from 'lucide-react';
import type { Timestamp } from 'firebase/firestore';

type Menu = {
    title: string;
    createdAt: Timestamp;
    ageGroup: string;
    personCount: number;
    energyRequirement: number;
    foods: { name: string; porcion?: number; unidad?: string; caloriasPorRacion?: number }[];
    totalIngredients: { name: string; quantity: number; unit: string }[];
    recipeDescription: string;
};

export default function MenuDetailPage() {
    const router = useRouter();
    const params = useParams();
    const firestore = useFirestore();
    const menuId = params.menuId as string;

    const menuDocRef = useMemoFirebase(() => {
        if (!firestore || !menuId) return null;
        return doc(firestore, 'menus', menuId);
    }, [firestore, menuId]);

    const { data: menu, isLoading, error } = useDoc<Menu>(menuDocRef);
    
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center text-destructive">
                <AlertCircle className="w-12 h-12 mb-4" />
                <h2 className="text-2xl font-bold">Error al cargar el menú</h2>
                <p className="mt-2 text-sm">{error.message}</p>
                <Button onClick={() => router.push('/my-menus')} variant="outline" className="mt-6">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Volver a Mis Menús
                </Button>
            </div>
        );
    }

    if (!menu) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center">
                <h2 className="text-2xl font-bold text-primary">Menú no encontrado</h2>
                 <Button onClick={() => router.push('/my-menus')} variant="outline" className="mt-6">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Volver a Mis Menús
                </Button>
            </div>
        );
    }
    
    const creationDate = menu.createdAt?.toDate ? menu.createdAt.toDate().toLocaleDateString() : 'N/A';

    return (
        <div className="min-h-screen bg-gradient-to-b from-mint to-celadon-light p-4 sm:p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8">
                     <Button onClick={() => router.push('/my-menus')} variant="outline" className="mb-4 bg-white/80">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Volver a Mis Menús
                    </Button>
                    <h1 className="text-3xl md:text-4xl font-bold text-primary">{menu.title}</h1>
                    <p className="text-muted-foreground mt-1">Creado el: {creationDate}</p>
                </header>

                <div className="space-y-6">
                    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary">Datos Generales</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                             <div className="p-4 rounded-lg bg-gray-50">
                                <Users className="w-8 h-8 mx-auto text-viridian mb-2" />
                                <p className="text-sm text-muted-foreground">Personas</p>
                                <p className="text-lg font-bold text-primary">{menu.personCount}</p>
                            </div>
                             <div className="p-4 rounded-lg bg-gray-50">
                                <Flame className="w-8 h-8 mx-auto text-viridian mb-2" />
                                <p className="text-sm text-muted-foreground">Calorías</p>
                                <p className="text-lg font-bold text-primary">{menu.energyRequirement} kcal</p>
                            </div>
                            <div className="p-4 rounded-lg bg-gray-50">
                                <Utensils className="w-8 h-8 mx-auto text-viridian mb-2" />
                                <p className="text-sm text-muted-foreground">Alimentos</p>
                                <p className="text-lg font-bold text-primary">{menu.foods?.length || 0}</p>
                            </div>
                             <div className="p-4 rounded-lg bg-gray-50">
                                <ClipboardList className="w-8 h-8 mx-auto text-viridian mb-2" />
                                <p className="text-sm text-muted-foreground">Ingredientes</p>
                                <p className="text-lg font-bold text-primary">{menu.totalIngredients?.length || 0}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {menu.foods && menu.foods.length > 0 && (
                        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                             <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-primary">Alimentos Seleccionados</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nombre</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {menu.foods.map((food, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{food.name}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {menu.totalIngredients && menu.totalIngredients.length > 0 && (
                        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                             <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-primary">Ingredientes Totales</CardTitle>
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
                                        {menu.totalIngredients.map((ing, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{ing.name}</TableCell>
                                                <TableCell className="text-right">{ing.quantity}</TableCell>
                                                <TableCell>{ing.unit}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}
                    
                     {menu.recipeDescription && (
                        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                             <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-primary">
                                    <ChefHat /> Preparación
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground whitespace-pre-line">{menu.recipeDescription}</p>
                            </CardContent>
                        </Card>
                     )}
                </div>
            </div>
        </div>
    );
}
    