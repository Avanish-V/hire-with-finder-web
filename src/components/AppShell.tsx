import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Search, Bell, LogOut, Menu } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { RecruiterSidebarContent } from "@/components/RecruiterSidebar";
import { useAuth } from "@/lib/authContext";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated && !pathname.startsWith("/auth")) {
      void navigate({ to: "/auth" });
    }
  }, [isAuthenticated, loading, pathname, navigate]);

  useEffect(() => {
    if (!loading && isAuthenticated && pathname.startsWith("/auth")) {
      void navigate({ to: "/" });
    }
  }, [isAuthenticated, loading, pathname, navigate]);

  if (pathname.startsWith("/auth")) return <>{children}</>;

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "RC"
    : "RC";

  return (
    <TooltipProvider delayDuration={120}>
      <div className="min-h-screen bg-[#F8FAFC] lg:flex">
        {/* Desktop Sidebar */}
        <aside className="hidden border-r border-[#E5E7EB] bg-[#FFFFFF] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[250px] lg:shrink-0 lg:flex-col">
          <RecruiterSidebarContent />
        </aside>

        {/* Mobile / Tablet Collapsible Drawer */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-[260px] border-r border-[#E5E7EB] bg-[#FFFFFF] p-0">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <RecruiterSidebarContent onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[#E5E7EB] bg-[#FFFFFF]/90 px-4 backdrop-blur md:px-8">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5 text-[#111827]" />
            </Button>

            <Link to="/" className="flex items-center gap-2 lg:hidden">
              <span className="grid size-8 place-items-center rounded-lg bg-[#2563EB] font-display text-sm font-bold text-white">
                C
              </span>
            </Link>

            <div className="relative hidden max-w-md flex-1 sm:block">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search roles, sessions, candidates"
                className="pl-9"
                aria-label="Search"
              />
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Button variant="ghost" size="icon" aria-label="Notifications">
                <Bell className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Sign out"
                onClick={async () => {
                  await signOut();
                  void navigate({ to: "/auth" });
                }}
                className="text-muted-foreground hover:text-destructive"
              >
                <LogOut className="size-4" />
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link to="/profile" aria-label="Profile">
                    <Avatar className="size-9 border-2 border-border/60 ring-2 ring-transparent transition-all hover:border-[#2563EB]/60 hover:ring-[#2563EB]/20">
                      {user?.avatarUrl && (
                        <AvatarImage
                          src={user.avatarUrl}
                          alt={user?.name ?? "User"}
                          className="object-cover"
                        />
                      )}
                      <AvatarFallback className="bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end" className="max-w-[200px]">
                  <p className="truncate font-medium">{user?.name ?? "Profile"}</p>
                  {user?.email && (
                    <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
                  )}
                </TooltipContent>
              </Tooltip>
            </div>
          </header>

          <main className="relative flex-1 px-4 py-6 md:px-8 md:py-10">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className="text-eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
