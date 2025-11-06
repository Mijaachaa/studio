'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection } from 'firebase/firestore';
import { useToast } from "@/hooks/use-toast";
import { MenuData } from '@/app/create-menu/page';
import { useRouter } from "next/navigation";
import { CheckCircle, Leaf } from "lucide-react";
import { useState } from "react";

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
            title: `Menú para ${data.ageGroup}`,
            description: `Menú para ${data.personCount} persona(s)`,
            ageGroup: data.ageGroup,
            energyRequirement: data.energyRequirement,
            createdAt: new Date(),
            ingredients: data.totalIngredients || [],
            foods: data.foods || [],
        };
        
        const menusCollection = collection(firestore, 'menus');
        addDocumentNonBlocking(menusCollection, menuToSave);
        
        setIsSaved(true);
        toast({
            title: "¡Menú guardado!",
            description: "Tu nuevo menú se ha guardado correctamente.",
        });
    };
    
    const formatIngredient = (ing: { name: string; quantity: number; unit: string }) => {
        if (ing.unit === 'g' && ing.quantity >= 1000) {
            const kg = ing.quantity / 1000;
            return `${ing.name}: ${kg.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}kg`;
        }
        return `${ing.name}: ${ing.quantity}${ing.unit}`;
    };

    if (isSaved) {
        return (
            <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
                 <CardContent className="p-6 md:p-8 text-center">
                    <CheckCircle className="w-16 h-16 text-viridian mx-auto mb-4"/>
                    <h2 className="text-2xl font-semibold text-primary mb-2">¡Tu menú fue guardado con éxito!</h2>
                    <p className="text-muted-foreground mb-6">Ya puedes verlo en tu lista de menús.</p>
                    <div className="flex gap-4 justify-center">
                         <Button onClick={() => router.push('/dashboard')} variant="outline" size="lg">
                            Ir al Inicio
                        </Button>
                        <Button onClick={() => router.push('/my-menus')} size="lg">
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
      <CardContent className="p-6 md:p-8 space-y-4">
        <div>
            <h3 className="font-semibold text-primary">Grupo de Edad</h3>
            <p className="text-muted-foreground">{data.ageGroup}</p>
        </div>
        <div>
            <h3 className="font-semibold text-primary">Número de Raciones</h3>
            <p className="text-muted-foreground">{data.personCount} persona(s)</p>
        </div>
        <div>
            <h3 className="font-semibold text-primary">Alimentos Seleccionados</h3>
            <ul className="list-disc list-inside text-muted-foreground">
                {data.foods?.map(food => <li key={food.name}>{food.name}</li>)}
            </ul>
        </div>
         <div>
            <h3 className="font-semibold text-primary">Ingredientes Necesarios</h3>
            <ul className="list-disc list-inside text-muted-foreground">
                {data.totalIngredients?.map(ing => <li key={ing.name}>{formatIngredient(ing)}</li>)}
            </ul>
        </div>
        
        <div className="flex justify-between pt-6">
          <Button onClick={onBack} variant="outline" size="lg">
            &larr; Atrás
          </Button>
          <Button onClick={handleSaveMenu} size="lg">
            Guardar Menú
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
