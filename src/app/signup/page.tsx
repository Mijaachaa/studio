'use client';

import { useState, useEffect } from 'react';
import Image from "next/image";
import Link from "next/link";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff, User, KeyRound } from "lucide-react";
import { useRouter } from 'next/navigation';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useAuth, useUser, useFirestore } from '@/firebase';
import { initiateEmailSignUp } from '@/firebase/non-blocking-login';
import { useToast } from '@/hooks/use-toast';

const signupSchema = z.object({
  fullName: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres." }),
  email: z.string().email({ message: "Por favor, introduce un correo electrónico válido." }),
  password: z.string().min(6, { message: "La contraseña debe tener al menos 6 caracteres." }),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden.",
  path: ["confirmPassword"],
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    }
  });
  
  const { formState: { isSubmitting } } = form;
  
  useEffect(() => {
    if (!isUserLoading && user) {
        router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const onSubmit: SubmitHandler<SignupFormValues> = async (data) => {
    try {
      const userCredential = await initiateEmailSignUp(auth, data.email, data.password);

      const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
        if (firebaseUser) {
          unsubscribe();
          await updateProfile(firebaseUser, { displayName: data.fullName });

          const userDocRef = doc(firestore, 'usuarios', firebaseUser.uid);
          const userData = {
            uid: firebaseUser.uid,
            email: data.email,
            displayName: data.fullName,
            role: 'user',
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
          };

          await setDoc(userDocRef, userData, { merge: true });

          toast({
            title: "¡Cuenta creada!",
            description: "Serás redirigido a tu panel.",
          });
        }
      });

    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al registrarse",
        description: "No se pudo crear la cuenta. Por favor, inténtalo de nuevo.",
      });
      console.error("Error en registro:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-mint to-celadon-light flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border-none overflow-hidden flex flex-col md:flex-row">

        {/* Imagen lateral / superior en móvil */}
        <div className="w-full md:w-2/5 h-64 md:h-[80vh] relative overflow-hidden rounded-t-2xl md:rounded-l-2xl">
          <Image
            src="https://images.unsplash.com/photo-1543353071-873f17a7a088?q=80&w=2070&auto=format&fit=crop"
            alt="Nutrition and science"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center p-6 text-center">
             <h2 className="text-2xl md:text-3xl font-headline font-bold text-white tracking-tight">MN Optimization</h2>
            <p className="text-sm md:text-lg text-white/90 mt-2 md:mt-4">
              Crece, aprende y optimiza tu bienestar con nosotros.
            </p>
          </div>
        </div>

        {/* Formulario */}
        <div className="w-full md:w-3/5 flex flex-col justify-center p-6 md:p-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary tracking-tight">
              Crea tu cuenta
            </h1>
            <p className="text-md text-primary/80 mt-2">
              Forma parte de MN Optimization y comienza a nutrir tu futuro &#x1F33F;
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-md mx-auto w-full">
              {/* Nombre */}
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input type="text" placeholder="Nombre completo" className="pl-10 h-12" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input type="email" placeholder="Correo electrónico" className="pl-10 h-12" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Contraseña */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Contraseña"
                          className="pl-10 pr-10 h-12"
                          {...field}
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Confirmar contraseña */}
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirmar contraseña"
                          className="pl-10 pr-10 h-12"
                          {...field}
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-12 text-base font-bold rounded-lg shadow-md transform transition-transform hover:scale-105"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Registrando...' : 'Registrarme'}
              </Button>
            </form>
          </Form>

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

        </div>
      </div>
    </div>
  );
}
