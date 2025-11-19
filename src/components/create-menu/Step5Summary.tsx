'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from "@/hooks/use-toast";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useRouter } from "next/navigation";
import { CheckCircle, Leaf } from "lucide-react";
import { useState } from "react";
import jsPDF from "jspdf";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type Props = {
  onBack: () => void;
  data: Partial<MenuData>;
};

export default function Step5Summary({ onBack, data }: Props) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const router = useRouter();
    const [isSaved, setIsSaved] = useState(false);
    const [menuTitle, setMenuTitle] = useState(`Menú para ${data.personCount} persona(s)`);

    const formatIngredient = (ing: { name: string; quantity: number; unit: string }) => {
        if (ing.unit === 'g' && ing.quantity >= 1000) {
            const kg = ing.quantity / 1000;
            return `${ing.name}: ${kg.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}kg`;
        }
        return `${ing.name}: ${ing.quantity}${ing.unit}`;
    };

    const generatePDF = () => {
        const doc = new jsPDF();
        
        const primaryColor = '#17503D';
        const accentColor = '#5DB790';
        const textColor = '#333333';

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(primaryColor);
        doc.setFontSize(22);
        doc.text(menuTitle, 14, 22);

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

        if (data.ageGroup) addSection("Grupo de Edad:", data.ageGroup);
        if (data.personCount) addSection("Número de Raciones:", `${data.personCount} persona(s)`);
        if (data.menuDia?.nom_men) addSection("Menú Base:", data.menuDia.nom_men);
        if (data.totalIngredients?.length) addSection("Ingredientes Calculados:", data.totalIngredients.map(formatIngredient));
        if (data.recipeDescription) addSection("Preparación:", data.recipeDescription);

        doc.save(`${menuTitle.replace(/\s/g, '_')}.pdf`);
    };

    const handleSaveMenu = async () => {
        if (!user || !firestore) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Debes iniciar sesión para guardar un menú.",
            });
            return;
        }

        const menuToSave = {
            userId: user.uid,
            titulo_menu: menuTitle,
            grupo_edad_id: data.ageGroupId,
            porciones: data.personCount,
            nom_menu_id: data.menuDia?.id,
            ingredientes_calculados: data.totalIngredients?.map(ing => ({
                id: ing.id,
                nombre: ing.name,
                cantidad: ing.quantity,
                unidad: ing.unit,
            })) || [],
            fecha_creacion: serverTimestamp(),
        };
        
        const userMenusCollection = collection(firestore, 'usuarios', user.uid, 'menus_guardados');
        addDocumentNonBlocking(userMenusCollection, menuToSave);
        
        generatePDF();

        setIsSaved(true);
        toast({
            title: "¡Menú guardado!",
            description: "Tu nuevo menú se ha guardado y descargado.",
        });
    };

    if (isSaved) {
        return (
            <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
                 <CardContent className="p-6 md:p-8 text-center">
                    <CheckCircle className="w-16 h-16 text-viridian mx-auto mb-4"/>
                    <h2 className="text-2xl font-semibold text-primary mb-2">¡Tu menú fue guardado con éxito!</h2>
                    <p className="text-muted-foreground mb-6">El PDF se ha descargado. Ya puedes ver el menú en tu lista.</p>
                    <div className="flex gap-4 justify-center">
                         <Button onClick={() => router.push('/dashboard')} variant="outline" size="lg">
                            Ir al Inicio
                        </Button>
                        <Button onClick={() => router.push('/dashboard/my-menus')} size="lg">
                            Ver mis menús
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl font-semibold text-primary">
                <Leaf className="text-mint"/>
                Resumen del Menú
            </CardTitle>
        </CardHeader>
      <CardContent className="p-6 md:p-8 space-y-6">
        <div className="space-y-2">
            <Label htmlFor="menu-title" className="text-primary font-semibold">Título del Menú</Label>
            <Input 
                id="menu-title"
                value={menuTitle}
                onChange={(e) => setMenuTitle(e.target.value)}
                className="text-lg"
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <h3 className="font-semibold text-primary">Grupo de Edad</h3>
                <p className="text-muted-foreground">{data.ageGroup}</p>
            </div>
            <div>
                <h3 className="font-semibold text-primary">Número de Raciones</h3>
                <p className="text-muted-foreground">{data.personCount} persona(s)</p>
            </div>
        </div>

        <div>
            <h3 className="font-semibold text-primary">Menú Base Seleccionado</h3>
             <p className="text-muted-foreground">{data.menuDia?.nom_men}</p>
        </div>
        
         <div>
            <h3 className="font-semibold text-primary">Ingredientes Calculados</h3>
            <ul className="list-disc list-inside text-muted-foreground columns-2">
                {data.totalIngredients?.map(ing => <li key={ing.name}>{formatIngredient(ing)}</li>)}
            </ul>
        </div>

         <div>
            <h3 className="font-semibold text-primary">Preparación</h3>
            <p className="text-muted-foreground whitespace-pre-line">{data.recipeDescription}</p>
        </div>
        
        <div className="flex justify-between pt-6">
          <Button onClick={onBack} variant="outline" size="lg">
            &larr; Atrás
          </Button>
          <Button onClick={handleSaveMenu} size="lg" disabled={!menuTitle}>
            Guardar y Descargar PDF
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

    