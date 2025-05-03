import { Clock, Scale, BanknoteIcon } from "lucide-react";

export default function ValueProps() {
  return (
    <div className="container mx-auto px-4 py-16" id="wie-es-funktioniert">
      <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">Warum UnfallEngel?</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Clock className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Schnell & Einfach</h3>
          <p className="text-slate-600">
            Überprüfen Sie Ihre Ansprüche in weniger als 5 Minuten und erhalten Sie eine sofortige Ersteinschätzung.
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Scale className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Faire Bewertung</h3>
          <p className="text-slate-600">
            Unsere Rechtsexperten sorgen für eine objektive Bewertung Ihrer Ansprüche nach gültigem Recht.
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <BanknoteIcon className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Kostenlos & Risikofrei</h3>
          <p className="text-slate-600">
            Die Erstprüfung ist komplett kostenlos. Nur wenn Sie einen Anwalt beauftragen, fallen die üblichen gesetzlichen Gebühren an.
          </p>
        </div>
      </div>
    </div>
  );
}
