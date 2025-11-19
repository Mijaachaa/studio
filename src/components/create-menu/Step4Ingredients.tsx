'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useEffect, useState } from "react";
import { useFirestore } from "@/firebase";
import { doc, getDoc } from 'firebase/firestore';
import { Loader2 } from "lucide-react";

type IngredientRef = { id: string; cantidad: number | string; unidad: string; nota?: string; };

type MenuComidaDoc = { desc: string[]; ingredientes?: IngredientRef[]; nom_com: string; };
type MenuColacionDoc = { desc: string[]; ingredientes?: IngredientRef[]; nom_col: string; };
type MenuBebidaDoc = { desc: string[]; ingredientes?: IngredientRef[]; nom_beb: string; };

type MenuDiaDoc = { men_com?: string; men_beb?: string; men_col?: string; }

type CalculatedIngredient = { id: string; name: string; quantity: number; unit: string; }

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
  selectedDayId: string; // ID del documento de menus_dia que corresponde al día seleccionado
};

// Convierte números y fracciones tipo "1/2" a número decimal de forma segura
const parseQuantity = (qty: number | string): number => {
  if (typeof qty === 'number') return qty;
  if (typeof qty === 'string') {
    if (qty.includes('/')) {
      const parts = qty.split('/');
      const num = parseInt(parts[0], 10);
      const den = parseInt(parts[1], 10);
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        return num / den;
      }
    } else {
      const parsed = parseFloat(qty);
      if (!isNaN(parsed)) {
        return parsed;
      }
    }
  }
  return 0; // Devuelve 0 si la cantidad no es un número o fracción válida
};

export default function Step4Ingredients({ onNext, onBack, data, selectedDayId }: Props) {
  const firestore = useFirestore();
  const [loading, setLoading] = useState(true);
  const [recipeDescription, setRecipeDescription] = useState("");
  const [totalIngredients, setTotalIngredients] = useState<CalculatedIngredient[]>([]);

  useEffect(() => {
    const fetchAndCalculate = async () => {
      if (!firestore || !selectedDayId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const personCount = data.personCount || 1;

      const getDocData = async (collection: string, id?: string | null) => {
        if (!id) return null;
        const docRef = doc(firestore, collection, id);
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
      };

      try {
        // 1. Traer documento menus_dia
        const menuDiaDoc = await getDocData('menus_dia', selectedDayId) as MenuDiaDoc | null;
        if (!menuDiaDoc) {
          console.error("Menu del día no encontrado con el id:", selectedDayId);
          setLoading(false);
          return;
        }

        // 2. Traer documentos de comida, colación y bebida en paralelo
        const [comida, colacion, bebida] = await Promise.all([
          getDocData('menus_comida', menuDiaDoc.men_com) as Promise<MenuComidaDoc | null>,
          getDocData('menus_colacion', menuDiaDoc.men_col) as Promise<MenuColacionDoc | null>,
          getDocData('menus_bebida', menuDiaDoc.men_beb) as Promise<MenuBebidaDoc | null>,
        ]);
        
        // 3. Juntar todas las referencias a ingredientes
        const allIngredientRefs: IngredientRef[] = [
          ...(comida?.ingredientes || []),
          ...(colacion?.ingredientes || []),
          ...(bebida?.ingredientes || []),
        ];
        
        // 4. Construir la descripción completa
        const descriptions: string[] = [];
        if (comida?.nom_com && comida?.desc) descriptions.push(`--- ${comida.nom_com} ---\n${comida.desc.join('\n')}`);
        if (colacion?.nom_col && colacion?.desc) descriptions.push(`--- ${colacion.nom_col} ---\n${colacion.desc.join('\n')}`);
        if (bebida?.nom_beb && bebida?.desc) descriptions.push(`--- ${bebida.nom_beb} ---\n${bebida.desc.join('\n')}`);
        setRecipeDescription(descriptions.join('\n\n'));

        // 5. Traer la información de cada ingrediente
        const ingredientIds = [...new Set(allIngredientRefs.map(i => i.id))];
        const ingredientDocs = await Promise.all(
          ingredientIds.map(id => getDocData('ingredientes', id))
        );
        const ingredientsInfoMap = new Map(
          ingredientDocs.filter(Boolean).map(ing => [ing!.id, ing! as { nombre: string, unidad: string }])
        );

        // 6. Calcular cantidades finales y agrupar
        const calculatedIngredientsMap = new Map<string, CalculatedIngredient>();

        allIngredientRefs.forEach(ref => {
          const info = ingredientsInfoMap.get(ref.id);
          if (info) {
            const quantity = parseQuantity(ref.cantidad) * personCount;
            const existing = calculatedIngredientsMap.get(ref.id);

            if (existing) {
              existing.quantity += quantity;
            } else {
              calculatedIngredientsMap.set(ref.id, {
                id: ref.id,
                name: info.nombre,
                quantity: quantity,
                unit: info.unidad,
              });
            }
          }
        });
        
        setTotalIngredients(Array.from(calculatedIngredientsMap.values()));

      } catch (error) {
        console.error("Error calculating ingredients:", error);
        setTotalIngredients([]);
        setRecipeDescription("");
      } finally {
        setLoading(false);
      }
    };

    fetchAndCalculate();
  }, [firestore, selectedDayId, data.personCount]);

  const handleNextClick = () => {
    onNext({ totalIngredients, recipeDescription });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">
          Paso 4: Preparación e Ingredientes
        </h2>
        <p className="text-muted-foreground mb-6">
          Revisa la lista de ingredientes calculados para {data.personCount || 1} persona(s) y los pasos de la receta.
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
              {totalIngredients.length > 0 ? (
                <ul className="list-disc list-inside text-muted-foreground columns-1 sm:columns-2 md:columns-3">
                  {totalIngredients.map(ing => (
                    <li key={`${ing.id}-${ing.unit}`}>
                      {ing.name}: {Number(ing.quantity.toFixed(2))} {ing.unit}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">No hay ingredientes calculados.</p>
              )}
            </div>

            <div className="p-4 border rounded-lg bg-gray-50/50">
              <h3 className="font-semibold text-lg text-primary mb-2">Pasos de Preparación</h3>
              <p className="text-muted-foreground whitespace-pre-line">
                {recipeDescription || "No hay pasos disponibles."}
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
