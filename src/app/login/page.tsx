
'use client';

import { useState } from 'react';
import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, Chrome, Facebook } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { getWelcomeData } from "@/lib/data";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-mint to-celadon-light flex items-center justify-center p-4">
      <div className="grid md:grid-cols-3 w-full max-w-6xl">
        <div className="hidden md:flex items-center justify-center p-8 md:col-span-1">
          <Image
            src="https://picsum.photos/seed/nutrition-close/600/800"
            alt="Healthy food bowl"
            width={600}
            height={800}
            className="rounded-2xl shadow-2xl object-cover w-full h-auto max-h-[80vh]"
            data-ai-hint="healthy food"
          />
        </div>

        <div className="flex flex-col items-center justify-center md:col-span-2">
          <Card className="w-full max-w-lg bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border-none">
            <CardContent className="p-8 md:p-12">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-headline font-bold text-primary tracking-tight">
                  MN Optimization
                </h1>
                <p className="text-md text-primary/80 mt-1">
                  Nutriendo al futuro
                </p>
              </div>

              <form className="space-y-6">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    type="email" 
                    placeholder="Correo electrónico" 
                    className="pl-10 h-12"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Contraseña"
                    className="pl-10 pr-10 h-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <Button
                  type="submit"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-12 text-base font-bold rounded-lg shadow-md transform transition-transform hover:scale-105"
                >
                  Iniciar sesión
                </Button>
              </form>
              
              <div className="text-center text-sm text-gray-500 mt-6">
                <p>
                  ¿No tienes cuenta?{' '}
                  <Link href="/signup" className="font-semibold text-accent hover:underline">
                    Regístrate
                  </Link>
                </p>
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border"></span>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    O inicia sesión con
                  </span>
                </div>
              </div>

              <div className="flex justify-center space-x-4">
                  <Button variant="outline" size="icon" className="rounded-full border-gray-300 text-gray-500 hover:bg-gray-100 hover:text-black">
                      <Chrome className="h-5 w-5" />
                  </Button>
                   <Button variant="outline" size="icon" className="rounded-full border-gray-300 text-gray-500 hover:bg-gray-100 hover:text-blue-600">
                      <Facebook className="h-5 w-5" />
                  </Button>
              </div>
            </CardContent>
          </Card>
          <footer className="text-center mt-8 md:hidden">
            <p className="text-sm text-primary/60">MN Optimization © 2025</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
