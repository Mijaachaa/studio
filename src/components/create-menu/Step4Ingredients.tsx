'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { ingredientesData } from '@/lib/seed-data/ingredientes';

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
};

export default function Step4Ingredients({ onNext, onBack, data }: Props) {
  
  const handleNextClick = () => {
    // Placeholder data
    const ingredients = [
        { name: 'Avena', quantity: 50 * (data.personCount || 1), unit: 'g' },
        { name: 'Manzana', quantity: 1 * (data.personCount || 1), unit: 'unidad' },
        { name: 'Pechuga de pollo', quantity: 150 * (data.personCount || 1), unit: 'g' },
    ];
    const recipeDescription = "1. Cocina la avena con agua o leche. 2. Sirve el pollo a la plancha con verduras al vapor. 3. Pica la manzana para el postre.";

    onNext({ totalIngredients: ingredients, recipeDescription });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 4: Preparación e Ingredientes</h2>
        <p className="text-muted-foreground mb-6">
          Aquí tienes un resumen de todos los ingredientes que necesitarás y los pasos para preparar la receta.
        </p>

         <div className="text-center p-8 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground">
            Cálculo de ingredientes totales y descripción de la receta en construcción.
          </p>
          <div className="mt-4 space-y-2 text-left max-w-sm mx-auto">
             <p>Avena: {50 * (data.personCount || 1)}g</p>
             <p>Manzana: {1 * (data.personCount || 1)} unidad(es)</p>
             <p>Pechuga de pollo: {150 * (data.personCount || 1)}g</p>
             <p className="mt-4 pt-4 border-t">Receta: Cocina la avena, luego el pollo...</p>
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline" size="lg">
            &larr; Atrás
          </Button>
           <Button onClick={handleNextClick} size="lg">
            Siguiente &rarr;
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
