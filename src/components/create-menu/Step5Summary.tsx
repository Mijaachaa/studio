'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { MenuData } from "@/app/dashboard/create-menu/page";
import { useRouter } from "next/navigation";
import { CheckCircle, Leaf } from "lucide-react";
import { useState } from "react";
import jsPDF from "jspdf";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type Props = {
  onBack: () => void;
  data: Partial<MenuData>;
};

export default function Step5Summary({ onBack, data }: Props) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const [isSaved, setIsSaved] = useState(false);
  const [menuTitle, setMenuTitle] = useState(
    `Menú para ${data.personCount} persona(s)`
  );

  // ------------------------------
  // FORMATEAR INGREDIENTE
  // ------------------------------
  const formatIngredient = (ing: {
    name: string;
    quantity: number;
    unit: string;
  }) => {
    // Redondear a 2 decimales para evitar números muy largos
    const quantity = Number(ing.quantity.toFixed(2));

    if (ing.unit === "g" && quantity >= 1000) {
      return `${ing.name}: ${(quantity / 1000).toFixed(2)} kg`;
    }
    return `${ing.name}: ${quantity} ${ing.unit}`;
  };

  // ------------------------------
  // GENERAR PDF (Sin guardar)
  // ------------------------------
  const generatePDF = () => {
    const doc = new jsPDF();

    const primaryColor = "#17503D";
    const accentColor = "#5DB790";
    const textColor = "#333333";

    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor);
    doc.setFontSize(22);
    doc.text(menuTitle, 14, 22);

    doc.setDrawColor(accentColor);
    doc.line(14, 25, 196, 25);

    let y = 40;

    const addSection = (title: string, content: string | string[]) => {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(primaryColor);
      doc.setFontSize(14);
      doc.text(title, 14, y);
      y += 8;

      doc.setFont("helvetica", "normal");
      doc.setTextColor(textColor);
      doc.setFontSize(12);

      if (Array.isArray(content)) {
        content.forEach((item) => {
          const lines = doc.splitTextToSize(`• ${item}`, 170);
          doc.text(lines, 20, y);
          y += lines.length * 6;
        });
      } else {
        const lines = doc.splitTextToSize(content, 170);
        doc.text(lines, 14, y);
        y += lines.length * 6;
      }

      y += 10;
    };

    if (data.ageGroup) addSection("Grupo de Edad:", data.ageGroup);
    if (data.personCount)
      addSection("Número de Raciones:", `${data.personCount} persona(s)`);
    if (data.menuDia?.nom_men)
      addSection("Menú Base:", data.menuDia.nom_men);
    if (data.totalIngredients?.length)
      addSection(
        "Ingredientes:",
        data.totalIngredients.map(formatIngredient)
      );

    if (data.recipeDescription)
      addSection("Preparación:", data.recipeDescription);

    doc.save(`${menuTitle.replace(/\s/g, "_")}.pdf`);
  };

  // ------------------------------
  // GUARDAR EN FIRESTORE (Sin PDF)
  // ------------------------------
  const handleSaveMenu = async () => {
    if (!user || !firestore) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Debes iniciar sesión para guardar un menú.",
      });
      return;
    }

    const menuToSave = {
      userId: user.uid,
      titulo_menu: menuTitle,
      grupo_edad_id: data.ageGroupId,
      porciones: data.personCount,
      nom_menu_id: data.menuDia?.id,
      ingredientes_calculados:
        data.totalIngredients?.map((ing) => ({
          id: ing.id,
          nombre: ing.name,
          cantidad: Number(ing.quantity.toFixed(2)),
          unidad: ing.unit,
        })) || [],
      fecha_creacion: serverTimestamp(),
    };

    const userMenusCollection = collection(
      firestore,
      "usuarios",
      user.uid,
      "menus_guardados"
    );

    await addDocumentNonBlocking(userMenusCollection, menuToSave);

    setIsSaved(true);

    toast({
      title: "¡Menú guardado!",
      description: "Tu menú fue guardado correctamente.",
    });
  };

  // ------------------------------
  // PANTALLA FINAL LUEGO DE GUARDAR
  // ------------------------------
  if (isSaved) {
    return (
      <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
        <CardContent className="p-6 md:p-8 text-center">
          <CheckCircle className="w-16 h-16 text-viridian mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-primary mb-2">
            ¡Tu menú fue guardado con éxito!
          </h2>

          <div className="flex gap-4 justify-center mt-6">
            <Button onClick={() => router.push("/dashboard")} variant="outline">
              Ir al inicio
            </Button>
            <Button onClick={() => router.push("/dashboard/my-menus")}>
              Ver mis menús
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ------------------------------
  // VISTA PRINCIPAL
  // ------------------------------
  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-sm rounded-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-semibold text-primary">
          <Leaf className="text-mint" />
          Resumen del Menú
        </CardTitle>
      </CardHeader>

      <CardContent className="p-6 md:p-8 space-y-6">

        {/* TÍTULO EDITABLE */}
        <div>
          <Label htmlFor="menu-title" className="text-primary font-semibold">
            Título del Menú
          </Label>
          <Input
            id="menu-title"
            value={menuTitle}
            onChange={(e) => setMenuTitle(e.target.value)}
            className="text-lg"
          />
        </div>

        {/* INFORMACIÓN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold text-primary">Grupo de Edad</h3>
            <p className="text-muted-foreground">{data.ageGroup}</p>
          </div>

          <div>
            <h3 className="font-semibold text-primary">Raciones</h3>
            <p className="text-muted-foreground">{data.personCount}</p>
          </div>
        </div>

        {/* INGREDIENTES */}
        <div>
          <h3 className="font-semibold text-primary">Ingredientes</h3>
          <ul className="list-disc list-inside text-muted-foreground columns-1 sm:columns-2">
            {data.totalIngredients?.map((ing, index) => (
              <li key={`${ing.name}-${index}`}>{formatIngredient(ing)}</li>
            ))}
          </ul>
        </div>

        {/* PREPARACIÓN */}
        <div>
          <h3 className="font-semibold text-primary">Preparación</h3>
          <p className="text-muted-foreground whitespace-pre-line">
            {data.recipeDescription}
          </p>
        </div>

        {/* ------------------------ BOTONES ------------------------ */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-4 pt-6">

          <Button onClick={onBack} variant="outline" size="lg" className="w-full sm:w-auto">
            ← Atrás
          </Button>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={generatePDF} variant="secondary" size="lg" className="w-full sm:w-auto">
              Descargar PDF
            </Button>
            <Button onClick={handleSaveMenu} size="lg" className="w-full sm:w-auto">
              Guardar Menú
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
