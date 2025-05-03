import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <div className="relative overflow-hidden py-24">
      {/* Background gradient and decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/90 -z-10"></div>
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-secondary/50 to-accent/50"></div>
      
      {/* Decorative blurred circles */}
      <div className="absolute top-20 right-[10%] w-64 h-64 bg-secondary/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 left-[5%] w-72 h-72 bg-accent/10 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-sm p-1 rounded-full inline-flex items-center gap-2 mb-8">
            <div className="bg-white text-primary rounded-full px-4 py-1 text-sm font-medium">
              Kostenlos
            </div>
            <span className="text-white/90 text-sm px-3">Schnelle Ersteinschätzung in nur 5 Minuten</span>
          </div>
          
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight tracking-tight">
            Maximieren Sie Ihre <span className="text-secondary">Chancen</span> auf eine faire Entschädigung
          </h2>
          
          <p className="text-white/80 mb-8 text-lg leading-relaxed">
            Unsere KI-gestützte Plattform und spezialisierte Anwälte haben bereits tausenden Unfallopfern geholfen, ihre rechtmäßigen Ansprüche schnell und unkompliziert durchzusetzen.
          </p>
          
          <div className="flex flex-col md:flex-row gap-y-6 gap-x-10 mb-12">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-secondary mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-white font-medium mb-1">95% Erfolgsquote</h3>
                <p className="text-white/70 text-sm">Bei klaren Haftungsfällen</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-secondary mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-white font-medium mb-1">Höhere Entschädigung</h3>
                <p className="text-white/70 text-sm">Durchschnittlich 30% mehr</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-secondary mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-white font-medium mb-1">Ohne Risiko</h3>
                <p className="text-white/70 text-sm">Keine Vorabkosten</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Button
              asChild
              size="lg"
              className="bg-white hover:bg-slate-50 text-primary px-8 py-6 rounded-lg font-semibold shadow-xl shadow-primary/20 transition-all duration-300 hover:translate-y-[-2px] w-full sm:w-auto text-base flex gap-2 items-center"
            >
              <Link href="/claim-wizard">
                Jetzt Anspruch prüfen
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
            
            <span className="text-white/70">oder</span>
            
            <Button
              asChild
              variant="outline"
              size="lg"
              className="bg-transparent border border-white/30 hover:bg-white/10 text-white px-8 py-6 rounded-lg font-medium transition-all duration-300 w-full sm:w-auto text-base"
            >
              <Link href="/case-status">
                Fall-Status prüfen
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
