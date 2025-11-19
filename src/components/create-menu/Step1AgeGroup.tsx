'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { User, Loader2 } from 'lucide-react';
import { MenuData } from "@/app/dashboard/create-menu/page";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";

type AgeGroup = {
  id: string;
  rango: string;
  grado: string;
  hc: number; // Assuming energy comes from here, might need adjustment
};

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  data: Partial<MenuData>;
};

export default function Step1AgeGroup({ onNext, data }: Props) {
  const [selected, setSelected] = useState<AgeGroup | null>(
     data.ageGroupId ? { id: data.ageGroupId, rango: data.ageGroup, grado: '', hc: 0 } as AgeGroup : null
  );

  const firestore = useFirestore();
  const ageGroupsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'gruposEdad');
  }, [firestore]);
  
  const { data: ageGroups, isLoading } = useCollection<AgeGroup>(ageGroupsQuery);


  const handleSelect = (group: AgeGroup) => {
    setSelected(group);
  };
  
  // Effect to re-select if data is passed from parent
  useEffect(() => {
    if (data.ageGroupId && ageGroups) {
      const found = ageGroups.find(ag => ag.id === data.ageGroupId);
      if (found) setSelected(found);
    }
  }, [data.ageGroupId, ageGroups]);


  const handleNextClick = () => {
    if (selected) {
      // We need to define where energyRequirement comes from. Let's use 'hc' for now.
      onNext({ ageGroupId: selected.id, ageGroup: selected.rango, energyRequirement: selected.hc });
    }
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 1: Grupo de Edad</h2>
        <p className="text-muted-foreground mb-6">
          Selecciona el grupo de edad para determinar los requerimientos energéticos base.
        </p>

        {isLoading && (
            <div className="flex justify-center items-center h-40">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        )}

        {!isLoading && ageGroups && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {ageGroups.map((group) => (
                <div
                key={group.id}
                onClick={() => handleSelect(group)}
                className={cn(
                    "p-6 rounded-lg border-2 cursor-pointer transition-all duration-200 text-center",
                    selected?.id === group.id
                    ? "border-viridian bg-viridian/10"
                    : "border-gray-200 hover:border-viridian/50 hover:bg-gray-50/50"
                )}
                >
                <User className="w-8 h-8 mx-auto text-viridian mb-3" />
                <p className="font-bold text-primary text-lg">{group.rango}</p>
                <p className="text-sm text-muted-foreground">{group.grado}</p>
                </div>
            ))}
            </div>
        )}
        
        <div className="flex justify-end">
            <Button onClick={handleNextClick} disabled={!selected} size="lg">
                Siguiente &rarr;
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
