import { Link } from "wouter";
import { Mail, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-800 text-slate-200 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">UnfallEngel</h3>
            <p className="text-slate-400 text-sm">
              Wir helfen Unfallopfern, ihre rechtmäßigen Ansprüche schnell und unkompliziert durchzusetzen.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-slate-400 hover:text-white text-sm">Startseite</Link></li>
              <li><Link href="/claim-wizard" className="text-slate-400 hover:text-white text-sm">Anspruch prüfen</Link></li>
              <li><Link href="#wie-es-funktioniert" className="text-slate-400 hover:text-white text-sm">Wie es funktioniert</Link></li>
              <li><Link href="#faq" className="text-slate-400 hover:text-white text-sm">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Rechtliches</h3>
            <ul className="space-y-2">
              <li><Link href="#impressum" className="text-slate-400 hover:text-white text-sm">Impressum</Link></li>
              <li><Link href="#datenschutz" className="text-slate-400 hover:text-white text-sm">Datenschutz</Link></li>
              <li><Link href="#agb" className="text-slate-400 hover:text-white text-sm">AGB</Link></li>
              <li><Link href="#cookies" className="text-slate-400 hover:text-white text-sm">Cookie-Einstellungen</Link></li>
            </ul>
          </div>
          <div id="kontakt">
            <h3 className="text-lg font-semibold mb-4">Kontakt</h3>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-slate-400">
                <Mail className="w-4 h-4 mr-2" />
                info@unfallengel.de
              </li>
              <li className="flex items-center text-sm text-slate-400">
                <Phone className="w-4 h-4 mr-2" />
                0800 123 456 789
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-700 mt-8 pt-8 text-sm text-slate-400 text-center">
          © {new Date().getFullYear()} UnfallEngel. Alle Rechte vorbehalten.
        </div>
      </div>
    </footer>
  );
}
