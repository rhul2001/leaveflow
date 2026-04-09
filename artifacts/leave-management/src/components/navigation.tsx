import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { LogOut, LayoutDashboard, Calendar, FileText, Clock, Users, Shield, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useClerk } from "@clerk/react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function Navigation() {
  const [location] = useLocation();
  const { data: user } = useGetMe();
  const { signOut } = useClerk();

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/leaves", label: "Requests", icon: FileText },
    { href: "/calendar", label: "Calendar", icon: Calendar },
    { href: "/balances", label: "Balances", icon: Clock },
  ];

  const NavLinks = () => (
    <div className="flex flex-col gap-1">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
            location === link.href
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          )}
        >
          <link.icon className="h-4 w-4" />
          {link.label}
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <div className="hidden md:flex h-full w-64 flex-col border-r bg-card">
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <Shield className="h-6 w-6" />
            <span>LeaveFlow</span>
          </div>
        </div>
        
        <div className="flex-1 px-4 py-2">
          <NavLinks />
        </div>

        <div className="p-4 border-t">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
              {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</span>
              <span className="text-xs text-muted-foreground capitalize">{user?.role}</span>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={() => signOut()}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2 font-bold text-xl text-primary">
          <Shield className="h-6 w-6" />
          <span>LeaveFlow</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="p-6">
              <div className="flex items-center gap-2 font-bold text-xl text-primary">
                <Shield className="h-6 w-6" />
                <span>LeaveFlow</span>
              </div>
            </div>
            <div className="px-4 py-2">
              <NavLinks />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-card">
              <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={() => signOut()}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
