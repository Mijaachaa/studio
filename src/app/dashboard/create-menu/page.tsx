'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Utensils, Scale, ClipboardCheck, ChefHat } from 'lucide-react';
import Step1AgeGroup from '@/components/create-menu/Step1AgeGroup';
import Step2Portions from '@/components/create-menu/Step2Portions';
import Step3Foods from '@/components/create-menu/Step3Foods';
import Step4Ingredients from '@/components/create-menu/Step4Ingredients';
import Step5Summary from '@/components/create-menu/Step5Summary';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const steps = [
  { id: 1, name: 'Edad / Nivel', icon: CheckCircle },
  { id: 2, name: 'Porciones', icon: Scale },
  { id: 3, name: 'Alimentos', icon: Utensils },
  { id: 4, name: 'Preparación', icon: ChefHat },
  { id: 5, name: 'Resumen', icon: ClipboardCheck },
];

export type MenuData = {
  ageGroup: string;
  ageGroupId: string;
  energyRequirement: number;
  personCount: number;
  menuDia: any; // Full menu_dia object
  totalIngredients: any[];
  totalCalories: number;
  recipeDescription: string;
};

export default function CreateMenuPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [menuData, setMenuData] = useState<Partial<MenuData>>({});

  const handleNext = (data: Partial<MenuData>) => {
    setMenuData((prev) => ({ ...prev, ...data }));
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };
  
  const goToStep = (step: number) => {
    if (step < currentStep) {
        setCurrentStep(step);
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1AgeGroup onNext={handleNext} data={menuData} />;
      case 2:
        return <Step2Portions onNext={handleNext} onBack={handleBack} data={menuData} />;
      case 3:
        return <Step3Foods onNext={handleNext} onBack={handleBack} data={menuData} />;
      case 4:
        // Pasamos el ID del menú del día seleccionado al Step4
        return <Step4Ingredients onNext={handleNext} onBack={handleBack} data={menuData} selectedDayId={menuData.menuDia?.id} />;
      case 5:
        return <Step5Summary onBack={handleBack} data={menuData} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <Link href="/dashboard">
              <Button variant="outline" className="mb-4 bg-white/80">
                  &larr; Volver al Dashboard
              </Button>
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-primary">Crea tu Menú del Día</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            Sigue los pasos para obtener nuevos menús alimenticios adaptados a tus requerimientos.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-12">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div 
                className={cn(
                    "flex flex-col items-center cursor-pointer",
                    step.id > currentStep && "opacity-50 cursor-not-allowed"
                )}
                onClick={() => goToStep(step.id)}
              >
                <div
                  className={cn(
                    'flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300',
                    currentStep === step.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : currentStep > step.id
                      ? 'bg-viridian text-white border-viridian'
                      : 'bg-white/70 border-gray-300 text-gray-500'
                  )}
                >
                  <step.icon className="w-5 h-5" />
                </div>
                <p className="text-xs mt-2 font-medium text-primary">{step.name}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-2 bg-gray-300" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
