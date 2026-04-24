import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import { OWNER_EMAIL, MPESA_NUMBER } from "@/lib/plans";

export const Footer = () => (
  <footer className="border-t border-border mt-24 bg-card-gradient">
    <div className="container py-12 grid md:grid-cols-3 gap-8">
      <div>
        <h3 className="font-bold text-lg mb-3">Master Coding · Reynold</h3>
        <p className="text-sm text-muted-foreground">
          From zero to full-stack. A no-BS curriculum designed to make you hireable.
        </p>
      </div>
      <div>
        <h4 className="font-semibold mb-3">Explore</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link to="/curriculum" className="hover:text-primary">Curriculum</Link></li>
          <li><Link to="/about" className="hover:text-primary">About Reynold</Link></li>
          <li><Link to="/signup" className="hover:text-primary">Enroll</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-semibold mb-3">Contact</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2"><Mail className="size-4" /> {OWNER_EMAIL}</li>
          <li className="flex items-center gap-2"><Phone className="size-4" /> {MPESA_NUMBER}</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} Master Coding with Reynold. All rights reserved.
    </div>
  </footer>
);
