import { Link, NavLink, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useUI } from "@/hooks/useUI";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function Brand() {
  return (
    <Link to="/" className="font-extrabold text-xl tracking-tight text-primary">
      AzureStay
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { authOpen, openAuth, closeAuth } = useUI();
  const navigate = useNavigate();

  useEffect(() => {
    // Close auth dialog on route change
    return () => closeAuth();
  }, [closeAuth]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Brand />
            <nav className="hidden md:flex items-center gap-1 text-sm">
              <NavLink to="/" className={({ isActive }) => cn("px-3 py-2 rounded-md hover:bg-accent", isActive && "text-primary font-semibold")}>Home</NavLink>
              {user && (
                <NavLink to="/dashboard" className={({ isActive }) => cn("px-3 py-2 rounded-md hover:bg-accent", isActive && "text-primary font-semibold")}>My Bookings</NavLink>
              )}
              {user?.role === "admin" && (
                <NavLink to="/admin" className={({ isActive }) => cn("px-3 py-2 rounded-md hover:bg-accent", isActive && "text-primary font-semibold")}>Admin</NavLink>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            {!user ? (
              <Button onClick={openAuth}>Sign in</Button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="text-sm text-muted-foreground">Hi, <span className="font-semibold text-foreground">{user.name}</span>{user.role === "admin" ? " · Admin" : ""}</div>
                <Button variant="secondary" onClick={() => navigate("/admin")} className={cn(user.role !== "admin" && "hidden")}>Admin</Button>
                <Button variant="outline" onClick={logout}>Logout</Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container py-8 lg:py-12">{children}</main>

      <footer className="mt-16 border-t">
        <div className="container py-8 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} AzureStay Hotels. All rights reserved.</p>
          <p className="opacity-80">Built for a local-first demo experience.</p>
        </div>
      </footer>

      <AuthDialog open={authOpen} onOpenChange={(v) => (v ? openAuth() : closeAuth())} />
    </div>
  );
}

function AuthDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setEmail("");
    setPassword("");
    setName("");
    setError(null);
  };

  useEffect(() => {
    if (!open) reset();
  }, [open]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "login") {
      const res = await login(email, password);
      if ((res as any).error) setError((res as any).error);
      else onOpenChange(false);
    } else {
      if (!name.trim()) return setError("Please enter your name");
      const res = await register(name, email, password);
      if ((res as any).error) setError((res as any).error);
      else onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{mode === "login" ? "Welcome back" : "Create your account"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <p className="text-xs text-muted-foreground">Admin: admin@hotel.dev / admin123 · Client: guest01@hotel.dev / guest123</p>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex items-center justify-between">
            <Button type="submit" className="w-full">{mode === "login" ? "Sign in" : "Create account"}</Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            {mode === "login" ? (
              <>
                New here?{" "}
                <button type="button" className="underline underline-offset-4 text-primary" onClick={() => setMode("register")}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button type="button" className="underline underline-offset-4 text-primary" onClick={() => setMode("login")}>
                  Sign in
                </button>
              </>
            )}
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
