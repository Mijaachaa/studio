'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MenuData } from '@/app/dashboard/create-menu/page';
import { useEffect, useState } from "react";
import { useFirestore } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { menusDiaData } from "@/lib/seed-data/menus_dia";

/**
 * Tipos locales
 */
type IngredientRef = {
  id: string;
  cantidad: number | string;
  unidad?: string;   // puede venir en el menú (p. ej. "taza", "pza", "g")
  nota?: string;
};

type MenuComidaDoc = {
  nom_com?: string;
  desc?: string[];
  // algunos documentos usan 'ingredientes', otros 'ingr_com'
  ingredientes?: IngredientRef[];
  ingr_com?: IngredientRef[];
};

type MenuColacionDoc = {
  nom_col?: string;
  desc?: string[];
  ingredientes?: IngredientRef[];
  ingr_col?: IngredientRef[];
};

type MenuBebidaDoc = {
  nom_beb?: string;
  desc?: string[];
  ingredientes?: IngredientRef[];
  ingr_beb?: IngredientRef[];
};

type IngredientInfoDoc = {
  id: string;
  nombre: string;
  unidad?: string; // unidad base registrada en colección ingredientes
  activo?: boolean;
};

type CalculatedIngredient = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
};

/**
 * Props del componente
 */
type Props = {
  onNext: (data: Partial<MenuData>) => void;
  onBack: () => void;
  data: Partial<MenuData>; // espera data.menuDia (id del menú del día) y data.personCount
};

/**
 * Helper: parseQuantity
 * Convierte "1/2" -> 0.5 , "1 1/2" -> 1.5 (soporta fracciones simples y números)
 */
const parseQuantity = (qty: number | string): number => {
  if (typeof qty === "number") return qty;
  if (!qty || typeof qty !== "string") return 0;

  // manejar "1 1/2" o "1/2" o "1.5"
  const trimmed = qty.trim();
  // "1 1/2" -> ["1", "1/2"]
  if (trimmed.includes(" ")) {
    const [whole, frac] = trimmed.split(" ");
    const wholeNum = parseFloat(whole) || 0;
    if (frac && frac.includes("/")) {
      const [n, d] = frac.split("/");
      const fracNum = (parseFloat(n) || 0) / (parseFloat(d) || 1);
      return wholeNum + fracNum;
    }
    return wholeNum;
  }

  if (trimmed.includes("/")) {
    const [n, d] = trimmed.split("/");
    const num = parseFloat(n);
    const den = parseFloat(d);
    if (!isNaN(num) && !isNaN(den) && den !== 0) return num / den;
    return 0;
  }

  const f = parseFloat(trimmed);
  return isNaN(f) ? 0 : f;
};

/**
 * Componente principal
 */
