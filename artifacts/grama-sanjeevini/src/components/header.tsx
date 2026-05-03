import { Link, useLocation } from "wouter";
import { Pill, ShieldAlert, Bell, Building2, Menu, Sun, Moon } from "lucide-react";
import { Button } from "./ui/button";
import { LocationPicker } from "./location-picker";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useSession } from "@/hooks/use-session";
import { useLanguage } from "@/hooks/use-language";
import { useTheme } from "@/hooks/use-theme";
import type { Language } from "@/lib/translations";

export function Header() {
  const [location] = useLocation();
  const { session } = useSession();
  const { language, setLanguage, t, languages } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const langSelector = (
    <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
      <SelectTrigger className="w-[110px] h-8 text-sm" data-testid="select-language">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(Object.entries(languages) as [Language, string][]).map(([code, label]) => (
          <SelectItem key={code} value={code}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const themeToggle = (
    <Button variant="ghost" size="icon" onClick={toggleTheme} title={theme === "dark" ? "Light mode" : "Dark mode"}>
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between mx-auto px-4">
        <div className="flex items-center gap-4">
          <Link href="/">
            <div className="flex items-center gap-2 text-primary font-bold text-xl cursor-pointer" data-testid="link-home">
              <Pill className="h-6 w-6" />
              <span className="hidden sm:inline-block font-serif">{t.appName}</span>
            </div>
          </Link>
          <div className="hidden md:block">
            <LocationPicker />
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          <Link href="/emergency">
            <Button variant={location === "/emergency" ? "destructive" : "ghost"} className={location !== "/emergency" ? "text-destructive hover:text-destructive hover:bg-destructive/10" : ""} data-testid="link-emergency">
              <ShieldAlert className="mr-2 h-4 w-4" />
              {t.emergency}
            </Button>
          </Link>
          <Link href="/alerts">
            <Button variant={location === "/alerts" ? "secondary" : "ghost"} data-testid="link-alerts">
              <Bell className="mr-2 h-4 w-4" />
              {t.alerts}
            </Button>
          </Link>

          {session ? (
            <Link href="/dashboard">
              <Button variant={location.startsWith("/dashboard") ? "default" : "outline"} data-testid="link-dashboard">
                <Building2 className="mr-2 h-4 w-4" />
                {t.dashboard}
              </Button>
            </Link>
          ) : (
            <Link href="/dashboard/login">
              <Button variant="outline" data-testid="link-login">
                {t.pharmacistLogin}
              </Button>
            </Link>
          )}

          {langSelector}
          {themeToggle}
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          {themeToggle}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-4">
              <div className="font-bold text-lg font-serif text-primary border-b pb-4 mb-2">
                {t.appName}
              </div>

              <div className="mb-1"><LocationPicker /></div>
              <div>{langSelector}</div>

              <Link href="/emergency">
                <Button variant="destructive" className="w-full justify-start" data-testid="link-mobile-emergency">
                  <ShieldAlert className="mr-2 h-4 w-4" />
                  {t.emergency}
                </Button>
              </Link>
              <Link href="/alerts">
                <Button variant="secondary" className="w-full justify-start" data-testid="link-mobile-alerts">
                  <Bell className="mr-2 h-4 w-4" />
                  {t.alerts}
                </Button>
              </Link>

              <div className="mt-auto pt-4 border-t">
                {session ? (
                  <Link href="/dashboard">
                    <Button variant="default" className="w-full justify-start" data-testid="link-mobile-dashboard">
                      <Building2 className="mr-2 h-4 w-4" />
                      {t.dashboard}
                    </Button>
                  </Link>
                ) : (
                  <Link href="/dashboard/login">
                    <Button variant="outline" className="w-full justify-start" data-testid="link-mobile-login">
                      {t.pharmacistLogin}
                    </Button>
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
