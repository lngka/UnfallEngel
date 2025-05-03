import { Link } from "wouter";
import { Mail, Phone, MapPin, ShieldPlus, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-200 pt-20 pb-10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-5">
              <div className="bg-primary text-white p-1.5 rounded-lg">
                <ShieldPlus className="w-5 h-5" />
              </div>
              <span className="text-white text-xl font-bold tracking-tight">UnfallRescue</span>
            </div>
            <p className="text-slate-400 leading-relaxed mb-6 max-w-md">
              Wir helfen Unfallopfern mit innovativer Technologie, ihre rechtmäßigen Ansprüche schnell, unkompliziert und mit maximaler Erfolgsquote durchzusetzen.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors p-2 rounded-full hover:bg-slate-800">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors p-2 rounded-full hover:bg-slate-800">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors p-2 rounded-full hover:bg-slate-800">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors p-2 rounded-full hover:bg-slate-800">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-5 text-white">Navigation</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-slate-400 hover:text-secondary transition-colors">Startseite</Link></li>
              <li><Link href="/claim-wizard" className="text-slate-400 hover:text-secondary transition-colors">Anspruch prüfen</Link></li>
              <li><Link href="#wie-es-funktioniert" className="text-slate-400 hover:text-secondary transition-colors">Wie es funktioniert</Link></li>
              <li><Link href="#faq" className="text-slate-400 hover:text-secondary transition-colors">FAQ</Link></li>
              <li><Link href="/case-status" className="text-slate-400 hover:text-secondary transition-colors">Fall-Status</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-5 text-white">Rechtliches</h3>
            <ul className="space-y-3">
              <li><Link href="#impressum" className="text-slate-400 hover:text-secondary transition-colors">Impressum</Link></li>
              <li><Link href="#datenschutz" className="text-slate-400 hover:text-secondary transition-colors">Datenschutz</Link></li>
              <li><Link href="#agb" className="text-slate-400 hover:text-secondary transition-colors">AGB</Link></li>
              <li><Link href="#cookies" className="text-slate-400 hover:text-secondary transition-colors">Cookie-Einstellungen</Link></li>
              <li><Link href="#partner" className="text-slate-400 hover:text-secondary transition-colors">Partner</Link></li>
            </ul>
          </div>
          
          <div id="kontakt">
            <h3 className="text-lg font-semibold mb-5 text-white">Kontakt</h3>
            <ul className="space-y-4">
              <li className="flex items-start text-slate-400">
                <MapPin className="w-5 h-5 mr-3 mt-0.5 text-primary" />
                <span>Friedrichstraße 123<br />10117 Berlin</span>
              </li>
              <li className="flex items-center text-slate-400">
                <Mail className="w-5 h-5 mr-3 text-primary" />
                <a href="mailto:info@unfallrescue.de" className="hover:text-secondary transition-colors">info@unfallrescue.de</a>
              </li>
              <li className="flex items-center text-slate-400">
                <Phone className="w-5 h-5 mr-3 text-primary" />
                <a href="tel:08001234567" className="hover:text-secondary transition-colors">0800 123 4567</a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-sm text-slate-500 mb-4 md:mb-0">
            © {new Date().getFullYear()} UnfallRescue GmbH. Alle Rechte vorbehalten.
          </div>
          <div className="flex space-x-6">
            <a href="#" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">Datenschutz</a>
            <a href="#" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">AGB</a>
            <a href="#" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">Impressum</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
