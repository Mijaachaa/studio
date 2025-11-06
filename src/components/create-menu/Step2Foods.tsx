'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
};

// This is a placeholder component.
// In a real app, this would involve modals, search, and data from Firestore.
export default function Step2Foods({ onNext, onBack, data }: Props) {

  const handleNextClick = () => {
    // Placeholder data for foods
    const foods = [
        { name: 'Avena con Frutas', category: 'Desayuno' },
        { name: 'Pollo a la plancha', category: 'Comida' }
    ];
    onNext({ foods });
  };
  
  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 3: Alimentos</h2>
        <p className="text-muted-foreground mb-6">
          Elige los alimentos que formarán parte del menú.
        </p>

        <div className="text-center p-8 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground">
            Funcionalidad de selección de alimentos en construcción.
          </p>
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
