'use client';

import { useState, useEffect } from 'react';
import Image from "next/image";
import Link from "next/link";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { useToast } from '@/hooks/use-toast';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const loginSchema = z.object({
  email: z.string().email({ message: "Por favor, introduce un correo electrónico válido." }),
  password: z.string().min(6, { message: "La contraseña debe tener al menos 6 caracteres." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const onSubmit: SubmitHandler<LoginFormValues> = async (data) => {
    try {
      initiateEmailSignIn(auth, data.email, data.password);
      toast({
        title: "Iniciando sesión...",
        description: "Serás redirigido en un momento.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error de inicio de sesión",
        description: "Las credenciales son incorrectas. Por favor, inténtalo de nuevo.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-mint to-celadon-light flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border-none overflow-hidden grid md:grid-cols-2">
        
        {/* Imagen lateral */}
        <div className="hidden md:block">
          <Image
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=2070&auto=format&fit=crop"
            alt="Healthy food"
            width={600}
            height={800}
            className="object-cover w-full h-full"
            data-ai-hint="nutrition wellness"
          />
        </div>

        {/* Formulario */}
        <div className="flex flex-col justify-center p-8 md:p-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-headline font-bold text-primary tracking-tight">
              MN Optimization
            </h1>
            <p className="text-md text-primary/80 mt-1">
              Nutriendo al futuro
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto w-full">
              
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

              {/* Password */}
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

              {/* Botón login */}
              <Button
                type="submit"
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-12 text-base font-bold rounded-lg shadow-md transform transition-transform hover:scale-105"
                disabled={form.formState.isSubmitting}
              >
                Iniciar sesión
              </Button>
            </form>
          </Form>

          {/* Registro + botón volver */}
<div className="flex items-center justify-between mt-6 max-w-md mx-auto w-full">
  <Button
    variant="outline"
    size="sm"
    className="text-primary/80 hover:text-primary hover:bg-primary/10 px-4 py-2 rounded-md shadow-sm"
    asChild
  >
    <Link href="/">Volver</Link>
  </Button>

  <p className="text-sm text-gray-500">
    ¿No tienes cuenta?{' '}
    <Link href="/signup" className="font-semibold text-accent hover:underline">
      Regístrate
    </Link>
  </p>
</div>

        </div>
      </div>
    </div>
  );
}
