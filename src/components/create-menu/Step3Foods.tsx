'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { useState, useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

type MenuDia = {
  id: string;
  nom_men: string;
  kcal: number;
  men_com: string; // ID for menus_comida
}

type MenuComida = {
  id: string;
  nom_com: string;
  imagen: string | null;
}

type CombinedMenu = MenuDia & {
  comidaInfo?: MenuComida;
}

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
};

const fixImagePath = (path?: string | null) => {
  if (!path) {
    return "https://placehold.co/400x300/a7d7c5/17503d?text=Sin+Imagen";
  }

  // si ya empieza con /, la ruta es correcta
  if (path.startsWith("/")) {
    return path;
  }
  
  // si empieza con public/, lo removemos y agregamos /
  if (path.startsWith("public/")) {
    return "/" + path.replace("public/", "");
  }

  // si es URL absoluta
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // cualquier otra cosa: asumir que es relativa y agregar /
  return "/" + path;
};

export default function Step3Foods({ onNext, onBack, data }: Props) {
  const firestore = useFirestore();

  const menusDiaQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'menus_dia');
  }, [firestore]);

  const menusComidaQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'menus_comida');
  }, [firestore]);
  
  const { data: menusDia, isLoading: isLoadingMenusDia } = useCollection<MenuDia>(menusDiaQuery);
  const { data: menusComida, isLoading: isLoadingMenusComida } = useCollection<MenuComida>(menusComidaQuery);
  
  const [selected, setSelected] = useState<CombinedMenu | null>(data.menuDia || null);

  const combinedMenus = useMemo((): CombinedMenu[] => {
    if (!menusDia || !menusComida || menusComida.length === 0) {
      return [];
    }
    
    const menusComidaMap = new Map(menusComida.map(mc => [mc.id, mc]));
    
    return menusDia.map(md => ({
      ...md,
      comidaInfo: menusComidaMap.get(md.men_com),
    }));
  }, [menusDia, menusComida]);
  
  // Reselect if data is passed from parent or when combinedMenus are recalculated
  useEffect(() => {
    if (data.menuDia && combinedMenus.length > 0) {
      const found = combinedMenus.find(m => m.id === data.menuDia.id);
      if(found) setSelected(found);
    }
  }, [data.menuDia, combinedMenus]);


  const handleSelect = (menu: CombinedMenu) => {
    setSelected(menu);
  }

  const handleNextClick = () => {
    if (selected) {
      onNext({ menuDia: selected });
    }
  };

  const isLoading = isLoadingMenusDia || isLoadingMenusComida;
  
  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 3: Alimentos</h2>
        <p className="text-muted-foreground mb-6">
          Elige uno de los menús del día para empezar.
        </p>

        {isLoading && (
          <div className="flex justify-center items-center h-40">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {!isLoading && combinedMenus.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {combinedMenus.map((menu) => (
              <div
                key={menu.id}
                onClick={() => handleSelect(menu)}
                className={cn(
                  "rounded-lg border-2 cursor-pointer transition-all duration-200 text-center flex flex-col overflow-hidden",
                  selected?.id === menu.id
                    ? "border-viridian bg-viridian/10"
                    : "border-gray-200 hover:border-viridian/50 hover:bg-gray-50/50"
                )}
              >
                <div className="relative w-full h-24">
                  <Image
                    src={fixImagePath(menu.comidaInfo?.imagen)}
                    alt={menu.comidaInfo?.nom_com || menu.nom_men}
                    fill={true}
                    style={{objectFit: 'cover'}}
                  />
                </div>
                <div className="p-2 flex-grow flex flex-col justify-center">
                  <p className="font-semibold text-xs text-muted-foreground">{menu.nom_men}</p>
                  <p className="font-bold text-primary text-sm leading-tight">{menu.comidaInfo?.nom_com}</p>
                </div>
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
