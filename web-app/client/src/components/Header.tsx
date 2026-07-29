import { Moon, Sun, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import Logo from "./Logo";

function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-40">
      <div className="mx-auto max-w-[var(--content-wide,1200px)] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Logo className="w-7 h-7 text-primary shrink-0" />
          <div className="leading-tight">
            <p className="font-semibold text-sm sm:text-base" data-testid="text-app-name">
              Autism Parent Navigator
            </p>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Free & open-source resource finder
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex"
            data-testid="link-github"
          >
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              <Github className="w-4 h-4" />
              Open source
            </Button>
          </a>
          <Button
            variant="ghost"
            size="icon"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}

export default Header;
