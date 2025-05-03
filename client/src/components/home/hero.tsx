import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16">
        <div className="md:w-1/2">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Nach dem Unfall schnelle und faire Hilfe erhalten
          </h1>
          <p className="text-slate-600 text-lg mb-6">
            UnfallEngel hilft Ihnen, nach einem Verkehrsunfall schnell Ihre Ansprüche zu prüfen und durchzusetzen - kostenlos und ohne Risiko.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              asChild
              className="bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-md font-medium shadow-md transition-colors"
            >
              <Link href="/claim-wizard">Jetzt Anspruch prüfen</Link>
            </Button>
            <Button
              variant="outline"
              asChild
              className="border-slate-300 hover:bg-slate-50 text-slate-700 px-6 py-3 rounded-md font-medium shadow-sm transition-colors"
            >
              <Link href="#wie-es-funktioniert">Mehr erfahren</Link>
            </Button>
          </div>
        </div>
        <div className="md:w-1/2">
          <img 
            src="https://images.unsplash.com/photo-1591696331111-ef9586a5b17a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
            alt="Verkehrsunfall Hilfe" 
            className="rounded-lg shadow-lg max-w-full h-auto" 
            width="600" 
            height="400"
          />
        </div>
      </div>
    </div>
  );
}