export default function Step4Ingredients({ onNext, onBack, data }: Props) {
  const firestore = useFirestore();

  // estados
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [recipeDescription, setRecipeDescription] = useState<string>("");
  const [totalIngredients, setTotalIngredients] = useState<CalculatedIngredient[]>([]);

  useEffect(() => {
    // función principal que trae datos y calcula ingredientes
    const fetchAndCalculate = async () => {
      setError(null);
      setLoading(true);
      setTotalIngredients([]);
      setRecipeDescription("");

      try {
        // validar prerequisitos
        if (!firestore) {
          setError("Firestore no está inicializado.");
          return;
        }
        if (!data?.menuDia) {
          setError("No se recibió el menú del día (data.menuDia).");
          return;
        }

              // data.menuDia puede ser string o un objeto
        let menuDiaId = "";

        if (typeof data.menuDia === "string") {
          menuDiaId = data.menuDia;
        } else if (typeof data.menuDia === "object" && data.menuDia.id) {
          menuDiaId = data.menuDia.id;
        }

        const menuDiaDoc = menusDiaData.find(m => m.id === menuDiaId);

        if (!menuDiaDoc) {
          setError(`El menú del día "${menuDiaId}" no existe en menusDiaData.`);
          return;
        }

        // cantidad de personas (por defecto 1)
        const personCount = Number(data.personCount || 1);

        // helper local para leer un documento de Firestore
        const getDocSafe = async (collection: string, id?: string | null) => {
          if (!id) return null;
          const dref = doc(firestore, collection, id);
          const snap = await getDoc(dref);
          return snap.exists() ? { id: snap.id, ...snap.data() } : null;
        };

        // traer los tres documentos: comida, colación, bebida (si existen)
        const [comidaRaw, colacionRaw, bebidaRaw] = await Promise.all([
          menuDiaDoc.men_com ? getDocSafe("menus_comida", menuDiaDoc.men_com) : null,
          menuDiaDoc.men_col ? getDocSafe("menus_colacion", menuDiaDoc.men_col) : null,
          menuDiaDoc.men_beb ? getDocSafe("menus_bebida", menuDiaDoc.men_beb) : null,
        ]);

        // Normalizar tipos (Type assertions) para TS y para poder leer campos alternativos
        const comida = comidaRaw as MenuComidaDoc | null;
        const colacion = colacionRaw as MenuColacionDoc | null;
        const bebida = bebidaRaw as MenuBebidaDoc | null;

        // Construir la descripción final (secciones por cada item presente)
        const descriptions: string[] = [];
        if (comida && (comida.nom_com || comida.desc)) {
          const title = comida.nom_com ? `--- ${comida.nom_com} ---` : "";
          const body = Array.isArray(comida.desc) ? comida.desc.join("\n") : "";
          descriptions.push([title, body].filter(Boolean).join("\n"));
        }
        if (colacion && (colacion.nom_col || colacion.desc)) {
          const title = colacion.nom_col ? `--- ${colacion.nom_col} ---` : "";
          const body = Array.isArray(colacion.desc) ? colacion.desc.join("\n") : "";
          descriptions.push([title, body].filter(Boolean).join("\n"));
        }
        if (bebida && (bebida.nom_beb || bebida.desc)) {
          const title = bebida.nom_beb ? `--- ${bebida.nom_beb} ---` : "";
          const body = Array.isArray(bebida.desc) ? bebida.desc.join("\n") : "";
          descriptions.push([title, body].filter(Boolean).join("\n"));
        }
        setRecipeDescription(descriptions.join("\n\n"));

        /**
         * Recolectar todas las referencias a ingredientes.
         * Soportamos distintas propiedades que ya viste en tu Firestore:
         * - comidas: puede tener `ingredientes` o `ingr_com`
         * - colaciones: `ingredientes` o `ingr_col`
         * - bebidas: `ingredientes` o `ingr_beb`
         */
        const refs: IngredientRef[] = [
          ...(Array.isArray(comida?.ingredientes) ? comida!.ingredientes! : (Array.isArray(comida?.ingr_com) ? comida!.ingr_com! : [])),
          ...(Array.isArray(colacion?.ingredientes) ? colacion!.ingredientes! : (Array.isArray(colacion?.ingr_col) ? colacion!.ingr_col! : [])),
          ...(Array.isArray(bebida?.ingredientes) ? bebida!.ingredientes! : (Array.isArray(bebida?.ingr_beb) ? bebida!.ingr_beb! : [])),
        ];

        // Si no hay referencias, salir temprano
        if (refs.length === 0) {
          setTotalIngredients([]);
          return;
        }

        // Obtener lista única de IDs de ingredientes para buscar en la colección 'ingredientes'
        const ingredientIds = Array.from(new Set(refs.map(r => r.id).filter(Boolean)));

        // Traer documentos de ingredientes desde Firestore
        const ingredientDocs = await Promise.all(
          ingredientIds.map(id => getDocSafe("ingredientes", id))
        );

        // Mapear por id para accesos rápidos
        const ingredientsInfo = new Map<string, IngredientInfoDoc>();
        ingredientDocs.forEach(d => {
          if (!d) return;
          // al leer desde Firestore, el documento puede contener los campos 'nombre' y 'unidad'
          const id = (d as any).id || (d as any).docId || "";
          const docId = (d as any).id || id;
          // usare el id real del documento (snap.id) si existe
          if ((d as any).id) {
            ingredientsInfo.set((d as any).id, d as IngredientInfoDoc);
          } else {
            // fallback: intentar leer la propiedad id dentro del doc
            if ((d as any).id) ingredientsInfo.set((d as any).id, d as IngredientInfoDoc);
          }
        });

        // Nota: la forma arriba es defensiva; generalmente tus docs en "ingredientes" tienen la propiedad `id` dentro
        // Sin embargo, si el snapshot devuelve { nombre: 'X', unidad: 'g' } sin 'id', usemos la lista ingredientIds para mapear:
        if (ingredientsInfo.size === 0) {
          // reconstruir map desde ingredientDocs y ingredientIds en paralelo
          ingredientDocs.forEach((d, index) => {
            const id = ingredientIds[index];
            if (!d) return;
            // set con la forma esperada conservando id
            ingredientsInfo.set(id, { id, nombre: (d as any).nombre || id, unidad: (d as any).unidad || "" });
          });
        }

        // Ahora calcular cantidades totales agrupando por nombre + unidad final
        const combined = new Map<string, CalculatedIngredient>();
        refs.forEach(ref => {
          if (!ref || !ref.id) return;
          const info = ingredientsInfo.get(ref.id);
          if (!info) {
            // si no encontramos info, saltar y continuar; opcionalmente podríamos agregar un log
            console.warn(`Ingrediente no encontrado en colección 'ingredientes': ${ref.id}`);
            return;
          }

          // Unidad preferida: la que viene en el menú (ref.unidad). Si no existe, fallback a info.unidad
          const finalUnit = (ref.unidad && String(ref.unidad).trim()) ? String(ref.unidad).trim() : (info.unidad || "").trim() || "";

          // parsear cantidad (soporta fracciones y strings)
          const baseQty = parseQuantity(ref.cantidad);

          // multiplicar por número de personas
          const totalQty = baseQty * personCount;

          // clave para agrupar: nombre + unidad (asume que nombre existe)
          const name = info.nombre || ref.id;
          const key = `${name}::${finalUnit || "sin_unidad"}`;

          if (combined.has(key)) {
            const existing = combined.get(key)!;
            existing.quantity += totalQty;
          } else {
            combined.set(key, {
              id: ref.id,
              name,
              quantity: totalQty,
              unit: finalUnit || "", // puede quedar vacío si ninguna unidad está disponible
            });
          }
        });

        // Convertir Map a array y ordenar por nombre (opcional)
        const finalIngredients = Array.from(combined.values()).sort((a, b) => a.name.localeCompare(b.name));

        setTotalIngredients(finalIngredients);
      } catch (err: any) {
        console.error("Error en Step4Ingredients:", err);
        setError(err?.message || "Error desconocido al calcular ingredientes.");
      } finally {
        setLoading(false);
      }
    };

    // ejecutar
    fetchAndCalculate();

    // dependencias: recalcular si cambia firestore, menu elegido o número de personas
  }, [firestore, data?.menuDia, data?.personCount]);

  // manejar click Siguiente -> enviar ingredientes calculados y descripción
  const handleNext = () => {
    onNext({ totalIngredients, recipeDescription } as Partial<MenuData>);
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-primary mb-2">Paso 4: Preparación e Ingredientes</h2>

        {/* Mensaje de error (si existe) */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Loader mientras carga */}
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <span className="ml-3 text-primary">Calculando ingredientes...</span>
          </div>
        ) : (
          <>
            {/* Ingredientes calculados */}
            <div className="p-4 border rounded-lg bg-gray-50/50 mb-4">
              <h3 className="font-semibold text-lg text-primary mb-2">Ingredientes calculados</h3>
              {totalIngredients.length > 0 ? (
                <ul className="list-disc list-inside columns-1 sm:columns-2 md:columns-3 text-muted-foreground">
                  {totalIngredients.map(ing => (
                    <li key={`${ing.id}-${ing.unit || "u"}`}>
                      {ing.name}: {Number(ing.quantity.toFixed(2))} {ing.unit}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">No hay ingredientes para este menú.</p>
              )}
            </div>

            {/* Pasos / Descripción */}
            <div className="p-4 border rounded-lg bg-gray-50/50">
              <h3 className="font-semibold text-lg text-primary mb-2">Pasos de preparación</h3>
              <p className="text-muted-foreground whitespace-pre-line">{recipeDescription || "No hay pasos disponibles."}</p>
            </div>
          </>
        )}

        {/* Botones de navegación */}
        <div className="flex justify-between mt-6">
          <Button onClick={onBack} variant="outline">← Atrás</Button>
          <div className="flex gap-3">
            <Button onClick={handleNext} disabled={loading}>Siguiente →</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
