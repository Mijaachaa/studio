import Image from "next/image";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { getWelcomeData } from "@/lib/data";
import { Button } from "@/components/ui/button";

export default async function Home() {
  const { title, slogan,footerText } = await getWelcomeData();

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-mint to-celadon-light">
      <main className="flex-grow flex flex-col items-center justify-center p-6 text-center space-y-8">
        <div className="w-full max-w-2xl mx-auto">
          <Image
            src="/images/Inicio.png"
            alt="Inicio"
            width={1200}
            height={800}
            className="rounded-xl shadow-2xl object-cover w-full h-auto aspect-[3/2]"
            priority
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-center gap-0">
           {/* <Leaf className="h-8 w-8 md:h-10 md:w-10 text-primary" /> */}
            {/* Logo al lado del título */}
            <Image
              src="/images/logo.png" // Tu logo
              alt="Logo MN Optimization"
              width={50}
              height={50}
              className="object-contain"
            />
            <h1 className="text-3xl md:text-5xl font-headline font-bold text-primary tracking-tight">
              {title}
            </h1>
          </div>
          <p className="text-lg md:text-xl text-primary/80 max-w-md mx-auto">
            {slogan}
          </p>
        </div>

        <Button
          asChild
          size="lg"
          className="bg-accent hover:bg-accent/90 text-accent-foreground px-12 py-7 text-lg font-bold rounded-full shadow-lg transform transition-transform hover:scale-105"
        >
          <Link href="/login">Comenzar</Link>
        </Button>
      </main>

      <footer className="w-full bg-white/30 py-4 px-6 text-center mt-auto">
        <p className="text-sm text-primary/90">{footerText}</p>
      </footer>
    </div>
  );
}
