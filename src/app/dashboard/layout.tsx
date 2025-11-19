'use client';
import { useAuthSession } from "@/hooks/use-auth-session";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { MenuSquare, LogOut, User as UserIcon, Home, PanelLeft, Send, Settings } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAuth } from 'firebase/auth';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import Link from 'next/link';
import { usePathname } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isUserLoading } = useAuthSession();
  const { user } = useUser();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const pathname = usePathname();

  const handleLogout = () => {
      getAuth().signOut();
  };

  if (isUserLoading) {
    return (
        <div className="flex items-center justify-center h-screen">
            <div className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] w-[250px] rounded-xl" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
            </div>
            </div>
        </div>
    );
  }

  const getVariant = (path: string) => {
    return pathname === path ? 'secondary' : 'ghost';
  }

  return (
      <div className="min-h-screen bg-gray-50/50 flex">
          <TooltipProvider>
              <aside 
                  className={cn(
                      "fixed inset-y-0 left-0 z-10 flex flex-col border-r bg-white transition-all duration-300 ease-in-out",
                      isSidebarCollapsed ? 'w-20' : 'w-64'
                  )}
              >
                  <div className="flex items-center justify-between p-4 border-b h-16">
                        {!isSidebarCollapsed && (
                          <h1 className="text-lg font-bold text-primary">MN Opt</h1>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
                          <PanelLeft className="h-5 w-5" />
                      </Button>
                  </div>

                  <div className="flex flex-col items-center gap-4 px-4 py-6">
                      <Avatar className={cn("transition-all", isSidebarCollapsed ? "h-12 w-12" : "h-20 w-20")}>
                          <AvatarImage src={user?.photoURL ?? undefined} />
                          <AvatarFallback>
                              {user?.displayName?.charAt(0).toUpperCase() || <UserIcon/>}
                          </AvatarFallback>
                      </Avatar>
                      {!isSidebarCollapsed && (
                          <div className="text-center">
                              <p className="text-lg font-semibold">{user?.displayName}</p>
                          </div>
                      )}
                  </div>
                  <nav className="flex-1 space-y-2 px-4">
                      <Tooltip>
                          <TooltipTrigger asChild>
                              <Button asChild variant={getVariant('/dashboard')} className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                  <Link href="/dashboard">
                                      <Home className="h-5 w-5" />
                                      {!isSidebarCollapsed && 'Inicio'}
                                  </Link>
                              </Button>
                          </TooltipTrigger>
                            {isSidebarCollapsed && <TooltipContent side="right">Inicio</TooltipContent>}
                      </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                              <Button asChild variant={getVariant('/dashboard/my-menus')} className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                  <Link href="/dashboard/my-menus">
                                      <MenuSquare className="h-5 w-5" />
                                      {!isSidebarCollapsed && 'Mis menús'}
                                  </Link>
                              </Button>
                            </TooltipTrigger>
                            {isSidebarCollapsed && <TooltipContent side="right">Mis menús</TooltipContent>}
                      </Tooltip>
                      <Tooltip>
                          <TooltipTrigger asChild>
                              <Button variant="ghost" className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                  <Send className="h-5 w-5" />
                                  {!isSidebarCollapsed && 'Q&A'}
                              </Button>
                          </TooltipTrigger>
                            {isSidebarCollapsed && <TooltipContent side="right">Q&A</TooltipContent>}
                      </Tooltip>
                       <Tooltip>
                          <TooltipTrigger asChild>
                              <Button asChild variant={getVariant('/dashboard/settings')} className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")}>
                                  <Link href="/dashboard/settings">
                                      <Settings className="h-5 w-5" />
                                      {!isSidebarCollapsed && 'Configuración'}
                                  </Link>
                              </Button>
                            </TooltipTrigger>
                            {isSidebarCollapsed && <TooltipContent side="right">Configuración</TooltipContent>}
                      </Tooltip>
                  </nav>
                    <div className="mt-auto p-4 space-y-2">
                      <Tooltip>
                          <TooltipTrigger asChild>
                              <Button variant="ghost" className={cn("w-full justify-start gap-2", isSidebarCollapsed && "justify-center")} onClick={handleLogout}>
                                  <LogOut className="h-5 w-5" />
                                  {!isSidebarCollapsed && 'Cerrar sesión'}
                              </Button>
                          </TooltipTrigger>
                            {isSidebarCollapsed && <TooltipContent side="right">Cerrar sesión</TooltipContent>}
                      </Tooltip>
                  </div>
              </aside>
          </TooltipProvider>

          <main className={cn("flex-1 transition-all duration-300 ease-in-out", isSidebarCollapsed ? 'sm:pl-20' : 'sm:pl-64')}>
            <div className="bg-gradient-to-b from-mint to-celadon-light min-h-screen">
              {children}
            </div>
          </main>
      </div>
  );
}
