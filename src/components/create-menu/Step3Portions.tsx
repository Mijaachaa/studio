'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useState } from "react";

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
};

export default function Step3Portions({ onNext, onBack, data }: Props) {
    const [personCount, setPersonCount] = useState(data.personCount || 1);

    const handleNextClick = () => {
        onNext({ personCount });
    };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 2: Elige el menú que deseas preparar</h2>
        <p className="text-muted-foreground mb-6">
          Define para cuántas personas es el menú para ajustar las porciones.
        </p>

        <div className="max-w-xs mx-auto text-center space-y-4">
            <Label htmlFor="person-count" className="text-lg">¿Para cuántas personas deseas planificar?</Label>
            <Input 
                id="person-count"
                type="number"
                min="1"
                value={personCount}
                onChange={(e) => setPersonCount(Number(e.target.value))}
                className="text-center text-xl h-14"
            />
        </div>

        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline" size="lg">
            &larr; Atrás
          </Button>
          <Button onClick={handleNextClick} size="lg" disabled={personCount < 1}>
            Siguiente &rarr;
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
