import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ShieldPlus } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-100 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary text-white p-1.5 rounded-lg">
            <ShieldPlus className="w-5 h-5" />
          </div>
          <span className="text-primary text-2xl font-bold tracking-tight">UnfallRescue</span>
        </Link>
        <nav>
          <ul className="hidden md:flex gap-8">
            <li>
              <Link href="#wie-es-funktioniert" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                Wie es funktioniert
              </Link>
            </li>
            <li>
              <Link href="#faq" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="#kontakt" className="text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                Kontakt
              </Link>
            </li>
          </ul>
        </nav>
        <Button
          asChild
          className="hidden md:block bg-accent hover:bg-accent/90 text-white shadow-lg shadow-accent/20 transition-all duration-300 hover:translate-y-[-2px]"
        >
          <Link href="/claim-wizard">Anspruch prüfen</Link>
        </Button>
      </div>
    </header>
  );
}
