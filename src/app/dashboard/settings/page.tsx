
'use client';
import { useState } from 'react';
import { useFirestore } from '@/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ingredientesData } from '@/lib/seed-data/ingredientes';
import { Loader2, CheckCircle } from 'lucide-react';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

export default function SettingsPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);

    const handleSeedIngredients = async () => {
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
            const ingredientesCollection = collection(firestore, 'ingredientes');

            ingredientesData.forEach((ingrediente) => {
                const docRef = doc(ingredientesCollection, ingrediente.id);
                batch.set(docRef, ingrediente);
            });

            await batch.commit();

            toast({
                title: '¡Éxito!',
                description: `Se han cargado ${ingredientesData.length} ingredientes a Firestore.`,
            });
            setIsCompleted(true);
        } catch (error) {
             const permissionError = new FirestorePermissionError({
                path: 'ingredientes',
                operation: 'write',
                requestResourceData: { info: `Batch write of ${ingredientesData.length} ingredients` }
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
                                Esta acción solo debe realizarse una vez.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4">
                                <Button
                                    onClick={handleSeedIngredients}
                                    disabled={isLoading || isCompleted}
                                >
                                    {isLoading ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : isCompleted ? (
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                    ) : null}
                                    {isCompleted ? 'Ingredientes Cargados' : 'Cargar Ingredientes a Firestore'}
                                </Button>
                                {isCompleted && <p className="text-sm text-green-600">¡Carga completada con éxito!</p>}
                            </div>
                        </CardContent>
                    </Card>
                </main>
            </div>
        </div>
    );
}
