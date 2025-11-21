'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { useState, useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/* ----------------------------- TIPOS ----------------------------- */

type MenuDia = {
  id: string;
  nom_men: string;
  kcal: number;
  men_com: string;      // ID del menú de comida
  imagen?: string | null; // 🔥 Campo opcional de la base de datos
};

type MenuComida = {
  id: string;
  nom_com: string;
  imagen: string | null;
};

type CombinedMenu = MenuDia & {
  comidaInfo?: MenuComida;
};

type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>;
};

/* ---------------------------- COMPONENTE ---------------------------- */

export default function Step3Foods({ onNext, onBack, data }: Props) {
  const firestore = useFirestore();

  /* --- Obtener colecciones de Firestore --- */
  const menusDiaQuery = useMemoFirebase(() => firestore && collection(firestore, 'menus_dia'), [firestore]);
  const menusComidaQuery = useMemoFirebase(() => firestore && collection(firestore, 'menus_comida'), [firestore]);

  const { data: menusDia, isLoading: loadingDia } = useCollection<MenuDia>(menusDiaQuery);
  const { data: menusComida, isLoading: loadingComida } = useCollection<MenuComida>(menusComidaQuery);

  /* --- Estado del menú seleccionado --- */
  const [selected, setSelected] = useState<CombinedMenu | null>(data.menuDia || null);

  /* --- Combinar menús del día + información de comida --- */
  const combinedMenus = useMemo((): CombinedMenu[] => {
    if (!menusDia || !menusComida) return [];

    const mapComida = new Map(menusComida.map(c => [c.id, c]));

    return menusDia.map(md => ({
      ...md,
      comidaInfo: mapComida.get(md.men_com),
    }));
  }, [menusDia, menusComida]);

  /* --- Re-seleccionar si venimos de Step4 --- */
  useEffect(() => {
    if (data.menuDia && combinedMenus.length > 0) {
      const found = combinedMenus.find(m => m.id === data.menuDia.id);
      if (found) setSelected(found);
    }
  }, [data.menuDia, combinedMenus]);

  /* --- Seleccionar menú --- */
  const handleSelect = (menu: CombinedMenu) => setSelected(menu);

  /* --- Pasar datos al siguiente paso --- */
  const handleNextClick = () => {
    if (selected) onNext({ menuDia: selected });
  };

  const isLoading = loadingDia || loadingComida;

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">

        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 3: Alimentos</h2>
        <p className="text-muted-foreground mb-6">Elige uno de los menús del día para empezar.</p>

        {isLoading && (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* ------------------ LISTA DE MENÚS ------------------ */}
        {!isLoading && combinedMenus.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">

            {combinedMenus.map((menu) => (
              <div
                key={menu.id}
                onClick={() => handleSelect(menu)}
                className={cn(
                  "rounded-lg border-2 cursor-pointer transition-all duration-200 text-center overflow-hidden bg-white",
                  selected?.id === menu.id
                    ? "border-viridian bg-viridian/10"
                    : "border-gray-200 hover:border-viridian/50 hover:bg-gray-50"
                )}
              >
                {/* ----------- IMAGEN DEL MENÚ ----------- */}
                <div className="w-full aspect-square overflow-hidden rounded-md bg-gray-100">
                  <img
                    src={menu.imagen ?? "/images/default.jpg"}   // ← Fallback si falta imagen
                    alt={menu.nom_men}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>

                {/* ----------- INFORMACIÓN ----------- */}
                <div className="p-3">
                  <p className="font-semibold text-xs text-muted-foreground">
                    {menu.nom_men}
                  </p>
                  <p className="font-bold text-primary text-sm leading-tight">
                    {menu.comidaInfo?.nom_com ?? "Sin nombre"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ------------------ BOTONES ------------------ */}
        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline" size="lg">
            ← Atrás
          </Button>

          <Button onClick={handleNextClick} size="lg" disabled={!selected}>
            Siguiente →
          </Button>
        </div>

      </CardContent>
    </Card>
  );
}
