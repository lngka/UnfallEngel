import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="sticky top-0 bg-white shadow-sm z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-primary text-2xl font-bold">UnfallEngel</span>
        </Link>
        <nav>
          <ul className="hidden md:flex gap-6">
            <li>
              <Link href="#wie-es-funktioniert" className="text-slate-700 hover:text-primary text-sm font-medium">
                Wie es funktioniert
              </Link>
            </li>
            <li>
              <Link href="#faq" className="text-slate-700 hover:text-primary text-sm font-medium">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="#kontakt" className="text-slate-700 hover:text-primary text-sm font-medium">
                Kontakt
              </Link>
            </li>
          </ul>
        </nav>
        <Button
          asChild
          className="hidden md:block bg-primary hover:bg-primary/90 text-white"
        >
          <Link href="/claim-wizard">Anspruch prüfen</Link>
        </Button>
      </div>
    </header>
  );
}
