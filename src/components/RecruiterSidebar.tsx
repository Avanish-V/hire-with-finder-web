import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Radio,
  ChevronDown,
  LogOut,
  User as UserIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/authContext";

interface NavItem {
  label: string;
  to: "/" | "/jobs" | "/sessions" | "/profile";
  hash?: string;
  icon: LucideIcon;
  isActive: (pathname: string, hash: string) => boolean;
}

const workspaceNav: NavItem[] = [
  {
    label: "Dashboard",
    to: "/",
    icon: LayoutDashboard,
    isActive: (pathname) => pathname === "/",
  },
  {
    label: "My Jobs",
    to: "/jobs",
    icon: BriefcaseBusiness,
    isActive: (pathname) => pathname.startsWith("/jobs"),
  },
  {
    label: "Live Sessions",
    to: "/sessions",
    icon: Radio,
    isActive: (pathname) => pathname.startsWith("/sessions"),
  },
];

const accountNav: NavItem[] = [
  {
    label: "Profile",
    to: "/profile",
    icon: UserIcon,
    isActive: (pathname) => pathname.startsWith("/profile"),
  },
];

function SidebarNavItem({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      to={item.to}
      hash={item.hash}
      onClick={onNavigate}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150",
        active
          ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
          : "bg-transparent font-medium text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#111827]",
      )}
    >
      <Icon
        className={cn(
          "size-[18px] shrink-0 transition-colors duration-150",
          active ? "text-[#2563EB]" : "text-[#4B5563] group-hover:text-[#111827]",
        )}
      />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export function RecruiterSidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "RC"
    : "RC";

  const displayName = user?.name || "Recruiter";
  const displaySubtitle =
    user?.company || user?.designation || user?.email || "Recruiter Account";

  return (
    <div className="flex h-full flex-col bg-[#FFFFFF] text-[#111827]">
      {/* Brand Section */}
      <div className="flex h-16 shrink-0 items-center border-b border-[#E5E7EB] px-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5"
          aria-label="Collabbit Pro home"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#2563EB] font-display text-sm font-bold text-white">
            C
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold leading-tight text-[#111827]">
              Collabbit Pro
            </p>
            <p className="truncate text-[11px] font-medium text-[#64748B]">
              Recruiter Workspace
            </p>
          </div>
        </Link>
      </div>

      {/* Scrollable Navigation Content */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <nav aria-label="Workspace navigation" className="space-y-1">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Workspace
          </p>
          {workspaceNav.map((item) => (
            <SidebarNavItem
              key={item.label}
              item={item}
              active={item.isActive(pathname, hash)}
              onNavigate={onNavigate}
            />
          ))}
        </nav>

        <div className="my-4 border-t border-[#E5E7EB]" />

        <nav aria-label="Account and management navigation" className="space-y-1">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Account &amp; Management
          </p>
          {accountNav.map((item) => (
            <SidebarNavItem
              key={item.label}
              item={item}
              active={item.isActive(pathname, hash)}
              onNavigate={onNavigate}
            />
          ))}
        </nav>
      </div>

      {/* Bottom Profile Section */}
      <div className="shrink-0 border-t border-[#E5E7EB] p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors duration-150 hover:bg-[#F1F5F9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              aria-label="Account menu"
            >
              <Avatar className="size-9 shrink-0 border border-[#E5E7EB]">
                {user?.avatarUrl && (
                  <AvatarImage
                    src={user.avatarUrl}
                    alt={displayName}
                    className="object-cover"
                  />
                )}
                <AvatarFallback className="bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium leading-tight text-[#111827]">
                  {displayName}
                </p>
                <p className="truncate text-xs text-[#64748B]">{displaySubtitle}</p>
              </div>
              <ChevronDown className="size-4 shrink-0 text-[#64748B]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="truncate text-sm font-medium text-[#111827]">
                  {displayName}
                </p>
                {user?.email && (
                  <p className="truncate text-xs text-[#64748B]">{user.email}</p>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                onNavigate?.();
                void navigate({ to: "/profile" });
              }}
            >
              <UserIcon className="mr-2 size-4" />
              <span>Profile &amp; Company</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={async () => {
                onNavigate?.();
                await signOut();
                void navigate({ to: "/auth" });
              }}
            >
              <LogOut className="mr-2 size-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
