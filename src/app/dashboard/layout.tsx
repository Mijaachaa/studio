'use client';
import { useUser, useFirestore } from '@/firebase';
import {
  Sidebar,
  SidebarProvider,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarFooter,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger, // Importar el trigger
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, User as UserIcon, Home, Send, Settings, MenuSquare } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from "next/navigation";
import { getAuth } from "firebase/auth";
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';

function DashboardSidebarContent() {
  const pathname = usePathname();
  const { user } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    const fetchDisplayName = async () => {
      if (!user?.uid) return;
      try {
        const docRef = doc(firestore, 'usuarios', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setDisplayName((data as any).displayName ?? user.displayName ?? 'Usuario');
        } else {
          setDisplayName(user.displayName ?? 'Usuario');
        }
      } catch (error) {
        console.error('Error fetching displayName:', error);
        setDisplayName(user.displayName ?? 'Usuario');
      }
    };
    fetchDisplayName();
  }, [user?.uid, firestore, user]);

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-0">
          <img src="/images/logo.png" alt="Logo" className="h-10 w-10 object-contain" />
          <span className="font-bold text-primary text-lg group-data-[state=collapsed]:hidden">PTIMIZATION</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-0">
        <div className="flex flex-col items-center gap-2 px-4 py-6 group-data-[state=collapsed]:hidden">
          <Avatar className="h-24 w-24">
            <AvatarImage src={user?.photoURL ?? undefined} />
            <AvatarFallback>{displayName?.charAt(0).toUpperCase() || <UserIcon />}</AvatarFallback>
          </Avatar>
          <p className="text-lg font-semibold text-center">{displayName}</p>
        </div>

        <SidebarMenu className="px-4">
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={{ children: 'Inicio' }}>
              <Link href="/dashboard" className={pathname === '/dashboard' ? 'bg-sidebar-accent' : ''}>
                <Home />
                <span className="group-data-[state=collapsed]:hidden">Inicio</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={{ children: 'Mis Menús' }}>
              <Link href="/dashboard/my-menus" className={pathname.startsWith('/dashboard/my-menus') ? 'bg-sidebar-accent' : ''}>
                <MenuSquare />
                <span className="group-data-[state=collapsed]:hidden">Mis Menús</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={{ children: 'Q&A' }}>
              <Link href="/dashboard/qna" className={pathname === '/dashboard/qna' ? 'bg-sidebar-accent' : ''}>
                <Send />
                <span className="group-data-[state=collapsed]:hidden">Q&A</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={{ children: 'Configuración' }}>
              <Link href="/dashboard/settings" className={pathname === '/dashboard/settings' ? 'bg-sidebar-accent' : ''}>
                <Settings />
                <span className="group-data-[state=collapsed]:hidden">Configuración</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={{ children: 'Cerrar Sesión' }} onClick={async () => { await getAuth().signOut(); router.push("/"); }}>
              <LogOut />
              <span className="group-data-[state=collapsed]:hidden">Cerrar Sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="px-4 pb-4 text-center text-xs text-muted-foreground group-data-[state=collapsed]:hidden">
          © 2025 MN Optimization.<br />Un producto para el futuro de la nutrición.
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}


function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DashboardSidebarContent />
      <SidebarInset>
        <div className="p-4 sm:p-6 md:p-8">
           {/* Botón para móvil */}
          <div className="md:hidden mb-4">
              <SidebarTrigger />
          </div>
          {children}
        </div>
      </SidebarInset>
    </>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SidebarProvider>
  );
}