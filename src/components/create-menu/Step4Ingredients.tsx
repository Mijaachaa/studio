'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useEffect, useState } from "react";
import { useFirestore } from "@/firebase";
import { doc } from 'firebase/firestore';
import { Loader2 } from "lucide-react";

type IngredientInfo = { id: string; nombre: string; };
type IngredientRef = { id: string; cantidad: number | string; unidad: string; nota?: string; };

type MenuComidaDoc = {
  desc: string[];
  ingredientes?: IngredientRef[];
  nom_com: string;
};
type MenuColacionDoc = {
  desc: string[];
  ingredientes?: IngredientRef[];
  nom_colacion: string;
};
type MenuBebidaDoc = {
  desc: string[];
  ingredientes?: IngredientRef[];
  nom_bebida: string;
};

type MenuDiaDoc = {
    men_com?: string;
    men_beb?: string;
    men_col?: string;
}

type CalculatedIngredient = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
}

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
};

// Helper function to parse quantity which can be a number or a fraction string like "1/2"
const parseQuantity = (qty: number | string): number => {
  if (typeof qty === 'number') {
    return qty;
  }
  if (typeof qty === 'string') {
    if (qty.includes('/')) {
      const parts = qty.split('/');
      return parseInt(parts[0], 10) / parseInt(parts[1], 10);
    }
    return parseFloat(qty);
  }
  return 0;
};

export default function Step4Ingredients({ onNext, onBack, data }: Props) {
  const firestore = useFirestore();
  const [loading, setLoading] = useState(true);
  const [recipeDescription, setRecipeDescription] = useState("");
  const [totalIngredients, setTotalIngredients] = useState<CalculatedIngredient[]>([]);

  useEffect(() => {
    const fetchAndCalculate = async () => {
      if (!firestore || !data.menuDia || !data.personCount) {
        setLoading(false);
        return;
      }

      setLoading(true);
      
      const getDocData = async (collectionName: string, id: string | undefined | null) => {
        if (!id) return null;
        const docRef = doc(firestore, collectionName, id);
        const docSnap = await (await import('firebase/firestore')).getDoc(docRef);
        return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
      };

      try {
        const menuDiaDoc = data.menuDia as MenuDiaDoc;

        const [comida, bebida, colacion] = await Promise.all([
          getDocData('menus_comida', menuDiaDoc.men_com) as Promise<MenuComidaDoc | null>,
          getDocData('menus_bebida', menuDiaDoc.men_beb) as Promise<MenuBebidaDoc | null>,
          getDocData('menus_colacion', menuDiaDoc.men_col) as Promise<MenuColacionDoc | null>,
        ]);
        
        const allIngredientRefs: IngredientRef[] = [
          ...(comida?.ingredientes || []),
          ...(bebida?.ingredientes || []),
          ...(colacion?.ingredientes || []),
        ];

        const allDescriptions: string[] = [];
        if (comida) allDescriptions.push(`--- ${comida.nom_com} ---\n${(comida.desc || []).join('\n')}`);
        if (colacion) allDescriptions.push(`--- ${colacion.nom_colacion} ---\n${(colacion.desc || []).join('\n')}`);
        if (bebida) allDescriptions.push(`--- ${bebida.nom_bebida} ---\n${(bebida.desc || []).join('\n')}`);
        
        setRecipeDescription(allDescriptions.join('\n\n'));
        
        const ingredientIds = [...new Set(allIngredientRefs.map(ing => ing.id))];
        const ingredientDocs = await Promise.all(
          ingredientIds.map(id => getDocData('ingredientes', id) as Promise<IngredientInfo | null>)
        );
        const ingredientsMap = new Map(ingredientDocs.filter(Boolean).map(ing => [ing!.id, ing!]));
        
        const combinedIngredients = new Map<string, { id: string, name: string, quantity: number, unit: string }>();

        allIngredientRefs.forEach(ingRef => {
          const ingInfo = ingredientsMap.get(ingRef.id);
          if (ingInfo) {
            const baseQuantity = parseQuantity(ingRef.cantidad) * (data.personCount || 1);
            const key = `${ingInfo.nombre}-${ingRef.unidad}`; // Combine by name and unit
            
            if (combinedIngredients.has(key)) {
              const existing = combinedIngredients.get(key)!;
              existing.quantity += baseQuantity;
            } else {
              combinedIngredients.set(key, {
                id: ingRef.id,
                name: ingInfo.nombre,
                quantity: baseQuantity,
                unit: ingRef.unidad,
              });
            }
          }
        });
        
        setTotalIngredients(Array.from(combinedIngredients.values()));
        
      } catch (error) {
        console.error("Error calculating ingredients:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAndCalculate();

  }, [firestore, data.menuDia, data.personCount]);

  const handleNextClick = () => {
    onNext({ totalIngredients, recipeDescription });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 4: Preparación e Ingredientes</h2>
        <p className="text-muted-foreground mb-6">
          Revisa la lista de ingredientes calculados para {data.personCount} persona(s) y los pasos de la receta.
        </p>

        {loading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="ml-4 text-primary">Calculando ingredientes...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-4 border rounded-lg bg-gray-50/50">
              <h3 className="font-semibold text-lg text-primary mb-2">Ingredientes Calculados</h3>
              <ul className="list-disc list-inside text-muted-foreground columns-1 sm:columns-2 md:columns-3">
                {totalIngredients.map(ing => (
                  <li key={`${ing.id}-${ing.unit}`}>{ing.name}: {Number(ing.quantity.toFixed(2))} {ing.unit}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 border rounded-lg bg-gray-50/50">
              <h3 className="font-semibold text-lg text-primary mb-2">Pasos de Preparación</h3>
              <p className="text-muted-foreground whitespace-pre-line">
                {recipeDescription}
              </p>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline" size="lg">
            &larr; Atrás
          </Button>
           <Button onClick={handleNextClick} size="lg" disabled={loading}>
            Siguiente &rarr;
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
