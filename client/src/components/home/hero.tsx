import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, TrendingUp } from "lucide-react";

export default function Hero() {
  return (
    <div className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute top-0 left-0 right-0 h-[550px] bg-gradient-to-br from-primary/5 via-secondary/5 to-transparent -z-10"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-20 right-[15%] w-64 h-64 bg-secondary/10 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-40 left-[10%] w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10"></div>
      
      <div className="container mx-auto px-6 pt-10 pb-20">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-medium">
            <TrendingUp className="w-3 h-3" />
            <span>Mehr als 10.000 erfolgreiche Fälle</span>
          </span>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16">
          <div className="md:w-1/2 animate-fadeIn">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight tracking-tight">
              Nach dem Unfall <span className="text-primary">schnelle</span> und <span className="text-primary">faire</span> Hilfe erhalten
            </h1>
            <p className="text-slate-600 text-lg mb-8 leading-relaxed">
              UnfallRescue hilft Ihnen, nach einem Verkehrsunfall schnell Ihre Ansprüche zu prüfen und durchzusetzen - kostenlos und ohne Risiko.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-5 mb-8">
              <Button
                asChild
                size="lg"
                className="bg-accent hover:bg-accent/90 text-white px-8 py-6 rounded-lg font-medium shadow-xl shadow-accent/20 transition-all duration-300 hover:translate-y-[-2px] flex gap-2 items-center"
              >
                <Link href="/claim-wizard">
                  Jetzt Anspruch prüfen
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
              <Button
                variant="outline"
                asChild
                size="lg"
                className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-8 py-6 rounded-lg font-medium shadow-md transition-all duration-300"
              >
                <Link href="#wie-es-funktioniert">Mehr erfahren</Link>
              </Button>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 text-slate-600 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-secondary" />
                <span>100% kostenlose Ersteinschätzung</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-secondary" />
                <span>Maximale Erfolgsaussichten</span>
              </div>
            </div>
          </div>
          
          <div className="md:w-1/2 animate-slideIn">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-xl blur opacity-30"></div>
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1591696331111-ef9586a5b17a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
                  alt="Verkehrsunfall Hilfe" 
                  className="rounded-xl shadow-2xl max-w-full h-auto object-cover" 
                  width="600" 
                  height="400"
                />
                
                {/* Floating stats card */}
                <div className="absolute -bottom-6 -left-6 bg-white rounded-lg p-4 shadow-xl modern-shadow w-48">
                  <div className="text-primary font-bold text-2xl">98%</div>
                  <div className="text-slate-700 text-sm">Erfolgsquote bei Verkehrsunfällen</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
