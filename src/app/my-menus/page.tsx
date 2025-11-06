
'use client';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { PlusCircle, FileText, Loader2 } from 'lucide-react';
import Link from 'next/link';
import MenuCard from '@/components/my-menus/MenuCard';
import { useMemo } from 'react';

export default function MyMenusPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const menusQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
            collection(firestore, 'menus'),
            where('userId', '==', user.uid)
        );
    }, [firestore, user]);

    const { data: menus, isLoading: isLoadingMenus } = useCollection(menusQuery);

    const sortedMenus = useMemo(() => {
        if (!menus) return [];
        return [...menus].sort((a, b) => {
            const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
            const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
            return dateB - dateA;
        });
    }, [menus]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-mint to-celadon-light p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-primary">Mis Menús</h1>
                        <p className="text-muted-foreground mt-1">
                            Consulta, descarga o revisa tus menús generados.
                        </p>
                    </div>
                    <Button asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
                        <Link href="/create-menu">
                            <PlusCircle className="mr-2 h-5 w-5" />
                            Nuevo Menú
                        </Link>
                    </Button>
                </header>

                <main>
                    {isLoadingMenus && (
                        <div className="flex flex-col items-center justify-center text-center py-20">
                            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                            <p className="text-lg text-primary font-semibold">Cargando tus menús...</p>
                        </div>
                    )}
                    
                    {!isLoadingMenus && sortedMenus && sortedMenus.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                           {sortedMenus.map((menu) => (
                               <MenuCard key={menu.id} menu={menu} />
                           ))}
                        </div>
                    )}

                    {!isLoadingMenus && (!sortedMenus || sortedMenus.length === 0) && (
                        <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-12 mt-8">
                            <FileText className="mx-auto h-16 w-16 text-gray-400" />
                            <h2 className="mt-6 text-2xl font-semibold text-primary">No tienes menús guardados</h2>
                            <p className="mt-2 text-muted-foreground">¡Es un buen momento para empezar a planificar!</p>
                             <Button asChild className="mt-6 bg-accent hover:bg-accent/90 text-accent-foreground">
                                <Link href="/create-menu">
                                    <PlusCircle className="mr-2 h-5 w-5" />
                                    Crea tu primer menú
                                </Link>
                            </Button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

    
