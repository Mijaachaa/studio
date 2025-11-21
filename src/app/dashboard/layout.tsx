'use client';
import { useAuthSession } from "@/hooks/use-auth-session";
import { useUser } from '@/firebase';
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarFooter, SidebarMenuButton } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, User as UserIcon, Home, Send, Settings, MenuSquare } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from "next/navigation";
import { getAuth } from "firebase/auth";

function DashboardSidebarContent() {
  const pathname = usePathname();
  const { user } = useUser();
  const router = useRouter();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
            <img src="/images/logo.png" alt="Logo" className="h-10 w-10 object-contain" />
            <span className="font-bold text-primary text-lg group-data-[state=collapsed]:hidden">PTIMIZATION</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-0">
        <div className="flex flex-col items-center gap-2 px-4 py-6 group-data-[state=collapsed]:hidden">
            <Avatar className="h-24 w-24">
                <AvatarImage src={user?.photoURL ?? undefined} />
                <AvatarFallback>{user?.displayName?.charAt(0).toUpperCase() || <UserIcon />}</AvatarFallback>
            </Avatar>
            <p className="text-lg font-semibold text-center">{user?.displayName}</p>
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


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isUserLoading } = useAuthSession();

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Skeleton className="h-[125px] w-[250px] rounded-xl" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <DashboardSidebarContent />
       <main className="relative flex min-h-svh flex-1 flex-col bg-background transition-[margin] md:ml-[--sidebar-width] peer-data-[state=collapsed]:md:ml-[--sidebar-width-icon]">
        <header className="sticky top-0 z-10 flex h-[57px] items-center gap-1 border-b bg-background px-4">
          <SidebarTrigger className="md:hidden"/>
          <h1 className="text-xl font-semibold">Dashboard</h1>
        </header>
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-4 md:p-6">
          {children}
          <footer className="mt-10 text-center text-xs text-muted-foreground">
            © 2025 MN Optimization. Un producto para el futuro de la nutrición.
          </footer>
        </div>
      </main>
    </SidebarProvider>
  );
}
