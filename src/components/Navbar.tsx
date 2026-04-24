import { Link, useLocation } from "react-router-dom";
import { Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Navbar = () => {
  const { pathname } = useLocation();
  const link = (to: string, label: string) => (
    <Link
      to={to}
      className={`text-sm transition-colors hover:text-primary ${
        pathname === to ? "text-primary" : "text-muted-foreground"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border">
      <div className="container flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-9 rounded-lg bg-gradient-to-br from-primary to-primary-glow grid place-items-center shadow-glow">
            <Code2 className="size-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">Master Coding<span className="text-primary"> · Reynold</span></span>
        </Link>
        <nav className="hidden md:flex items-center gap-7">
          {link("/", "Home")}
          {link("/curriculum", "Curriculum")}
          {link("/about", "About")}
          {link("/contact", "Contact")}
          {link("/admin", "Admin")}
        </nav>
        <div className="flex gap-2">
          <Button asChild variant="ghost" size="sm"><Link to="/login">Login</Link></Button>
          <Button asChild size="sm" className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground hover:opacity-90">
            <Link to="/signup">Enroll Now</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
