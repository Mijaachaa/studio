
'use client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Download, Trash2, Eye, Calendar, Users, ClipboardList } from 'lucide-react';
import { useFirestore, useUser, deleteDocumentNonBlocking } from "@/firebase";
import { doc } from 'firebase/firestore';
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import jsPDF from "jspdf";
import type { Timestamp } from 'firebase/firestore';

type MenuGuardado = {
  id: string;
  titulo_menu: string;
  fecha_creacion: Timestamp;
  grupo_edad_id: string;
  porciones: number;
  nom_menu_id: string;
  ingredientes_calculados: { nombre: string; cantidad: number; unidad: string }[];
  // Assuming these will be fetched or joined later for the PDF
  ageGroup?: string;
  recipeDescription?: string;
};

const formatIngredient = (ing: { nombre: string; cantidad: number; unidad: string }) => {
    if (ing.unidad === 'g' && ing.cantidad >= 1000) {
        const kg = ing.cantidad / 1000;
        return `${ing.nombre}: ${kg.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}kg`;
    }
    // For string quantities like "1/2", just return them as is
    if (typeof ing.cantidad === 'string') {
        return `${ing.nombre}: ${ing.cantidad} ${ing.unidad}`;
    }
    return `${ing.nombre}: ${ing.cantidad}${ing.unidad}`;
};

export default function MenuCard({ menu }: { menu: MenuGuardado }) {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();

    const handleDelete = () => {
        if (!user) {
            toast({ variant: "destructive", title: "No estás autenticado." });
            return;
        }
        const menuDocRef = doc(firestore, 'usuarios', user.uid, 'menus_guardados', menu.id);
        deleteDocumentNonBlocking(menuDocRef);
        toast({
            title: "Menú eliminado",
            description: `El menú "${menu.titulo_menu}" ha sido eliminado.`,
        });
    };
    
    const generatePDF = () => {
        // This function might need to be adjusted to fetch related data if not present
        const doc = new jsPDF();
        const primaryColor = '#17503D';
        const accentColor = '#5DB790';
        const textColor = '#333333';
        
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(primaryColor);
        doc.setFontSize(22);
        doc.text(menu.titulo_menu, 14, 22);

        doc.setLineWidth(0.5);
        doc.setDrawColor(accentColor);
        doc.line(14, 25, 196, 25);

        let yPosition = 40;

        const addSection = (title: string, content: string | string[]) => {
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(primaryColor);
            doc.setFontSize(14);
            doc.text(title, 14, yPosition);
            yPosition += 8;

            doc.setFont('helvetica', 'normal');
            doc.setTextColor(textColor);
            doc.setFontSize(12);
            if (Array.isArray(content)) {
                content.forEach(item => {
                    const splitText = doc.splitTextToSize(`- ${item}`, 170);
                    doc.text(splitText, 20, yPosition);
                    yPosition += (splitText.length * 5) + 2;
                });
            } else {
                 const splitContent = doc.splitTextToSize(content, 170);
                 doc.text(splitContent, 14, yPosition);
                 yPosition += (splitContent.length * 6) + 4;
            }
            yPosition += 8;
        };

        addSection("Número de Raciones:", `${menu.porciones} persona(s)`);
        if (menu.ingredientes_calculados?.length) addSection("Ingredientes Calculados:", menu.ingredientes_calculados.map(formatIngredient));
        if (menu.recipeDescription) addSection("Preparación:", menu.recipeDescription);

        doc.save(`Menu_${menu.titulo_menu.replace(/\s/g, '_')}.pdf`);
    };

    const creationDate = menu.fecha_creacion?.toDate ? menu.fecha_creacion.toDate().toLocaleDateString() : 'Fecha no disponible';

    return (
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl flex flex-col hover:scale-105 hover:shadow-md transition-all">
            <CardHeader>
                <CardTitle className="text-primary">{menu.titulo_menu}</CardTitle>
                <CardDescription className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4" /> {creationDate}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground"><Users className="w-4 h-4 text-viridian" /> <span>Para <strong>{menu.porciones}</strong> personas</span></div>
                <div className="flex items-center gap-2 text-muted-foreground"><ClipboardList className="w-4 h-4 text-viridian" /> <span><strong>{menu.ingredientes_calculados?.length || 0}</strong> ingredientes</span></div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2 p-4 bg-gray-50/50 rounded-b-2xl">
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                            <Trash2 className="w-5 h-5"/>
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Esto eliminará permanentemente el menú.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                <Button variant="outline" size="sm" onClick={generatePDF}>
                    <Download className="w-4 h-4 mr-2" />
                    PDF
                </Button>
                <Button asChild size="sm">
                    <Link href={`/dashboard/my-menus/${menu.id}`}>
                        <Eye className="w-4 h-4 mr-2" />
                        Ver detalles
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
}

    