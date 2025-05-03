import { Clock, Scale, BanknoteIcon, Shield, Activity, Users } from "lucide-react";

export default function ValueProps() {
  return (
    <div className="py-20 bg-slate-50" id="wie-es-funktioniert">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900 tracking-tight">Warum UnfallRescue?</h2>
          <p className="text-slate-600 text-lg">Tausende von Verkehrsunfallopfern vertrauen unserer innovativen Plattform, um ihre rechtlichen Ansprüche zu sichern.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-8 rounded-xl shadow-xl modern-shadow group hover:border-primary/20 hover:border border border-transparent transition-all duration-300">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Clock className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors duration-300">Schnell & Einfach</h3>
            <p className="text-slate-600 leading-relaxed">
              Überprüfen Sie Ihre Ansprüche in weniger als 5 Minuten und erhalten Sie eine sofortige, KI-gestützte Ersteinschätzung Ihrer Erfolgschancen.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-xl modern-shadow group hover:border-primary/20 hover:border border border-transparent transition-all duration-300">
            <div className="w-16 h-16 bg-gradient-to-br from-secondary to-secondary/70 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Scale className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 group-hover:text-secondary transition-colors duration-300">Faire Bewertung</h3>
            <p className="text-slate-600 leading-relaxed">
              Unsere spezialisierten Rechtsexperten sorgen für eine objektive Bewertung Ihrer Ansprüche basierend auf aktueller Rechtsprechung und langjähriger Erfahrung.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-xl modern-shadow group hover:border-primary/20 hover:border border border-transparent transition-all duration-300">
            <div className="w-16 h-16 bg-gradient-to-br from-accent to-accent/70 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <BanknoteIcon className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 group-hover:text-accent transition-colors duration-300">Kostenlos & Risikofrei</h3>
            <p className="text-slate-600 leading-relaxed">
              Die Erstprüfung ist komplett kostenlos. Nur wenn Sie einen Anwalt beauftragen und dieser erfolgreich ist, fallen die üblichen gesetzlichen Gebühren an.
            </p>
          </div>
        </div>
        
        {/* Additional features section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-5 group">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Rechtsschutz</h3>
              <p className="text-slate-600">
                Wir arbeiten mit führenden Rechtsschutzversicherungen zusammen, um Ihnen maximale Abdeckung zu bieten.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-5 group">
            <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/20 transition-colors">
              <Activity className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Live-Tracking</h3>
              <p className="text-slate-600">
                Verfolgen Sie den Status Ihres Falls in Echtzeit und bleiben Sie über jeden Schritt informiert.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-5 group">
            <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
              <Users className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Expertenteam</h3>
              <p className="text-slate-600">
                Unser Netzwerk aus über 300 spezialisierten Anwälten steht bereit, um Ihren Fall zu übernehmen.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
