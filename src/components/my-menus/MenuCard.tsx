
'use client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Download, Trash2, Eye, Calendar, Users, Flame, Utensils, ClipboardList } from 'lucide-react';
import { useFirestore, deleteDocumentNonBlocking } from "@/firebase";
import { doc } from 'firebase/firestore';
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import jsPDF from "jspdf";
import { Timestamp } from 'firebase/firestore';


type MenuDocument = {
    id: string;
    title: string;
    createdAt: Timestamp;
    ageGroup: string;
    personCount: number;
    energyRequirement: number;
    foods: { name: string }[];
    totalIngredients: { name: string; quantity: number; unit: string }[];
    recipeDescription: string;
};

const formatIngredient = (ing: { name: string; quantity: number; unit: string }) => {
    if (ing.unit === 'g' && ing.quantity >= 1000) {
        const kg = ing.quantity / 1000;
        return `${ing.name}: ${kg.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}kg`;
    }
    return `${ing.name}: ${ing.quantity}${ing.unit}`;
};

export default function MenuCard({ menu }: { menu: MenuDocument }) {
    const firestore = useFirestore();
    const { toast } = useToast();

    const handleDelete = () => {
        const menuDocRef = doc(firestore, 'menus', menu.id);
        deleteDocumentNonBlocking(menuDocRef);
        toast({
            title: "Menú eliminado",
            description: `El menú "${menu.title}" ha sido eliminado.`,
        });
    };
    
    const generatePDF = () => {
        const doc = new jsPDF();
        const primaryColor = '#17503D';
        const accentColor = '#5DB790';
        const textColor = '#333333';
        
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(primaryColor);
        doc.setFontSize(22);
        doc.text("Resumen del Menú - MN Optimization", 14, 22);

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

        if (menu.title) addSection("Título del Menú:", menu.title);
        if (menu.ageGroup) addSection("Grupo de Edad:", menu.ageGroup);
        if (menu.personCount) addSection("Número de Raciones:", `${menu.personCount} persona(s)`);
        if (menu.foods?.length) addSection("Alimentos Seleccionados:", menu.foods.map(f => f.name));
        if (menu.totalIngredients?.length) addSection("Ingredientes Necesarios:", menu.totalIngredients.map(formatIngredient));
        if (menu.recipeDescription) addSection("Preparación:", menu.recipeDescription);

        doc.save(`Menu_${menu.title.replace(/\s/g, '_')}.pdf`);
    };

    const creationDate = menu.createdAt?.toDate ? menu.createdAt.toDate().toLocaleDateString() : 'Fecha no disponible';

    return (
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-2xl flex flex-col hover:scale-105 hover:shadow-md transition-all">
            <CardHeader>
                <CardTitle className="text-primary">{menu.title}</CardTitle>
                <CardDescription className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4" /> {creationDate}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground"><Users className="w-4 h-4 text-viridian" /> <span>Para <strong>{menu.personCount}</strong> personas</span></div>
                <div className="flex items-center gap-2 text-muted-foreground"><Flame className="w-4 h-4 text-viridian" /> <span><strong>{menu.energyRequirement}</strong> kcal</span></div>
                <div className="flex items-center gap-2 text-muted-foreground"><Utensils className="w-4 h-4 text-viridian" /> <span><strong>{menu.foods?.length || 0}</strong> alimentos</span></div>
                <div className="flex items-center gap-2 text-muted-foreground"><ClipboardList className="w-4 h-4 text-viridian" /> <span><strong>{menu.totalIngredients?.length || 0}</strong> ingredientes</span></div>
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
    
