'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { User } from 'lucide-react';
import { MenuData } from "@/app/create-menu/page";

type AgeGroup = {
  range: string;
  level: string;
  energy: number;
};

const ageGroups: AgeGroup[] = [
  { range: '3-5 años', level: 'Preescolar', energy: 1200 },
  { range: '6-9 años', level: 'Primaria Baja', energy: 1600 },
  { range: '10-12 años', level: 'Primaria Alta', energy: 2000 },
  { range: '13-15 años', level: 'Adolescentes', energy: 2400 },
];

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  data: Partial<MenuData>;
};

export default function Step1AgeGroup({ onNext, data }: Props) {
  const [selected, setSelected] = useState<AgeGroup | null>(
     ageGroups.find(ag => ag.range === data.ageGroup) || null
  );

  const handleSelect = (group: AgeGroup) => {
    setSelected(group);
  };
  
  const handleNextClick = () => {
    if (selected) {
      onNext({ ageGroup: selected.range, energyRequirement: selected.energy });
    }
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 1: Grupo de Edad</h2>
        <p className="text-muted-foreground mb-6">
          Selecciona el grupo de edad para determinar los requerimientos energéticos base.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {ageGroups.map((group) => (
            <div
              key={group.range}
              onClick={() => handleSelect(group)}
              className={cn(
                "p-6 rounded-lg border-2 cursor-pointer transition-all duration-200 text-center",
                selected?.range === group.range
                  ? "border-viridian bg-viridian/10"
                  : "border-gray-200 hover:border-viridian/50 hover:bg-gray-50/50"
              )}
            >
              <User className="w-8 h-8 mx-auto text-viridian mb-3" />
              <p className="font-bold text-primary text-lg">{group.range}</p>
              <p className="text-sm text-muted-foreground">{group.level}</p>
              <p className="text-sm font-semibold text-mint mt-1">{group.energy} kcal</p>
            </div>
          ))}
        </div>
        
        <div className="flex justify-end">
            <Button onClick={handleNextClick} disabled={!selected} size="lg">
                Siguiente &rarr;
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
