'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type MenuDia = {
  id: string;
  nom_men: string;
  kcal: number;
}

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
};

export default function Step2Foods({ onNext, onBack, data }: Props) {
  const firestore = useFirestore();
  const menusDiaQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'menus_dia');
  }, [firestore]);
  
  const { data: menusDia, isLoading } = useCollection<MenuDia>(menusDiaQuery);
  const [selected, setSelected] = useState<MenuDia | null>(data.menuDia || null);

  useEffect(() => {
    if (data.menuDia) {
      setSelected(data.menuDia);
    }
  }, [data.menuDia]);

  const handleSelect = (menu: MenuDia) => {
    setSelected(menu);
  }

  const handleNextClick = () => {
    if (selected) {
      onNext({ menuDia: selected });
    }
  };
  
  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 3: Alimentos</h2>
        <p className="text-muted-foreground mb-6">
          Elige una de las plantillas de menú del día para empezar.
        </p>

        {isLoading && (
          <div className="flex justify-center items-center h-40">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {!isLoading && menusDia && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {menusDia.map((menu) => (
              <div
                key={menu.id}
                onClick={() => handleSelect(menu)}
                className={cn(
                  "p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 text-center flex flex-col justify-center",
                  selected?.id === menu.id
                    ? "border-viridian bg-viridian/10"
                    : "border-gray-200 hover:border-viridian/50 hover:bg-gray-50/50"
                )}
              >
                <p className="font-bold text-primary">{menu.nom_men}</p>
                <p className="text-sm text-muted-foreground">{menu.kcal} kcal</p>
              </div>
            ))}
          </div>
        )}


        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline" size="lg">
            &larr; Atrás
          </Button>
          <Button onClick={handleNextClick} size="lg" disabled={!selected}>
            Siguiente &rarr;
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
