
'use client';

import { useState } from 'react';
import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, Chrome, Facebook, User, KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-mint to-celadon-light flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border-none overflow-hidden md:grid md:grid-cols-5">
        <div className="hidden md:block md:col-span-2 relative">
          <Image
            src="https://picsum.photos/seed/science/600/800"
            alt="Nutrition and science"
            width={600}
            height={800}
            className="object-cover w-full h-full"
            data-ai-hint="nutrition science"
          />
          <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center p-8 text-center">
             <h2 className="text-3xl font-headline font-bold text-white tracking-tight">MN Optimization</h2>
            <p className="text-white/90 mt-4 text-lg">
              Crece, aprende y optimiza tu bienestar con nosotros.
            </p>
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col justify-center p-8 md:p-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary tracking-tight">
              Crea tu cuenta
            </h1>
            <p className="text-md text-primary/80 mt-2">
              Forma parte de MN Optimization y comienza a nutrir tu futuro &#x1F33F;
            </p>
          </div>

          <form className="space-y-4 max-w-md mx-auto w-full">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                type="text" 
                placeholder="Nombre completo" 
                className="pl-10 h-12"
              />
            </div>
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
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirmar contraseña"
                className="pl-10 pr-10 h-12"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <Button
              type="submit"
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-12 text-base font-bold rounded-lg shadow-md transform transition-transform hover:scale-105"
            >
              Registrarme
            </Button>
          </form>
          
          <p className="text-center text-xs text-muted-foreground mt-4 max-w-md mx-auto w-full">
            Al registrarte, aceptas nuestros{' '}
            <Link href="/terms" className="underline hover:text-accent">
              Términos
            </Link> y{' '}
             <Link href="/privacy" className="underline hover:text-accent">
              Política de Privacidad
            </Link>.
          </p>

          <div className="text-center text-sm text-gray-500 mt-6">
            <p>
              ¿Ya tienes cuenta?{' '}
              <Link href="/login" className="font-semibold text-accent hover:underline">
                Inicia sesión aquí
              </Link>
            </p>
          </div>

          <div className="relative my-6 max-w-md mx-auto w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">
                O regístrate con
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
          <footer className="text-center mt-8 md:hidden">
            <p className="text-sm text-primary/60">MN Optimization © 2025</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
