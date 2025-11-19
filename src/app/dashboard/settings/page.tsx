
'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useFirestore } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import ingredientesData from '@/lib/seed-data/ingredientes.json';
import { Database, Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function SettingsPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    const handleSeedIngredients = async () => {
        setIsLoading(true);
        if (!firestore) {
            toast({
                variant: 'destructive',
                title: 'Error de Firestore',
                description: 'No se pudo conectar a la base de datos.',
            });
            setIsLoading(false);
            return;
        }

        const ingredientsCollection = collection(firestore, 'ingredientes');
        const batch = writeBatch(firestore);

        ingredientesData.forEach((ingrediente) => {
            const docRef = doc(ingredientsCollection, ingrediente.id);
            batch.set(docRef, {
                nombre: ingrediente.nombre,
                unidad: ingrediente.unidad,
            });
        });

        try {
            await batch.commit();
            toast({
                title: '¡Éxito!',
                description: `Se han cargado ${ingredientesData.length} ingredientes en Firestore.`,
            });
            setIsLoaded(true);
        } catch (error) {
            // Reemplazamos console.error con el emisor de errores contextuales
            const permissionError = new FirestorePermissionError({
                path: 'ingredientes', // La operación es a nivel de colección/batch
                operation: 'write', // Un batch es una operación de escritura
                requestResourceData: { info: `Batch write of ${ingredientesData.length} ingredients` }
            });
            errorEmitter.emit('permission-error', permissionError);

            // Mantenemos una notificación genérica para el usuario
            toast({
                variant: 'destructive',
                title: 'Error al cargar los datos',
                description: 'No se pudieron guardar los ingredientes. Permisos insuficientes.',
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
                        Gestiona los datos y preferencias de la aplicación.
                    </p>
                </header>

                <div className="space-y-8">
                    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary">
                                <Database className="w-6 h-6" />
                                Gestión de Datos Maestros
                            </CardTitle>
                            <CardDescription>
                                Carga los datos iniciales necesarios para el funcionamiento de la aplicación.
                                Esta acción solo debe realizarse una vez.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4">
                                <Button 
                                    onClick={handleSeedIngredients} 
                                    disabled={isLoading || isLoaded}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Cargando...
                                        </>
                                    ) : isLoaded ? 'Datos Cargados' : 'Cargar Ingredientes a Firestore'}
                                </Button>
                                {isLoaded && <p className="text-sm text-green-600">Los ingredientes ya han sido cargados.</p>}
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                                Esto poblará la colección 'ingredientes' con {ingredientesData.length} documentos.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
